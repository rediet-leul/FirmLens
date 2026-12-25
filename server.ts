import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import type { ClaimEvidence, CompanyProfile } from './src/types/company.ts';
import {
  getCompanyById,
  getDataSourceStatus,
  listCompanies,
  logResearchRun,
  saveResearchedCompany,
} from './server/repository.ts';
import {
  companyIdSchema,
  companyQuerySchema,
  normalizeSlug,
  researchRequestSchema,
  sanitizeHttpUrl,
} from './server/validation.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const MODEL_NAME = 'gemini-helium';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Simple in-memory sliding-window rate limiter for AI research calls
const rateBucket = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 12;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (rateBucket.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX) {
    rateBucket.set(ip, prev);
    return true;
  }
  prev.push(now);
  rateBucket.set(ip, prev);
  return false;
}

const DISQUALIFIED_FOREIGN_PATTERNS: RegExp[] = [
  /\bbits\s+pilani\b/i,
  /\bpilani\b/i,
  /\bbits\s+goa\b/i,
  /\bbits\s+hyderabad\b/i,
  /\bbits\s+dubai\b/i,
  /\bbit\s+mesra\b/i,
  /\biit\s+/i,
  /\binfosys\b/i,
  /\btata\b/i,
  /\bwipro\b/i,
  /\breliance\s+industries\b/i,
  /\bapple\s*(inc\.?)?$/i,
  /\bmicrosoft\b/i,
  /\btesla\b/i,
  /\bamazon\b/i,
  /\balibaba\b/i,
  /\bnetflix\b/i,
  /\bgoogle\b/i,
  /\balphabet\b/i,
  /\bmeta\s+platforms\b/i,
  /\bfacebook\b/i,
  /\bspacex\b/i,
  /\bsamsung\b/i,
  /\bnvidia\b/i,
  /\bwalmart\b/i,
  /\bboeing\b/i,
  /\bairbus\b/i,
  /\bmcdonald'?s\b/i,
  /\bstarbucks\b/i,
  /\buber\b/i,
  /\bairbnb\b/i,
  /\bharvard\b/i,
  /\bstanford\b/i,
  /\boxford\b/i,
  /\bcambridge\b/i,
];

function isExplicitForeignQuery(rawQuery: string): boolean {
  const trimmed = rawQuery.trim();
  if (!trimmed) return false;
  return DISQUALIFIED_FOREIGN_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; message?: string };
  const msg = typeof e.message === 'string' ? e.message : '';
  return e.status === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
}

function parseJsonSafely(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fencedMatch && fencedMatch[1]) {
      try {
        return JSON.parse(fencedMatch[1].trim()) as Record<string, unknown>;
      } catch {
        // continue
      }
    }
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const ETHIOPIA_RESEARCH_SYSTEM_INSTRUCTION = `You are a careful corporate intelligence researcher specializing exclusively in Ethiopia.

STRICT GEOGRAPHIC & IDENTITY DISAMBIGUATION RULE:
- ONLY return a company profile if there is reliable web evidence of a company officially registered in Ethiopia, headquartered in Ethiopia, OR operating a verified Ethiopian subsidiary, branch, factory, campus, or office.
- NEVER conflate two similarly named companies (e.g., NEVER merge "Bal Ethiopia PLC" with "BGI Ethiopia PLC", or "BITS College" in Addis Ababa with "BITS Pilani" in India).
- If the query refers to a foreign company with NO qualifying Ethiopian entity, OR if no credible source confirms the exact Ethiopian entity, return {"found": false, "isEthiopianEntity": false, "reason": "No verified Ethiopian entity matched this query."}.

STRICT ANTI-FABRICATION RULE:
- Rely ONLY on facts backed by Google Search results retrieved in this turn.
- NEVER invent registration numbers, TINs, founders, owners, shareholders, employee counts, publication dates, or financial figures.
- Leave unknown fields null or empty arrays, and explicitly list missing items in dataGaps.
- Return JSON ONLY matching the requested schema.`;

