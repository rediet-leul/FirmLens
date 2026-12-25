import { z } from 'zod';

export const companyQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  sector: z.string().trim().max(120).optional(),
  tier: z.enum(['all', 'curated_traditional', 'legacy_directory', 'live_research']).optional(),
  status: z.enum(['all', 'verified', 'unverified', 'disputed', 'outdated']).optional(),
});

export const companyIdSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9-]+$/i, 'Invalid company identifier');

export const researchRequestSchema = z.object({
  query: z
    .string()
    .trim()
    .min(2, 'Please enter at least 2 characters.')
    .max(120, 'Company name must be 120 characters or fewer.'),
});

/** Allow only http: and https: URLs to prevent unsafe schemes in citations. */
export function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
}
