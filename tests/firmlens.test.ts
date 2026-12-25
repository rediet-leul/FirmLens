import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURATED_TRADITIONAL_COMPANIES,
  ETHIOPIAN_COMPANIES,
  LEGACY_DIRECTORY_COMPANIES,
} from '../src/data/companies.ts';
import { matchCompaniesForRole } from '../src/components/CareerCompareView.tsx';
import { searchEthiopianCompanies } from '../src/utils/searchEngine.ts';
import {
  companyIdSchema,
  companyQuerySchema,
  normalizeSlug,
  researchRequestSchema,
  sanitizeHttpUrl,
} from '../server/validation.ts';

const VALID_STATUSES = new Set(['verified', 'unverified', 'disputed', 'outdated']);

test('curated directory has exactly 10 traditional Ethiopian businesses with unique IDs', () => {
  assert.equal(CURATED_TRADITIONAL_COMPANIES.length, 10);
  const ids = new Set(CURATED_TRADITIONAL_COMPANIES.map((c) => c.id));
  assert.equal(ids.size, 10);
  for (const c of CURATED_TRADITIONAL_COMPANIES) {
    assert.equal(c.datasetTier, 'curated_traditional');
    assert.ok(c.claims && c.claims.length > 0, `${c.id} must have claim-level evidence`);
    for (const claim of c.claims) {
      assert.ok(claim.sourceName.trim().length > 0, `${c.id} claim missing sourceName`);
      assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(claim.accessDate), `${c.id} claim missing ISO accessDate`);
      assert.ok(VALID_STATUSES.has(claim.verificationStatus), `${c.id} claim has invalid status`);
      if (claim.sourceUrl !== null) {
        assert.ok(sanitizeHttpUrl(claim.sourceUrl), `${c.id} has unsafe/invalid URL: ${claim.sourceUrl}`);
      }
    }
  }
});

test('Bal Ethiopia PLC is kept unverified and never conflated with BGI Ethiopia PLC', () => {
  const bal = CURATED_TRADITIONAL_COMPANIES.find((c) => c.id === 'bal-ethiopia-plc');
  assert.ok(bal, 'Bal Ethiopia PLC must exist in curated audit records');
  assert.equal(bal.identityStatus, 'unverified');
  assert.equal(bal.entityType, 'Unconfirmed Entity');
  assert.equal(bal.parentCompany, undefined);
  assert.equal(bal.subsidiaries.length, 0);
  assert.ok(
    !bal.alternativeNames.some((n) => n.toLowerCase().includes('bgi')),
    'Bal Ethiopia must never list BGI as an alias'
  );
});

test('ASER Construction employee count conflict is flagged as disputed', () => {
  const aser = CURATED_TRADITIONAL_COMPANIES.find((c) => c.id === 'aser-construction-plc');
  assert.ok(aser);
  const empClaim = aser.claims?.find((c) => c.fieldKey === 'employees');
  assert.ok(empClaim);
  assert.equal(empClaim.verificationStatus, 'disputed');
});

test('all 27 legacy directory companies are preserved and honestly marked unverified', () => {
  assert.equal(LEGACY_DIRECTORY_COMPANIES.length, 27);
  assert.equal(ETHIOPIAN_COMPANIES.length, 37);
  for (const c of LEGACY_DIRECTORY_COMPANIES) {
    assert.equal(c.datasetTier, 'legacy_directory');
    assert.equal(c.identityStatus, 'unverified');
    for (const claim of c.claims ?? []) {
      assert.notEqual(
        claim.verificationStatus,
        'verified',
        `Legacy company ${c.id} claim must not be marked verified before claim-level audit`
      );
    }
  }
});

test('URL sanitizer blocks unsafe schemes and permits http/https', () => {
  assert.equal(sanitizeHttpUrl('https://www.aserplc.com'), 'https://www.aserplc.com/');
  assert.equal(sanitizeHttpUrl('http://example.com/report'), 'http://example.com/report');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeHttpUrl('not-a-url'), null);
  assert.equal(sanitizeHttpUrl(''), null);
});

