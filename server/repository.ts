import sql from 'mssql';
import type {
  ClaimEvidence,
  CompanyProfile,
  DataSourceStatus,
  DatasetTier,
  LeadershipEntry,
  OperationLocation,
  RecentActivity,
  ShareholderEntry,
  SubsidiaryEntry,
  VerificationStatus,
} from '../src/types/company.ts';
import { ETHIOPIAN_COMPANIES } from '../src/data/companies.ts';
import { getDbConfigSummary, getLastDbError, getSqlPool } from './db.ts';
import { sanitizeHttpUrl } from './validation.ts';

// Runtime store for live research when SQL Server is offline (clearly labeled in /api/status)
const fallbackLiveCompanies = new Map<string, CompanyProfile>();

function parseJsonArray<T>(raw: string | null | undefined, fallback: T[] = []): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function summarizeClaims(claims: ClaimEvidence[]) {
  const urls = new Set(
    claims.map((c) => c.sourceUrl).filter((u): u is string => Boolean(u))
  );
  return {
    totalClaims: claims.length,
    verifiedClaims: claims.filter((c) => c.verificationStatus === 'verified').length,
    unverifiedClaims: claims.filter((c) => c.verificationStatus === 'unverified').length,
    disputedClaims: claims.filter((c) => c.verificationStatus === 'disputed').length,
    outdatedClaims: claims.filter((c) => c.verificationStatus === 'outdated').length,
    distinctSources: urls.size,
  };
}

function computeMonogram(name: string): string {
  const parts = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'FL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export interface ListCompaniesFilter {
  q?: string;
  sector?: string;
  tier?: 'all' | DatasetTier;
  status?: 'all' | VerificationStatus;
}

export async function getDataSourceStatus(): Promise<DataSourceStatus> {
  const summary = getDbConfigSummary();
  const pool = await getSqlPool();

  if (pool) {
    try {
      const countsRes = await pool.request().query(`
        SELECT dataset_tier, COUNT(*) AS cnt
        FROM dbo.companies
        GROUP BY dataset_tier;
      `);
      const byTier: Record<string, number> = {};
      for (const row of countsRes.recordset) {
        byTier[String(row.dataset_tier)] = Number(row.cnt);
      }
      const curated = byTier.curated_traditional || 0;
      const legacy = byTier.legacy_directory || 0;
      const live = byTier.live_research || 0;
      return {
        mode: 'sql_server',
        connected: true,
        message: `Connected to SQL Server database "${summary.database}".`,
        counts: {
          curatedTraditional: curated,
          legacyDirectory: legacy,
          liveResearch: live,
          total: curated + legacy + live,
        },
      };
    } catch {
      // Schema may not be migrated yet — fall through gracefully
    }
  }

  const all = getAllFallbackCompanies();
  const curated = all.filter((c) => c.datasetTier === 'curated_traditional').length;
  const legacy = all.filter((c) => c.datasetTier === 'legacy_directory').length;
  const live = all.filter((c) => c.datasetTier === 'live_research').length;

  return {
    mode: 'fallback_seed',
    connected: false,
    message: summary.configured
      ? `SQL Server unavailable (${getLastDbError() || 'schema pending'}). Serving audited seed dataset.`
      : 'Local SQL Server not connected to this cloud host. Serving audited seed dataset; live AI research is stored for the current session only.',
    counts: {
      curatedTraditional: curated,
      legacyDirectory: legacy,
      liveResearch: live,
      total: all.length,
    },
  };
}

function getAllFallbackCompanies(): CompanyProfile[] {
  const baseIds = new Set(ETHIOPIAN_COMPANIES.map((c) => c.id));
  const extras = Array.from(fallbackLiveCompanies.values()).filter(
    (c) => !baseIds.has(c.id)
  );
  return [...ETHIOPIAN_COMPANIES, ...extras];
}

