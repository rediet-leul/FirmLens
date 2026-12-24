import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client (server-side only)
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

interface InternalEvidenceEntry {
  sourceUrl: string;
  publisher: string;
  publicationDate: string;
  dateAccessed: string;
  factSupported: string;
  verificationStatus: 'verified' | 'corroborated' | 'primary_registry';
}

interface CachedResearchResult {
  found: boolean;
  reason?: string;
  message?: string;
  company?: Record<string, unknown>;
  cachedAt: number;
}

// Internal evidence vault retained purely for server-side data governance; never exposed to UI
const internalEvidenceVault = new Map<string, InternalEvidenceEntry[]>();
const researchCache = new Map<string, CachedResearchResult>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours
let searchToolCooldownUntil = 0;
const SEARCH_COOLDOWN_MS = 1000 * 60 * 15; // 15 minutes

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

// Simple slug generator
function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
}

// Safe JSON extractor in case grounding returns fenced JSON or preamble text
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

const ETHIOPIA_RESEARCH_SYSTEM_INSTRUCTION = `You are a corporate intelligence researcher specializing exclusively in Ethiopia.

STRICT GEOGRAPHIC RULE:
- ONLY return a company profile if the company is officially registered in Ethiopia, headquartered in Ethiopia, OR operates a verified Ethiopian branch, subsidiary, factory, campus, or business entity inside Ethiopia.
- If the query refers to a foreign company with NO qualifying Ethiopian business entity (for example: BITS Pilani in India, Infosys, Apple Inc., Tesla, Alibaba, Tata, etc.), return {"found": false, "isEthiopianEntity": false, "reason": "No qualifying Ethiopian entity found for this query."}.
- Name disambiguation: When an Ethiopian entity and a foreign institution share similar names (such as "BITS College" in Addis Ababa, Ethiopia vs "BITS Pilani" in India), ALWAYS select the Ethiopian entity and completely ignore the foreign one.
- A foreign parent company may be mentioned inside the parentCompany field of its Ethiopian subsidiary, never as an independent Ethiopian entity.

ACCURACY & ANTI-FABRICATION RULE:
- Rely on official company websites, Ethiopian government registration records, regulatory agencies (NBE, Ministry of Trade and Regional Integration, Ethiopian Investment Commission, FDRE Higher Education Relevance and Quality Agency / Education and Training Authority, Ethiopian Communications Authority), annual reports, and credible news publications.
- NEVER invent, guess, or extrapolate missing facts (registration numbers, exact employee counts, founders, shareholders, dates). Use null or empty arrays when unverified.
- Return JSON ONLY matching the exact requested structure.`;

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
            enum: ['headquarters', 'factory', 'branch', 'office', 'campus', 'hub'],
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
        required: ['name', 'sector', 'description', 'relationship', 'operatingInEthiopia'],
      },
    },
    recentActivities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          date: { type: 'string' },
          category: {
            type: 'string',
            enum: ['Expansion', 'Partnership', 'Product', 'Investment', 'Corporate', 'Hiring', 'Project'],
          },
          summary: { type: 'string' },
        },
        required: ['title', 'category', 'summary'],
      },
    },
    keywords: { type: 'array', items: { type: 'string' } },
  },
  required: ['found', 'isEthiopianEntity'],
};

function computeMonogram(name: string): string {
  const cleaned = name
    .replace(/\b(plc|s\.c\.|sc|share|company|limited|group|ethiopia|ethiopian|of|the|and|for)\b/gi, '')
    .trim();
  const words = (cleaned || name).split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return (words[0] || 'ET').slice(0, 2).toUpperCase();
}

const ACCENT_PALETTE = [
  ['#0F5132', '#198754'],
  ['#1E3A5F', '#2B5B84'],
  ['#4A3728', '#7A5C43'],
  ['#2D3748', '#4A5568'],
  ['#1B4332', '#2D6A4F'],
  ['#3B3252', '#5B4E77'],
];