const RESEARCH_OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    found: { type: 'boolean' },
    isEthiopianEntity: { type: 'boolean' },
    reason: { type: 'string' },
    englishName: { type: 'string' },
    amharicName: { type: 'string' },
    previousNames: { type: 'array', items: { type: 'string' } },
    alternativeNames: { type: 'array', items: { type: 'string' } },
    abbreviations: { type: 'array', items: { type: 'string' } },
    yearEstablished: { type: 'integer' },
    registrationInfo: { type: 'string' },
    entityType: {
      type: 'string',
      enum: [
        'State-Owned Enterprise',
        'Private Limited Company (PLC)',
        'Share Company (S.C.)',
        'Subsidiary of Foreign Group',
        'Higher Education Institution',
        'Public-Private Joint Venture',
        'Conglomerate / Group',
        'Regulatory / Exchange Entity',
      ],
    },
    presenceScope: {
      type: 'string',
      enum: [
        'ethiopia_only',
        'ethiopia_headquartered_international',
        'foreign_parent_ethiopian_subsidiary',
      ],
    },
    shortDescription: { type: 'string' },
    businessDescription: { type: 'string' },
    mainSector: { type: 'string' },
    industryClassification: { type: 'string' },
    productsAndServices: { type: 'array', items: { type: 'string' } },
    mainBusinessActivities: { type: 'array', items: { type: 'string' } },
    headquarters: { type: 'string' },
    operatingRegion: { type: 'string' },
    ethiopiaOperations: { type: 'array', items: { type: 'string' } },
    internationalOperations: { type: 'array', items: { type: 'string' } },
    locations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          type: {
            type: 'string',
            enum: ['headquarters', 'factory', 'branch', 'office', 'campus', 'hub', 'farm', 'station'],
          },
          notes: { type: 'string' },
        },
        required: ['name', 'city', 'country', 'type'],
      },
    },
    employeeCount: { type: 'string' },
    ownershipSummary: { type: 'string' },
    founders: { type: 'array', items: { type: 'string' } },
    owners: { type: 'array', items: { type: 'string' } },
    shareholders: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          stake: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['name'],
      },
    },
    parentCompany: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        amharicName: { type: 'string' },
        country: { type: 'string' },
        relationship: { type: 'string' },
      },
      required: ['name', 'country', 'relationship'],
    },
    executives: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          role: { type: 'string' },
        },
        required: ['name', 'role'],
      },
    },
    directors: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          role: { type: 'string' },
        },
        required: ['name', 'role'],
      },
    },
    subsidiaries: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          sector: { type: 'string' },
          description: { type: 'string' },
          relationship: { type: 'string' },
          operatingInEthiopia: { type: 'boolean' },
        },
        required: ['name'],
      },
    },
    recentActivities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          date: { type: 'string' },
          category: { type: 'string' },
          summary: { type: 'string' },
        },
        required: ['title'],
      },
    },
    dataGaps: { type: 'array', items: { type: 'string' } },
    keywords: { type: 'array', items: { type: 'string' } },
  },
  required: ['found', 'isEthiopianEntity'],
};

const ACCENT_PALETTE: Array<[string, string]> = [
  ['#1E3A5F', '#3B6E9C'],
  ['#0F4C5C', '#1E6F84'],
  ['#7A5C43', '#A17C5A'],
  ['#2D3748', '#4A5568'],
  ['#1B4332', '#2D6A4F'],
  ['#3B3252', '#5B4E77'],
];