test('Zod validation schemas enforce request boundaries', () => {
  assert.equal(researchRequestSchema.safeParse({ query: 'a' }).success, false);
  assert.equal(researchRequestSchema.safeParse({ query: 'Kadisco Paint' }).success, true);
  assert.equal(companyIdSchema.safeParse('kadisco-paint-and-adhesive').success, true);
  assert.equal(companyIdSchema.safeParse('../etc/passwd').success, false);
  assert.equal(companyQuerySchema.safeParse({ tier: 'curated_traditional', status: 'disputed' }).success, true);
  assert.equal(companyQuerySchema.safeParse({ tier: 'invalid_tier' }).success, false);
  assert.equal(normalizeSlug('Kadisco Paint & Adhesive!'), 'kadisco-paint-adhesive');
});

test('search engine matches aliases, Amharic names, and blocks foreign namesake queries', () => {
  const aliasRes = searchEthiopianCompanies(ETHIOPIAN_COMPANIES, 'Ayka Addis');
  assert.ok(aliasRes.results.some((r) => r.company.id === 'buluko-textile-sc'));

  const amharicRes = searchEthiopianCompanies(ETHIOPIAN_COMPANIES, 'ኢትዮ ቴሌኮም');
  assert.ok(amharicRes.results.some((r) => r.company.id === 'ethio-telecom'));

  const foreignRes = searchEthiopianCompanies(ETHIOPIAN_COMPANIES, 'BITS Pilani');
  assert.equal(foreignRes.results.length, 0);
  assert.equal(foreignRes.isForeignOnlyMatch, true);
});

test('career matching surfaces chemical regulation employers and excludes unconfirmed entities', () => {
  const matches = matchCompaniesForRole(ETHIOPIAN_COMPANIES, 'chemical regulation');
  assert.ok(matches.length > 0, 'Expected matching Ethiopian employers for chemical regulation');
  assert.equal(
    matches[0].company.id,
    'kadisco-paint-and-adhesive',
    'Kadisco Paint (coatings & construction chemicals) should rank top for chemical regulation'
  );
  assert.ok(
    !matches.some((m) => m.company.id === 'bal-ethiopia-plc'),
    'Unconfirmed entity Bal Ethiopia PLC must not appear as a recommended employer'
  );
});

test('curated Amharic names are searchable and preserve entity integrity safeguards', () => {
  const kadiscoRes = searchEthiopianCompanies(ETHIOPIAN_COMPANIES, 'ካዲስኮ');
  assert.ok(kadiscoRes.results.some((r) => r.company.id === 'kadisco-paint-and-adhesive'));

  const aykaAmharicRes = searchEthiopianCompanies(ETHIOPIAN_COMPANIES, 'አይካ አዲስ');
  assert.ok(aykaAmharicRes.results.some((r) => r.company.id === 'buluko-textile-sc'));

  const buluko = CURATED_TRADITIONAL_COMPANIES.find((c) => c.id === 'buluko-textile-sc');
  assert.ok(buluko);
  assert.equal(buluko.amharicName, undefined, 'Predecessor Ayka Addis Amharic name must not overwrite current Buluko name');

  const bal = CURATED_TRADITIONAL_COMPANIES.find((c) => c.id === 'bal-ethiopia-plc');
  assert.ok(bal);
  assert.equal(bal.amharicName, undefined, 'Bal Ethiopia PLC must not inherit B.G.I. Ethiopia Amharic name');
  assert.ok(!bal.alternativeNames.some((n) => n.includes('ቢ.ጂ.አይ')));
  assert.ok(!bal.previousNames.some((n) => n.includes('ቢ.ጂ.አይ')));
  const mismatchClaim = bal.claims?.find((c) => c.fieldKey === 'amharic_name_mismatch');
  assert.ok(mismatchClaim);
  assert.equal(mismatchClaim.verificationStatus, 'disputed');

  const moha = CURATED_TRADITIONAL_COMPANIES.find((c) => c.id === 'moha-soft-drinks-sc');
  assert.ok(moha);
  const mohaClaim = moha.claims?.find((c) => c.fieldKey === 'amharic_name');
  assert.ok(mohaClaim);
  assert.equal(mohaClaim.verificationStatus, 'disputed');
});