function pickAccentPair(seed: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const pair = ACCENT_PALETTE[hash % ACCENT_PALETTE.length];
  return [pair[0], pair[1]];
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
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/research', async (req: Request, res: Response) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!rawQuery || rawQuery.length < 2 || rawQuery.length > 120) {
      res.status(400).json({ error: 'Please enter a valid company name (2 to 120 characters).' });
      return;
    }

    if (isExplicitForeignQuery(rawQuery)) {
      res.json({ found: false, message: 'Company not found.' });
      return;
    }

    const cacheKey = rawQuery.toLowerCase().replace(/\s+/g, ' ');
    const cached = researchCache.get(cacheKey);
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
      res.json({
        found: cached.found,
        message: cached.message,
        company: cached.company,
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Live directory research is currently unavailable for this query. Try browsing the verified directory.',
      });
      return;
    }

    try {
      const prompt = `Research the business or institution matching the query: "${rawQuery}".
Determine first if there is a real, active company or institution officially registered in Ethiopia or operating inside Ethiopia (including Ethiopian subsidiaries, branches, banks, telecoms, airlines, colleges, manufacturers, tech/fintech startups, and conglomerates).
If it is solely a foreign entity with no qualifying Ethiopian business presence, set found=false and isEthiopianEntity=false.
If it exists in Ethiopia, return its complete, verified corporate profile JSON. Omit or leave empty any facts that cannot be verified from credible sources. Include recent Ethiopian business developments with dates where publicly documented.`;

      const canUseSearchGrounding = Date.now() >= searchToolCooldownUntil;
      let interaction;

      if (canUseSearchGrounding) {
        try {
          interaction = await ai.interactions.create({
            model: 'gemini-helium',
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
        } catch (searchErr) {
          if (isQuotaError(searchErr)) {
            searchToolCooldownUntil = Date.now() + SEARCH_COOLDOWN_MS;
            interaction = await ai.interactions.create({
              model: 'gemini-helium',
              input: prompt,
              system_instruction: ETHIOPIA_RESEARCH_SYSTEM_INSTRUCTION,
              generation_config: { thinking_level: 'low' },
              store: false,
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: RESEARCH_OUTPUT_SCHEMA,
              },
            });
          } else {
            throw searchErr;
          }
        }
      } else {
        interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: prompt,
          system_instruction: ETHIOPIA_RESEARCH_SYSTEM_INSTRUCTION,
          generation_config: { thinking_level: 'low' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: RESEARCH_OUTPUT_SCHEMA,
          },
        });
      }

      const rawText = interaction.output_text ?? '';
      const parsed = parseJsonSafely(rawText);

      if (!parsed) {
        res.status(502).json({
          error: 'Could not structure corporate research data for this query. Please try again.',
        });
        return;
      }

      const found = parsed.found === true && parsed.isEthiopianEntity === true;
      const englishName = typeof parsed.englishName === 'string' ? parsed.englishName.trim() : '';

      if (!found || !englishName) {
        const result: CachedResearchResult = {
          found: false,
          message: 'Company not found.',
          cachedAt: Date.now(),
        };
        researchCache.set(cacheKey, result);
        res.json({ found: false, message: 'Company not found.' });
        return;
      }

      // Capture grounded citations strictly inside internal server-side evidence vault
      const today = new Date().toISOString().slice(0, 10);
      const vaultEntries: InternalEvidenceEntry[] = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  let publisher = 'Public Web Record';
                  try {
                    publisher = new URL(ann.url).hostname.replace(/^www\./, '');
                  } catch {
                    // keep default
                  }
                  vaultEntries.push({
                    sourceUrl: ann.url,
                    publisher,
                    publicationDate: today,
                    dateAccessed: today,
                    factSupported: ann.title || `Corporate profile research for ${englishName}`,
                    verificationStatus: 'corroborated',
                  });
                }
              }
            }
          }
        }
      }

      const id = toSlug(englishName) || `et-${Date.now()}`;
      if (vaultEntries.length > 0) {
        internalEvidenceVault.set(id, vaultEntries);
      }

      const [accentColor, secondaryColor] = pickAccentPair(englishName);
      const subsidiariesRaw = Array.isArray(parsed.subsidiaries) ? parsed.subsidiaries : [];
      const subsidiaries = subsidiariesRaw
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
        });

      const executivesRaw = Array.isArray(parsed.executives) ? parsed.executives : [];
      const directorsRaw = Array.isArray(parsed.directors) ? parsed.directors : [];
      const shareholdersRaw = Array.isArray(parsed.shareholders) ? parsed.shareholders : [];
      const locationsRaw = Array.isArray(parsed.locations) ? parsed.locations : [];
      const activitiesRaw = Array.isArray(parsed.recentActivities) ? parsed.recentActivities : [];

      const companyProfile = {
        id,
        englishName,
        amharicName: typeof parsed.amharicName === 'string' && parsed.amharicName.trim() ? parsed.amharicName.trim() : undefined,
        previousNames: asStringArray(parsed.previousNames),
        alternativeNames: asStringArray(parsed.alternativeNames),
        abbreviations: asStringArray(parsed.abbreviations),
        yearEstablished: typeof parsed.yearEstablished === 'number' && parsed.yearEstablished > 1800 && parsed.yearEstablished <= 2030 ? parsed.yearEstablished : undefined,
        registrationInfo: typeof parsed.registrationInfo === 'string' && parsed.registrationInfo.trim() ? parsed.registrationInfo.trim() : undefined,
        entityType: typeof parsed.entityType === 'string' ? parsed.entityType : 'Private Limited Company (PLC)',
        presenceScope: typeof parsed.presenceScope === 'string' ? parsed.presenceScope : 'ethiopia_only',
        monogram: computeMonogram(englishName),
        accentColor,
        secondaryColor,
        logoStyle: 'solid',
        shortDescription: typeof parsed.shortDescription === 'string' ? parsed.shortDescription.trim() : `${englishName} is an enterprise operating in Ethiopia.`,
        businessDescription: typeof parsed.businessDescription === 'string' ? parsed.businessDescription.trim() : '',
        mainSector: typeof parsed.mainSector === 'string' ? parsed.mainSector.trim() : 'Commercial Services',
        industryClassification: typeof parsed.industryClassification === 'string' ? parsed.industryClassification.trim() : '',
        productsAndServices: asStringArray(parsed.productsAndServices),
        mainBusinessActivities: asStringArray(parsed.mainBusinessActivities),
        headquarters: typeof parsed.headquarters === 'string' ? parsed.headquarters.trim() : 'Addis Ababa, Ethiopia',
        operatingRegion: typeof parsed.operatingRegion === 'string' ? parsed.operatingRegion.trim() : 'Ethiopia',
        countriesOfOperation: {
          ethiopia: asStringArray(parsed.ethiopiaOperations).length > 0 ? asStringArray(parsed.ethiopiaOperations) : ['Ethiopia'],
          international: asStringArray(parsed.internationalOperations),
        },
        locations: locationsRaw
          .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object' && typeof (l as Record<string, unknown>).name === 'string'))
          .map((l) => ({
            name: String(l.name).trim(),
            city: typeof l.city === 'string' ? l.city.trim() : 'Addis Ababa',
            country: typeof l.country === 'string' ? l.country.trim() : 'Ethiopia',
            type: typeof l.type === 'string' ? l.type : 'office',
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
          })),
        parentCompany:
          parsed.parentCompany && typeof parsed.parentCompany === 'object' && typeof (parsed.parentCompany as Record<string, unknown>).name === 'string'
            ? {
                name: String((parsed.parentCompany as Record<string, unknown>).name).trim(),
                amharicName:
                  typeof (parsed.parentCompany as Record<string, unknown>).amharicName === 'string'
                    ? String((parsed.parentCompany as Record<string, unknown>).amharicName).trim()
                    : undefined,
                country: typeof (parsed.parentCompany as Record<string, unknown>).country === 'string'
                  ? String((parsed.parentCompany as Record<string, unknown>).country).trim()
                  : 'Ethiopia',
                relationship: typeof (parsed.parentCompany as Record<string, unknown>).relationship === 'string'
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
          })),
        directors: directorsRaw
          .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object' && typeof (d as Record<string, unknown>).name === 'string'))
          .map((d) => ({
            name: String(d.name).trim(),
            role: typeof d.role === 'string' ? d.role.trim() : 'Director',
            category: 'director',
          })),
        subsidiaries,
        recentActivities: activitiesRaw
          .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object' && typeof (a as Record<string, unknown>).title === 'string'))
          .map((a) => ({
            title: String(a.title).trim(),
            date: typeof a.date === 'string' && a.date.trim() ? a.date.trim() : undefined,
            category: typeof a.category === 'string' ? a.category : 'Corporate',
            summary: typeof a.summary === 'string' ? a.summary.trim() : '',
          })),
        keywords: asStringArray(parsed.keywords),
        isEthiopianEntity: true,
        originTag: 'live_research',
      };

      const result: CachedResearchResult = {
        found: true,
        company: companyProfile,
        cachedAt: Date.now(),
      };
      researchCache.set(cacheKey, result);
      res.json({ found: true, company: companyProfile });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Research request failed';
      console.error('[/api/research] error:', message);
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Directory research is temporarily rate-limited. Please wait a moment and retry.',
        });
        return;
      }
      res.status(502).json({
        error: 'Unable to complete corporate lookup right now. Please try again shortly.',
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
    const distDir = path.resolve(__dirname, 'dist');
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