function pickAccentPair(seed: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return ACCENT_PALETTE[hash % ACCENT_PALETTE.length];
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

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim())
    .filter(Boolean);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/status', async (_req: Request, res: Response) => {
    try {
      const status = await getDataSourceStatus();
      res.json(status);
    } catch {
      res.status(500).json({ error: 'Unable to determine database status.' });
    }
  });

  app.get('/api/companies', async (req: Request, res: Response) => {
    const parsed = companyQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid query parameters.' });
      return;
    }
    try {
      const companies = await listCompanies(parsed.data);
      const status = await getDataSourceStatus();
      res.json({
        companies,
        total: companies.length,
        source: status.mode,
        connected: status.connected,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load company directory.' });
    }
  });

  app.get('/api/companies/:id', async (req: Request, res: Response) => {
    const parsed = companyIdSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid company identifier.' });
      return;
    }
    try {
      const company = await getCompanyById(parsed.data);
      if (!company) {
        res.status(404).json({ error: 'Company not found.' });
        return;
      }
      res.json({ company });
    } catch {
      res.status(500).json({ error: 'Failed to load company profile.' });
    }
  });

  app.post('/api/research', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: 'Too many research requests. Please wait a minute and try again.',
      });
      return;
    }

    const parsedBody = researchRequestSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        error: parsedBody.error.issues[0]?.message || 'Please enter a valid company name (2 to 120 characters).',
      });
      return;
    }

    const rawQuery = parsedBody.data.query;

    if (isExplicitForeignQuery(rawQuery)) {
      await logResearchRun({
        queryText: rawQuery,
        outcome: 'disqualified_foreign',
        modelName: MODEL_NAME,
        groundingUsed: false,
        citationCount: 0,
      });
      res.json({ found: false, message: 'No qualifying Ethiopian entity matched this query.' });
      return;
    }

    // Check existing persisted record first
    const existingSlug = normalizeSlug(rawQuery);
    const existing = existingSlug ? await getCompanyById(existingSlug) : null;
    if (existing) {
      res.json({ found: true, company: existing, fromDatabase: true });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Live web-grounded research is unavailable because GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    try {
      const prompt = `Research the exact business or institution matching: "${rawQuery}".
1. Confirm from Google Search results whether an active Ethiopian company or Ethiopian subsidiary/branch exists with this exact name (do NOT merge with a similarly named company).
2. If unconfirmed or purely foreign, return found=false and isEthiopianEntity=false.
3. If found, return only facts supported by search results. Leave unknown fields empty/null and list them in dataGaps.`;

      // Strictly require Google Search grounding — NEVER silently fall back to ungrounded generation
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction: ETHIOPIA_RESEARCH_SYSTEM_INSTRUCTION,
        tools: [{ type: 'google_search' }],
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESEARCH_OUTPUT_SCHEMA,
        },
      });

      const rawText = interaction.output_text ?? '';
      const parsed = parseJsonSafely(rawText);
      if (!parsed) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: 'error',
          modelName: MODEL_NAME,
          groundingUsed: true,
          citationCount: 0,
          errorSummary: 'Malformed JSON from grounded research response.',
        });
        res.status(502).json({
          error: 'Could not structure grounded research output. Please try again.',
        });
        return;
      }

      const found = parsed.found === true && parsed.isEthiopianEntity === true;
      const englishName = typeof parsed.englishName === 'string' ? parsed.englishName.trim() : '';

      if (!found || !englishName) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: 'not_found',
          modelName: MODEL_NAME,
          groundingUsed: true,
          citationCount: 0,
        });
        res.json({
          found: false,
          message:
            typeof parsed.reason === 'string' && parsed.reason.trim()
              ? parsed.reason.trim()
              : 'Company not found in verified Ethiopian web sources.',
        });
        return;
      }

      // Extract grounded web citations (never conflating access date with publication date)
      const accessDate = new Date().toISOString().slice(0, 10);
      const seenUrls = new Set<string>();
      const claims: ClaimEvidence[] = [];

      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  const safeUrl = sanitizeHttpUrl(ann.url);
                  if (!safeUrl || seenUrls.has(safeUrl)) continue;
                  seenUrls.add(safeUrl);
                  let sourceName = 'Public Web Source';
                  try {
                    sourceName = new URL(safeUrl).hostname.replace(/^www\./, '');
                  } catch {
                    // keep default
                  }
                  claims.push({
                    fieldKey: 'web_grounding',
                    claimText: ann.title?.trim() || `Web search citation for ${englishName}`,
                    sourceName,
                    sourceUrl: safeUrl,
                    sourceType: 'ai_search',
                    publicationDate: null, // Unknown unless explicitly extracted from document
                    accessDate,
                    verificationStatus: 'unverified',
                    evidenceNotes:
                      'Retrieved via Gemini Google Search grounding. Pending human source review before marking verified.',
                  });
                }
              }
            }
          }
        }
      }

      // Guardrail: refuse to save or return an AI profile without at least one grounded web citation
      if (claims.length === 0) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: 'grounding_failed',
          modelName: MODEL_NAME,
          groundingUsed: true,
          citationCount: 0,
          errorSummary: 'No url_citation annotations returned; refused to publish unsupported claims.',
        });
        res.status(422).json({
          found: false,
          groundingMissing: true,
          error:
            'No verifiable web sources were returned for this query. FirmLens refuses to publish AI claims without source citations.',
        });
        return;
      }

      const id = normalizeSlug(englishName) || `et-${Date.now()}`;
      const [accentColor, secondaryColor] = pickAccentPair(englishName);
      const subsidiariesRaw = Array.isArray(parsed.subsidiaries) ? parsed.subsidiaries : [];
      const executivesRaw = Array.isArray(parsed.executives) ? parsed.executives : [];
      const directorsRaw = Array.isArray(parsed.directors) ? parsed.directors : [];
      const shareholdersRaw = Array.isArray(parsed.shareholders) ? parsed.shareholders : [];
      const locationsRaw = Array.isArray(parsed.locations) ? parsed.locations : [];
      const activitiesRaw = Array.isArray(parsed.recentActivities) ? parsed.recentActivities : [];

      const companyProfile: CompanyProfile = {
        id,
        englishName,
        amharicName: typeof parsed.amharicName === 'string' && parsed.amharicName.trim() ? parsed.amharicName.trim() : undefined,
        previousNames: asStringArray(parsed.previousNames),
        alternativeNames: asStringArray(parsed.alternativeNames),
        abbreviations: asStringArray(parsed.abbreviations),
        yearEstablished:
          typeof parsed.yearEstablished === 'number' && parsed.yearEstablished >= 1800 && parsed.yearEstablished <= 2030
            ? parsed.yearEstablished
            : undefined,
        registrationInfo:
          typeof parsed.registrationInfo === 'string' && parsed.registrationInfo.trim()
            ? parsed.registrationInfo.trim()
            : undefined,
        entityType: (typeof parsed.entityType === 'string' ? parsed.entityType : 'Private Limited Company (PLC)') as CompanyProfile['entityType'],
        presenceScope: (typeof parsed.presenceScope === 'string' ? parsed.presenceScope : 'ethiopia_only') as CompanyProfile['presenceScope'],
        monogram: computeMonogram(englishName),
        accentColor,
        secondaryColor,
        logoStyle: 'solid',
        shortDescription:
          typeof parsed.shortDescription === 'string' && parsed.shortDescription.trim()
            ? parsed.shortDescription.trim()
            : `Ethiopian business profile generated from ${claims.length} web citation(s).`,
        businessDescription:
          typeof parsed.businessDescription === 'string' && parsed.businessDescription.trim()
            ? parsed.businessDescription.trim()
            : 'Details limited to retrieved web citations. Pending human review.',
        mainSector: typeof parsed.mainSector === 'string' && parsed.mainSector.trim() ? parsed.mainSector.trim() : 'General Business',
        industryClassification:
          typeof parsed.industryClassification === 'string' && parsed.industryClassification.trim()
            ? parsed.industryClassification.trim()
            : 'Not found',
        productsAndServices: asStringArray(parsed.productsAndServices),
        mainBusinessActivities: asStringArray(parsed.mainBusinessActivities),
        headquarters: typeof parsed.headquarters === 'string' && parsed.headquarters.trim() ? parsed.headquarters.trim() : 'Not found',
        operatingRegion: typeof parsed.operatingRegion === 'string' && parsed.operatingRegion.trim() ? parsed.operatingRegion.trim() : 'Ethiopia',
        countriesOfOperation: {
          ethiopia: asStringArray(parsed.ethiopiaOperations),
          international: asStringArray(parsed.internationalOperations),
        },
        locations: locationsRaw
          .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object' && typeof (l as Record<string, unknown>).name === 'string'))
          .map((l) => ({
            name: String(l.name).trim(),
            city: typeof l.city === 'string' && l.city.trim() ? l.city.trim() : 'Not found',
            country: typeof l.country === 'string' && l.country.trim() ? l.country.trim() : 'Ethiopia',
            type: (typeof l.type === 'string' ? l.type : 'office') as CompanyProfile['locations'][number]['type'],
            notes: typeof l.notes === 'string' && l.notes.trim() ? l.notes.trim() : undefined,
          })),
        employeeCount: typeof parsed.employeeCount === 'string' && parsed.employeeCount.trim() ? parsed.employeeCount.trim() : undefined,
        ownershipSummary: typeof parsed.ownershipSummary === 'string' && parsed.ownershipSummary.trim() ? parsed.ownershipSummary.trim() : undefined,
        founders: asStringArray(parsed.founders),
        owners: asStringArray(parsed.owners),
        shareholders: shareholdersRaw
          .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object' && typeof (s as Record<string, unknown>).name === 'string'))
          .map((s) => ({
            name: String(s.name).trim(),
            stake: typeof s.stake === 'string' && s.stake.trim() ? s.stake.trim() : undefined,
            notes: typeof s.notes === 'string' && s.notes.trim() ? s.notes.trim() : undefined,
            verificationStatus: 'unverified',
          })),
        parentCompany:
          parsed.parentCompany && typeof parsed.parentCompany === 'object' && typeof (parsed.parentCompany as Record<string, unknown>).name === 'string'
            ? {
                name: String((parsed.parentCompany as Record<string, unknown>).name).trim(),
                amharicName:
                  typeof (parsed.parentCompany as Record<string, unknown>).amharicName === 'string'
                    ? String((parsed.parentCompany as Record<string, unknown>).amharicName).trim()
                    : undefined,
                country:
                  typeof (parsed.parentCompany as Record<string, unknown>).country === 'string'
                    ? String((parsed.parentCompany as Record<string, unknown>).country).trim()
                    : 'Ethiopia',
                relationship:
                  typeof (parsed.parentCompany as Record<string, unknown>).relationship === 'string'
                    ? String((parsed.parentCompany as Record<string, unknown>).relationship).trim()
                    : 'Parent company',
              }
            : undefined,
        executives: executivesRaw
          .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object' && typeof (e as Record<string, unknown>).name === 'string'))
          .map((e) => ({
            name: String(e.name).trim(),
            role: typeof e.role === 'string' ? e.role.trim() : 'Executive',
            category: 'executive',
            verificationStatus: 'unverified',
          })),
        directors: directorsRaw
          .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object' && typeof (d as Record<string, unknown>).name === 'string'))
          .map((d) => ({
            name: String(d.name).trim(),
            role: typeof d.role === 'string' ? d.role.trim() : 'Director',
            category: 'director',
            verificationStatus: 'unverified',
          })),
        subsidiaries: subsidiariesRaw
          .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object' && typeof (s as Record<string, unknown>).name === 'string'))
          .map((s) => {
            const sName = String(s.name).trim();
            const [sAccent] = pickAccentPair(sName);
            return {
              name: sName,
              sector: typeof s.sector === 'string' ? s.sector.trim() : 'General Business',
              description: typeof s.description === 'string' ? s.description.trim() : '',
              relationship: typeof s.relationship === 'string' ? s.relationship.trim() : 'Subsidiary',
              monogram: computeMonogram(sName),
              accentColor: sAccent,
              operatingInEthiopia: s.operatingInEthiopia !== false,
            };
          }),
        recentActivities: activitiesRaw
          .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object' && typeof (a as Record<string, unknown>).title === 'string'))
          .map((a) => ({
            title: String(a.title).trim(),
            date: typeof a.date === 'string' && a.date.trim() ? a.date.trim() : undefined,
            category: (typeof a.category === 'string' ? a.category : 'Corporate') as CompanyProfile['recentActivities'][number]['category'],
            summary: typeof a.summary === 'string' ? a.summary.trim() : '',
            verificationStatus: 'unverified',
          })),
        keywords: asStringArray(parsed.keywords),
        dataGaps: asStringArray(parsed.dataGaps),
        isEthiopianEntity: true,
        originTag: 'live_research',
        datasetTier: 'live_research',
        identityStatus: 'unverified',
        claims,
        evidenceSummary: {
          totalClaims: claims.length,
          verifiedClaims: 0,
          unverifiedClaims: claims.length,
          disputedClaims: 0,
          outdatedClaims: 0,
          distinctSources: seenUrls.size,
        },
      };

      const persistedTo = await saveResearchedCompany(companyProfile);
      await logResearchRun({
        queryText: rawQuery,
        companyId: companyProfile.id,
        outcome: 'found_saved',
        modelName: MODEL_NAME,
        groundingUsed: true,
        citationCount: claims.length,
      });

      res.json({
        found: true,
        company: companyProfile,
        persistedTo,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Research request failed';
      if (isQuotaError(err)) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: 'quota_blocked',
          modelName: MODEL_NAME,
          groundingUsed: false,
          citationCount: 0,
          errorSummary: 'Gemini/Search grounding quota exceeded (429).',
        });
        res.status(429).json({
          error:
            'Live grounded research is temporarily rate-limited. FirmLens will not generate unverified claims without web citations. Please retry shortly.',
        });
        return;
      }
      await logResearchRun({
        queryText: rawQuery,
        outcome: 'error',
        modelName: MODEL_NAME,
        groundingUsed: true,
        citationCount: 0,
        errorSummary: message,
      });
      res.status(502).json({
        error: 'Unable to complete grounded corporate lookup right now. Please try again shortly.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '..', 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(500).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FirmLens server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