function applyClientFilters(
  companies: CompanyProfile[],
  filters: ListCompaniesFilter
): CompanyProfile[] {
  const q = filters.q?.trim().toLowerCase() || '';
  const sector = filters.sector?.trim() || '';
  const tier = filters.tier && filters.tier !== 'all' ? filters.tier : null;
  const status = filters.status && filters.status !== 'all' ? filters.status : null;

  return companies.filter((c) => {
    if (tier && c.datasetTier !== tier) return false;
    if (sector && sector !== 'All' && c.mainSector !== sector) return false;
    if (status) {
      const hasIdentity = c.identityStatus === status;
      const hasClaim = (c.claims ?? []).some((cl) => cl.verificationStatus === status);
      if (!hasIdentity && !hasClaim) return false;
    }
    if (q) {
      const haystack = [
        c.englishName,
        c.amharicName || '',
        ...c.previousNames,
        ...c.alternativeNames,
        ...c.abbreviations,
        c.mainSector,
        c.shortDescription,
        ...c.keywords,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

async function hydrateCompanyRows(
  pool: sql.ConnectionPool,
  rows: Record<string, unknown>[]
): Promise<CompanyProfile[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => String(r.id));

  // Build parameterized IN clause safely (never interpolating user input)
  const makeInQuery = (table: string, extraSql = '') => {
    const req = pool.request();
    const placeholders = ids.map((id, i) => {
      req.input(`id${i}`, sql.NVarChar(80), id);
      return `@id${i}`;
    });
    return req.query(
      `SELECT * FROM ${table} WHERE company_id IN (${placeholders.join(',')}) ${extraSql}`
    );
  };

  const [aliasesRes, peopleRes, ownersRes, locsRes, prodRes, relsRes, evtsRes, claimsRes] =
    await Promise.all([
      makeInQuery('dbo.company_aliases'),
      (() => {
        const req = pool.request();
        const placeholders = ids.map((id, i) => {
          req.input(`id${i}`, sql.NVarChar(80), id);
          return `@id${i}`;
        });
        return req.query(`
          SELECT cp.company_id, p.full_name, cp.role_title, cp.category, cp.verification_status, cp.as_of_date
          FROM dbo.company_people cp
          INNER JOIN dbo.people p ON p.id = cp.person_id
          WHERE cp.company_id IN (${placeholders.join(',')})
        `);
      })(),
      makeInQuery('dbo.ownership_shareholders'),
      makeInQuery('dbo.locations'),
      makeInQuery('dbo.products_services'),
      makeInQuery('dbo.company_relationships'),
      makeInQuery('dbo.company_events'),
      (() => {
        const req = pool.request();
        const placeholders = ids.map((id, i) => {
          req.input(`id${i}`, sql.NVarChar(80), id);
          return `@id${i}`;
        });
        return req.query(`
          SELECT ce.company_id, ce.field_key, ce.claim_text, ce.verification_status, ce.evidence_notes,
                 s.source_name, s.source_url, s.source_type, s.publication_date, s.accessed_date
          FROM dbo.claim_evidence ce
          LEFT JOIN dbo.sources s ON s.id = ce.source_id
          WHERE ce.company_id IN (${placeholders.join(',')})
          ORDER BY ce.id ASC
        `);
      })(),
    ]);

  const groupBy = (list: Record<string, unknown>[]) => {
    const map = new Map<string, Record<string, unknown>[]>();
    for (const item of list) {
      const k = String(item.company_id);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(item);
    }
    return map;
  };

  const aliasesMap = groupBy(aliasesRes.recordset);
  const peopleMap = groupBy(peopleRes.recordset);
  const ownersMap = groupBy(ownersRes.recordset);
  const locsMap = groupBy(locsRes.recordset);
  const prodMap = groupBy(prodRes.recordset);
  const relsMap = groupBy(relsRes.recordset);
  const evtsMap = groupBy(evtsRes.recordset);
  const claimsMap = groupBy(claimsRes.recordset);

  return rows.map((row) => {
    const id = String(row.id);
    const aliases = aliasesMap.get(id) ?? [];
    const people = peopleMap.get(id) ?? [];
    const owners = ownersMap.get(id) ?? [];
    const locs = locsMap.get(id) ?? [];
    const prods = prodMap.get(id) ?? [];
    const rels = relsMap.get(id) ?? [];
    const evts = evtsMap.get(id) ?? [];
    const rawClaims = claimsMap.get(id) ?? [];

    const claims: ClaimEvidence[] = rawClaims.map((c) => ({
      fieldKey: String(c.field_key),
      claimText: String(c.claim_text),
      sourceName: c.source_name ? String(c.source_name) : 'Source not recorded',
      sourceUrl: sanitizeHttpUrl(c.source_url),
      sourceType: (c.source_type ? String(c.source_type) : 'web') as ClaimEvidence['sourceType'],
      publicationDate: c.publication_date ? String(c.publication_date) : null,
      accessDate: c.accessed_date
        ? new Date(String(c.accessed_date)).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      verificationStatus: String(c.verification_status) as VerificationStatus,
      evidenceNotes: c.evidence_notes ? String(c.evidence_notes) : undefined,
    }));

    const parentRow = rels.find((r) => r.relationship_kind === 'parent');
    const subsidiaries: SubsidiaryEntry[] = rels
      .filter((r) => r.relationship_kind !== 'parent')
      .map((r) => ({
        id: r.related_company_id ? String(r.related_company_id) : undefined,
        name: String(r.related_name),
        amharicName: r.related_amharic ? String(r.related_amharic) : undefined,
        sector: r.related_sector ? String(r.related_sector) : 'General Business',
        description: r.related_description ? String(r.related_description) : '',
        relationship: String(r.relationship_label),
        monogram: computeMonogram(String(r.related_name)),
        accentColor: '#374151',
        operatingInEthiopia: Boolean(r.operating_in_et),
      }));

    const leadership = people.map<LeadershipEntry & { cat: string }>((p) => ({
      name: String(p.full_name),
      role: String(p.role_title),
      category: String(p.category) as LeadershipEntry['category'],
      cat: String(p.category),
      verificationStatus: String(p.verification_status) as VerificationStatus,
      asOfDate: p.as_of_date ? String(p.as_of_date) : undefined,
    }));

    const shareholders: ShareholderEntry[] = owners.map((o) => ({
      name: String(o.shareholder_name),
      stake: o.stake_text ? String(o.stake_text) : undefined,
      notes: o.notes ? String(o.notes) : undefined,
      verificationStatus: String(o.verification_status) as VerificationStatus,
    }));

    const locations: OperationLocation[] = locs.map((l) => ({
      name: String(l.location_name),
      city: String(l.city),
      country: String(l.country),
      type: String(l.location_type) as OperationLocation['type'],
      notes: l.notes ? String(l.notes) : undefined,
    }));

    const recentActivities: RecentActivity[] = evts.map((e) => ({
      title: String(e.title),
      date: e.event_date ? String(e.event_date) : undefined,
      category: String(e.category) as RecentActivity['category'],
      summary: String(e.summary),
      verificationStatus: String(e.verification_status) as VerificationStatus,
    }));

    return {
      id,
      englishName: String(row.english_name),
      amharicName: row.amharic_name ? String(row.amharic_name) : undefined,
      previousNames: aliases.filter((a) => a.alias_type === 'previous').map((a) => String(a.alias_name)),
      alternativeNames: aliases.filter((a) => a.alias_type === 'alternative').map((a) => String(a.alias_name)),
      abbreviations: aliases.filter((a) => a.alias_type === 'abbreviation').map((a) => String(a.alias_name)),
      yearEstablished: row.year_established ? Number(row.year_established) : undefined,
      registrationInfo: row.registration_info ? String(row.registration_info) : undefined,
      entityType: String(row.entity_type) as CompanyProfile['entityType'],
      presenceScope: String(row.presence_scope) as CompanyProfile['presenceScope'],
      monogram: String(row.monogram),
      accentColor: String(row.accent_color),
      secondaryColor: String(row.secondary_color),
      logoStyle: String(row.logo_style) as CompanyProfile['logoStyle'],
      shortDescription: String(row.short_description),
      businessDescription: String(row.business_description),
      mainSector: String(row.main_sector),
      industryClassification: String(row.industry_classification),
      productsAndServices: prods.filter((p) => p.item_kind === 'product_service').map((p) => String(p.item_name)),
      mainBusinessActivities: prods.filter((p) => p.item_kind === 'business_activity').map((p) => String(p.item_name)),
      headquarters: row.headquarters ? String(row.headquarters) : 'Not found',
      operatingRegion: row.operating_region ? String(row.operating_region) : 'Ethiopia',
      countriesOfOperation: {
        ethiopia: parseJsonArray<string>(row.ethiopia_regions_json as string | null),
        international: parseJsonArray<string>(row.intl_regions_json as string | null),
      },
      locations,
      employeeCount: row.employee_count ? String(row.employee_count) : undefined,
      ownershipSummary: row.ownership_summary ? String(row.ownership_summary) : undefined,
      founders: leadership.filter((l) => l.cat === 'founder').map((l) => l.name),
      owners: leadership.filter((l) => l.cat === 'owner').map((l) => l.name),
      shareholders,
      parentCompany: parentRow
        ? {
            name: String(parentRow.related_name),
            amharicName: parentRow.related_amharic ? String(parentRow.related_amharic) : undefined,
            linkedId: parentRow.related_company_id ? String(parentRow.related_company_id) : undefined,
            country: parentRow.related_country ? String(parentRow.related_country) : 'Ethiopia',
            relationship: String(parentRow.relationship_label),
          }
        : undefined,
      executives: leadership.filter((l) => l.cat === 'executive' || l.cat === 'founder'),
      directors: leadership.filter((l) => l.cat === 'director'),
      subsidiaries,
      recentActivities,
      keywords: parseJsonArray<string>(row.keywords_json as string | null),
      isEthiopianEntity: true,
      originTag: String(row.origin_tag) as CompanyProfile['originTag'],
      datasetTier: String(row.dataset_tier) as DatasetTier,
      identityStatus: String(row.identity_status) as VerificationStatus,
      dataGaps: parseJsonArray<string>(row.data_gaps_json as string | null),
      claims,
      evidenceSummary: summarizeClaims(claims),
    };
  });
}

export async function listCompanies(
  filters: ListCompaniesFilter = {}
): Promise<CompanyProfile[]> {
  const pool = await getSqlPool();
  if (pool) {
    try {
      const req = pool.request();
      const where: string[] = [];

      if (filters.tier && filters.tier !== 'all') {
        req.input('tier', sql.NVarChar(32), filters.tier);
        where.push('c.dataset_tier = @tier');
      }
      if (filters.sector && filters.sector !== 'All') {
        req.input('sector', sql.NVarChar(120), filters.sector);
        where.push('c.main_sector = @sector');
      }
      if (filters.q && filters.q.trim()) {
        req.input('q', sql.NVarChar(200), `%${filters.q.trim()}%`);
        where.push(`(
          c.english_name LIKE @q
          OR c.amharic_name LIKE @q
          OR c.main_sector LIKE @q
          OR c.short_description LIKE @q
          OR c.keywords_json LIKE @q
          OR EXISTS (
            SELECT 1 FROM dbo.company_aliases a
            WHERE a.company_id = c.id AND a.alias_name LIKE @q
          )
        )`);
      }

      const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
      const res = await req.query(`
        SELECT c.*
        FROM dbo.companies c
        ${whereSql}
        ORDER BY
          CASE c.dataset_tier
            WHEN 'curated_traditional' THEN 0
            WHEN 'live_research' THEN 1
            ELSE 2
          END,
          c.english_name ASC
      `);
      const hydrated = await hydrateCompanyRows(pool, res.recordset);
      if (filters.status && filters.status !== 'all') {
        return hydrated.filter(
          (c) =>
            c.identityStatus === filters.status ||
            (c.claims ?? []).some((cl) => cl.verificationStatus === filters.status)
        );
      }
      return hydrated;
    } catch {
      // fall through cleanly to audited seed data
    }
  }

  return applyClientFilters(getAllFallbackCompanies(), filters);
}

export async function getCompanyById(id: string): Promise<CompanyProfile | null> {
  const pool = await getSqlPool();
  if (pool) {
    try {
      const res = await pool
        .request()
        .input('id', sql.NVarChar(80), id)
        .query('SELECT * FROM dbo.companies WHERE id = @id');
      if (res.recordset.length > 0) {
        const hydrated = await hydrateCompanyRows(pool, res.recordset);
        return hydrated[0] ?? null;
      }
      return null;
    } catch {
      // fall through cleanly
    }
  }

  const all = getAllFallbackCompanies();
  return all.find((c) => c.id === id) ?? null;
}

/**
 * Insert-only helper: NEVER overwrites or deletes an existing company record.
 */
export async function insertCompanyIfMissing(
  pool: sql.ConnectionPool,
  company: CompanyProfile
): Promise<'inserted' | 'skipped_existing'> {
  const existing = await pool
    .request()
    .input('id', sql.NVarChar(80), company.id)
    .query('SELECT id FROM dbo.companies WHERE id = @id');

  if (existing.recordset.length > 0) {
    return 'skipped_existing';
  }

  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    await new sql.Request(tx)
      .input('id', sql.NVarChar(80), company.id)
      .input('english_name', sql.NVarChar(255), company.englishName)
      .input('amharic_name', sql.NVarChar(255), company.amharicName ?? null)
      .input('year_established', sql.Int, company.yearEstablished ?? null)
      .input('registration_info', sql.NVarChar(1000), company.registrationInfo ?? null)
      .input('entity_type', sql.NVarChar(100), company.entityType)
      .input('presence_scope', sql.NVarChar(60), company.presenceScope)
      .input('dataset_tier', sql.NVarChar(32), company.datasetTier ?? 'legacy_directory')
      .input('identity_status', sql.NVarChar(20), company.identityStatus ?? 'unverified')
      .input('monogram', sql.NVarChar(8), company.monogram)
      .input('accent_color', sql.NVarChar(16), company.accentColor)
      .input('secondary_color', sql.NVarChar(16), company.secondaryColor)
      .input('logo_style', sql.NVarChar(20), company.logoStyle)
      .input('short_description', sql.NVarChar(600), company.shortDescription.slice(0, 600))
      .input('business_description', sql.NVarChar(sql.MAX), company.businessDescription)
      .input('main_sector', sql.NVarChar(120), company.mainSector)
      .input('industry_classification', sql.NVarChar(200), company.industryClassification)
      .input('headquarters', sql.NVarChar(255), company.headquarters ?? null)
      .input('operating_region', sql.NVarChar(200), company.operatingRegion ?? null)
      .input('employee_count', sql.NVarChar(120), company.employeeCount ?? null)
      .input('ownership_summary', sql.NVarChar(sql.MAX), company.ownershipSummary ?? null)
      .input('keywords_json', sql.NVarChar(sql.MAX), JSON.stringify(company.keywords ?? []))
      .input('ethiopia_regions_json', sql.NVarChar(sql.MAX), JSON.stringify(company.countriesOfOperation?.ethiopia ?? []))
      .input('intl_regions_json', sql.NVarChar(sql.MAX), JSON.stringify(company.countriesOfOperation?.international ?? []))
      .input('data_gaps_json', sql.NVarChar(sql.MAX), JSON.stringify(company.dataGaps ?? []))
      .input('is_ethiopian_entity', sql.Bit, 1)
      .input('origin_tag', sql.NVarChar(24), company.originTag ?? 'directory')
      .query(`
        INSERT INTO dbo.companies (
          id, english_name, amharic_name, year_established, registration_info,
          entity_type, presence_scope, dataset_tier, identity_status,
          monogram, accent_color, secondary_color, logo_style,
          short_description, business_description, main_sector, industry_classification,
          headquarters, operating_region, employee_count, ownership_summary,
          keywords_json, ethiopia_regions_json, intl_regions_json, data_gaps_json,
          is_ethiopian_entity, origin_tag
        ) VALUES (
          @id, @english_name, @amharic_name, @year_established, @registration_info,
          @entity_type, @presence_scope, @dataset_tier, @identity_status,
          @monogram, @accent_color, @secondary_color, @logo_style,
          @short_description, @business_description, @main_sector, @industry_classification,
          @headquarters, @operating_region, @employee_count, @ownership_summary,
          @keywords_json, @ethiopia_regions_json, @intl_regions_json, @data_gaps_json,
          @is_ethiopian_entity, @origin_tag
        )
      `);

    const insertAliases = async (list: string[], type: string) => {
      for (const alias of list) {
        await new sql.Request(tx)
          .input('company_id', sql.NVarChar(80), company.id)
          .input('alias_name', sql.NVarChar(255), alias.slice(0, 255))
          .input('alias_type', sql.NVarChar(32), type)
          .query(
            'INSERT INTO dbo.company_aliases (company_id, alias_name, alias_type) VALUES (@company_id, @alias_name, @alias_type)'
          );
      }
    };
    await insertAliases(company.previousNames ?? [], 'previous');
    await insertAliases(company.alternativeNames ?? [], 'alternative');
    await insertAliases(company.abbreviations ?? [], 'abbreviation');

    const insertPerson = async (
      name: string,
      role: string,
      category: string,
      status: VerificationStatus = 'unverified',
      asOf?: string
    ) => {
      const pRes = await new sql.Request(tx)
        .input('full_name', sql.NVarChar(255), name.slice(0, 255))
        .query(`
          DECLARE @pid INT;
          SELECT @pid = id FROM dbo.people WHERE full_name = @full_name;
          IF @pid IS NULL
          BEGIN
            INSERT INTO dbo.people (full_name) VALUES (@full_name);
            SET @pid = SCOPE_IDENTITY();
          END
          SELECT @pid AS person_id;
        `);
      const personId = Number(pRes.recordset[0].person_id);
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('person_id', sql.Int, personId)
        .input('role_title', sql.NVarChar(200), role.slice(0, 200))
        .input('category', sql.NVarChar(20), category)
        .input('verification_status', sql.NVarChar(20), status)
        .input('as_of_date', sql.NVarChar(50), asOf ?? null)
        .query(`
          INSERT INTO dbo.company_people (company_id, person_id, role_title, category, verification_status, as_of_date)
          VALUES (@company_id, @person_id, @role_title, @category, @verification_status, @as_of_date)
        `);
    };

    for (const f of company.founders ?? []) {
      await insertPerson(f, 'Founder', 'founder', company.identityStatus ?? 'unverified');
    }
    for (const e of company.executives ?? []) {
      await insertPerson(e.name, e.role, e.category, e.verificationStatus ?? 'unverified', e.asOfDate);
    }
    for (const d of company.directors ?? []) {
      await insertPerson(d.name, d.role, 'director', d.verificationStatus ?? 'unverified', d.asOfDate);
    }

    for (const sh of company.shareholders ?? []) {
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('shareholder_name', sql.NVarChar(300), sh.name.slice(0, 300))
        .input('stake_text', sql.NVarChar(120), sh.stake ?? null)
        .input('notes', sql.NVarChar(500), sh.notes ?? null)
        .input('verification_status', sql.NVarChar(20), sh.verificationStatus ?? 'unverified')
        .query(`
          INSERT INTO dbo.ownership_shareholders (company_id, shareholder_name, stake_text, notes, verification_status)
          VALUES (@company_id, @shareholder_name, @stake_text, @notes, @verification_status)
        `);
    }

    for (const loc of company.locations ?? []) {
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('location_name', sql.NVarChar(255), loc.name.slice(0, 255))
        .input('city', sql.NVarChar(120), loc.city.slice(0, 120))
        .input('country', sql.NVarChar(120), loc.country.slice(0, 120))
        .input('location_type', sql.NVarChar(32), loc.type)
        .input('notes', sql.NVarChar(500), loc.notes ?? null)
        .query(`
          INSERT INTO dbo.locations (company_id, location_name, city, country, location_type, notes)
          VALUES (@company_id, @location_name, @city, @country, @location_type, @notes)
        `);
    }

    for (const p of company.productsAndServices ?? []) {
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('item_name', sql.NVarChar(300), p.slice(0, 300))
        .input('item_kind', sql.NVarChar(24), 'product_service')
        .query('INSERT INTO dbo.products_services (company_id, item_name, item_kind) VALUES (@company_id, @item_name, @item_kind)');
    }
    for (const a of company.mainBusinessActivities ?? []) {
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('item_name', sql.NVarChar(300), a.slice(0, 300))
        .input('item_kind', sql.NVarChar(24), 'business_activity')
        .query('INSERT INTO dbo.products_services (company_id, item_name, item_kind) VALUES (@company_id, @item_name, @item_kind)');
    }

    if (company.parentCompany) {
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('related_company_id', sql.NVarChar(80), null)
        .input('related_name', sql.NVarChar(255), company.parentCompany.name.slice(0, 255))
        .input('related_amharic', sql.NVarChar(255), company.parentCompany.amharicName ?? null)
        .input('related_country', sql.NVarChar(120), company.parentCompany.country)
        .input('relationship_kind', sql.NVarChar(32), 'parent')
        .input('relationship_label', sql.NVarChar(200), company.parentCompany.relationship.slice(0, 200))
        .input('verification_status', sql.NVarChar(20), company.identityStatus ?? 'unverified')
        .query(`
          INSERT INTO dbo.company_relationships (company_id, related_company_id, related_name, related_amharic, related_country, relationship_kind, relationship_label, verification_status)
          VALUES (@company_id, @related_company_id, @related_name, @related_amharic, @related_country, @relationship_kind, @relationship_label, @verification_status)
        `);
    }

    for (const sub of company.subsidiaries ?? []) {
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('related_company_id', sql.NVarChar(80), null)
        .input('related_name', sql.NVarChar(255), sub.name.slice(0, 255))
        .input('related_amharic', sql.NVarChar(255), sub.amharicName ?? null)
        .input('related_sector', sql.NVarChar(120), sub.sector.slice(0, 120))
        .input('related_description', sql.NVarChar(600), sub.description.slice(0, 600))
        .input('relationship_kind', sql.NVarChar(32), sub.relationship.toLowerCase().includes('joint') ? 'joint_venture' : 'subsidiary')
        .input('relationship_label', sql.NVarChar(200), sub.relationship.slice(0, 200))
        .input('operating_in_et', sql.Bit, sub.operatingInEthiopia ? 1 : 0)
        .input('verification_status', sql.NVarChar(20), company.identityStatus ?? 'unverified')
        .query(`
          INSERT INTO dbo.company_relationships (company_id, related_company_id, related_name, related_amharic, related_sector, related_description, relationship_kind, relationship_label, operating_in_et, verification_status)
          VALUES (@company_id, @related_company_id, @related_name, @related_amharic, @related_sector, @related_description, @relationship_kind, @relationship_label, @operating_in_et, @verification_status)
        `);
    }

    for (const evt of company.recentActivities ?? []) {
      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('title', sql.NVarChar(300), evt.title.slice(0, 300))
        .input('event_date', sql.NVarChar(60), evt.date ?? null)
        .input('category', sql.NVarChar(40), evt.category)
        .input('summary', sql.NVarChar(1000), evt.summary.slice(0, 1000))
        .input('verification_status', sql.NVarChar(20), evt.verificationStatus ?? 'unverified')
        .query(`
          INSERT INTO dbo.company_events (company_id, title, event_date, category, summary, verification_status)
          VALUES (@company_id, @title, @event_date, @category, @summary, @verification_status)
        `);
    }

    for (const claim of company.claims ?? []) {
      let sourceId: number | null = null;
      const safeUrl = sanitizeHttpUrl(claim.sourceUrl);
      if (safeUrl) {
        const sRes = await new sql.Request(tx)
          .input('source_name', sql.NVarChar(255), claim.sourceName.slice(0, 255))
          .input('source_url', sql.NVarChar(1000), safeUrl)
          .input('source_type', sql.NVarChar(40), claim.sourceType ?? 'web')
          .input('publication_date', sql.NVarChar(50), claim.publicationDate ?? null)
          .input('accessed_date', sql.Date, claim.accessDate)
          .query(`
            DECLARE @sid INT;
            SELECT @sid = id FROM dbo.sources WHERE source_url = @source_url;
            IF @sid IS NULL
            BEGIN
              INSERT INTO dbo.sources (source_name, source_url, source_type, publication_date, accessed_date)
              VALUES (@source_name, @source_url, @source_type, @publication_date, @accessed_date);
              SET @sid = SCOPE_IDENTITY();
            END
            SELECT @sid AS source_id;
          `);
        sourceId = Number(sRes.recordset[0].source_id);
      }

      await new sql.Request(tx)
        .input('company_id', sql.NVarChar(80), company.id)
        .input('source_id', sql.Int, sourceId)
        .input('field_key', sql.NVarChar(80), claim.fieldKey.slice(0, 80))
        .input('claim_text', sql.NVarChar(1000), claim.claimText.slice(0, 1000))
        .input('verification_status', sql.NVarChar(20), claim.verificationStatus)
        .input('evidence_notes', sql.NVarChar(1000), claim.evidenceNotes ?? null)
        .query(`
          INSERT INTO dbo.claim_evidence (company_id, source_id, field_key, claim_text, verification_status, evidence_notes)
          VALUES (@company_id, @source_id, @field_key, @claim_text, @verification_status, @evidence_notes)
        `);
    }

    await tx.commit();
    return 'inserted';
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}

export async function saveResearchedCompany(company: CompanyProfile): Promise<'sql_server' | 'session_only'> {
  const pool = await getSqlPool();
  if (pool) {
    try {
      await insertCompanyIfMissing(pool, company);
      return 'sql_server';
    } catch {
      // keep session fallback so the user still sees honest research result
    }
  }
  fallbackLiveCompanies.set(company.id, company);
  return 'session_only';
}

export async function logResearchRun(entry: {
  queryText: string;
  companyId?: string | null;
  outcome: 'found_saved' | 'not_found' | 'disqualified_foreign' | 'quota_blocked' | 'grounding_failed' | 'error';
  modelName: string;
  groundingUsed: boolean;
  citationCount: number;
  errorSummary?: string | null;
}): Promise<void> {
  const pool = await getSqlPool();
  if (!pool) return;
  try {
    await pool
      .request()
      .input('query_text', sql.NVarChar(255), entry.queryText.slice(0, 255))
      .input('company_id', sql.NVarChar(80), entry.companyId ?? null)
      .input('outcome', sql.NVarChar(32), entry.outcome)
      .input('model_name', sql.NVarChar(80), entry.modelName)
      .input('grounding_used', sql.Bit, entry.groundingUsed ? 1 : 0)
      .input('citation_count', sql.Int, entry.citationCount)
      .input('error_summary', sql.NVarChar(500), entry.errorSummary ? entry.errorSummary.slice(0, 500) : null)
      .query(`
        INSERT INTO dbo.research_runs (query_text, company_id, outcome, model_name, grounding_used, citation_count, error_summary)
        VALUES (@query_text, @company_id, @outcome, @model_name, @grounding_used, @citation_count, @error_summary)
      `);
  } catch {
    // audit logging failure must never break API response
  }
}
