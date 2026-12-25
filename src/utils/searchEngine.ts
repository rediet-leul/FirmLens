import type { CompanyProfile, MatchTier, SearchResultItem } from '../types/company';

// Foreign institutions/companies explicitly excluded from fuzzy-matching into Ethiopian entities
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

// Normalize text for comparison while preserving Ethiopic/Amharic Unicode code points
export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’"`.,:;!?()[\]{}/\\|_+-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripLegalSuffixes(name: string): string {
  return normalizeQuery(name)
    .replace(
      /\b(p\s+l\s+c|plc|s\s+c|sc|share\s+company|private\s+limited\s+company|limited|ltd|corp|corporation|inc|group|enterprise)\b/g,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWholeWord(text: string, term: string): boolean {
  if (!text || !term) return false;
  // For non-ASCII (e.g., Amharic/Ethiopic), JS \b doesn't match word boundaries, so use space-padded token check
  if (/[^\x00-\x7F]/.test(term)) {
    return ` ${text} `.includes(` ${term} `);
  }
  const re = new RegExp(`(?:^|\\s)${escapeRegExp(term)}(?:$|\\s)`);
  return re.test(text);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = b.charAt(i - 1) === a.charAt(j - 1) ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j - 1] + cost,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j] + 1
      );
    }
  }
  return matrix[b.length][a.length];
}

function fuzzyRatio(a: string, b: string): number {
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  return 1 - levenshtein(a, b) / maxLen;
}

export function isExplicitForeignQuery(rawQuery: string): boolean {
  const trimmed = rawQuery.trim();
  if (!trimmed) return false;
  return DISQUALIFIED_FOREIGN_PATTERNS.some((pattern) => pattern.test(trimmed));
}

const TIER_RANK: Record<MatchTier, number> = {
  exact_name: 4,
  alternative_name: 3,
  similar_name: 2,
  description_industry: 1,
};

function bestTokenFuzzyScore(queryTokens: string[], targetText: string): number {
  const targetTokens = normalizeQuery(targetText).split(' ').filter(Boolean);
  if (queryTokens.length === 0 || targetTokens.length === 0) return 0;

  let total = 0;
  let matched = 0;

  for (const qt of queryTokens) {
    let best = 0;
    for (const tt of targetTokens) {
      if (tt === qt) {
        best = 1;
        break;
      }
      if (qt.length >= 3 && tt.startsWith(qt)) {
        best = Math.max(best, 0.9);
      } else if (qt.length >= 4 && tt.includes(qt)) {
        best = Math.max(best, 0.78);
      } else if (qt.length >= 4 && tt.length >= 4) {
        const sim = fuzzyRatio(qt, tt);
        if (sim >= 0.74) {
          best = Math.max(best, sim * 0.88);
        }
      }
    }
    if (best > 0) {
      matched += 1;
      total += best;
    }
  }

  if (matched === 0) return 0;
  const coverage = matched / queryTokens.length;
  return (total / queryTokens.length) * (0.45 + 0.55 * coverage);
}

export interface SearchResponse {
  results: SearchResultItem[];
  isForeignOnlyMatch: boolean;
}

export function searchEthiopianCompanies(
  companies: CompanyProfile[],
  rawQuery: string,
  sectorFilter?: string
): SearchResponse {
  // STEP 1: Enforce Ethiopia-only geographic restriction BEFORE any ranking
  let ethiopianPool = companies.filter((c) => c.isEthiopianEntity === true);

  if (sectorFilter && sectorFilter !== 'All') {
    ethiopianPool = ethiopianPool.filter((c) => c.mainSector === sectorFilter);
  }

  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return {
      results: ethiopianPool.map((company) => ({
        company,
        matchTier: 'exact_name',
        score: 0,
      })),
      isForeignOnlyMatch: false,
    };
  }

  // Disambiguate explicitly foreign organizations (e.g., "BITS Pilani") so they never hijack Ethiopian results
  if (isExplicitForeignQuery(trimmed)) {
    return {
      results: [],
      isForeignOnlyMatch: true,
    };
  }

  const qNorm = normalizeQuery(trimmed);
  // Punctuation-only query (e.g., "...") returns no matches rather than all companies
  if (!qNorm) {
    return {
      results: [],
      isForeignOnlyMatch: false,
    };
  }

  const qStripped = stripLegalSuffixes(trimmed);
  // Reject queries made solely of meaningless single ASCII character (e.g., "a")
  const hasNonAscii = /[^\x00-\x7F]/.test(qNorm);
  if (qNorm.length < 2 && !hasNonAscii) {
    return {
      results: [],
      isForeignOnlyMatch: false,
    };
  }

  const effectiveTokens = (qStripped || qNorm)
    .split(' ')
    .filter((t) => t.length >= 2 || /[^\x00-\x7F]/.test(t));

  // Detect legal-suffix-only queries (e.g., "group", "plc", "s.c.", "limited")
  const isSuffixOnlyQuery = qStripped.length === 0;

  const ranked: SearchResultItem[] = [];

  for (const company of ethiopianPool) {
    const englishNorm = normalizeQuery(company.englishName);
    const englishStripped = stripLegalSuffixes(company.englishName);
    const amharicNorm = company.amharicName ? normalizeQuery(company.amharicName) : '';

    // For suffix-only queries like "group" or "plc", only match entities whose official name contains the exact word
    if (isSuffixOnlyQuery) {
      if (hasWholeWord(englishNorm, qNorm)) {
        ranked.push({
          company,
          matchTier: 'similar_name',
          score: 500,
          matchedTerm: company.englishName,
        });
      }
      continue;
    }

    // Priority 1: Exact Ethiopian company-name match (English or Amharic)
    if (
      englishNorm === qNorm ||
      (qStripped.length >= 2 && englishStripped === qStripped) ||
      (amharicNorm && amharicNorm === qNorm)
    ) {
      ranked.push({
        company,
        matchTier: 'exact_name',
        score: 1000,
        matchedTerm: amharicNorm === qNorm ? company.amharicName : company.englishName,
      });
      continue;
    }

    const altPool = [
      ...(company.alternativeNames ?? []),
      ...(company.previousNames ?? []),
      ...(company.abbreviations ?? []),
    ];

    // Priority 2: Exact match on alternative name, previous name, or abbreviation
    let exactAltMatch: string | undefined;
    for (const alt of altPool) {
      const altNorm = normalizeQuery(alt);
      const altStripped = stripLegalSuffixes(alt);
      if (altNorm === qNorm || (qStripped.length >= 2 && altStripped && altStripped === qStripped)) {
        exactAltMatch = alt;
        break;
      }
    }

    if (exactAltMatch) {
      ranked.push({
        company,
        matchTier: 'alternative_name',
        score: 880,
        matchedTerm: exactAltMatch,
      });
      continue;
    }

    // Strong whole-word / prefix alias match (avoids "ste" inside "nonexistent")
    let strongAltMatch: string | undefined;
    let strongAltScore = 0;
    for (const alt of altPool) {
      const altNorm = normalizeQuery(alt);
      if (!altNorm) continue;
      if (qNorm.length >= 3 && altNorm.startsWith(qNorm)) {
        strongAltMatch = alt;
        strongAltScore = Math.max(strongAltScore, 770);
      } else if (qNorm.length >= 3 && hasWholeWord(altNorm, qNorm)) {
        strongAltMatch = alt;
        strongAltScore = Math.max(strongAltScore, 740);
      } else if (altNorm.length >= 3 && hasWholeWord(qNorm, altNorm)) {
        strongAltMatch = alt;
        strongAltScore = Math.max(strongAltScore, 720);
      }
    }

    // Check official English/Amharic prefix match so "ethio" ranks Ethio Telecom above "BGI Ethiopia"
    const officialStartsWith =
      (qNorm.length >= 2 && englishNorm.startsWith(qNorm)) ||
      (qStripped.length >= 2 && englishStripped.startsWith(qStripped));
    const amharicContains = Boolean(amharicNorm && qNorm.length >= 2 && amharicNorm.includes(qNorm));

    if (officialStartsWith) {
      ranked.push({
        company,
        matchTier: 'similar_name',
        // Higher score than substring alt match when user types a clear name prefix
        score: qNorm.length >= 4 && englishNorm.startsWith(`${qNorm} `) ? 810 : 795,
        matchedTerm: company.englishName,
      });
      continue;
    }

    if (amharicContains) {
      ranked.push({
        company,
        matchTier: 'similar_name',
        score: 790,
        matchedTerm: company.amharicName || company.englishName,
      });
      continue;
    }

    if (strongAltMatch) {
      ranked.push({
        company,
        matchTier: 'alternative_name',
        score: strongAltScore,
        matchedTerm: strongAltMatch,
      });
      continue;
    }

    // Priority 3: Partial word, substring (min 3 chars), or fuzzy typo match on official name / aliases
    let bestNameScore = 0;
    let nameMatchedTerm = company.englishName;

    if (qNorm.length >= 3 && hasWholeWord(englishNorm, qNorm)) {
      bestNameScore = 680;
    } else if (qNorm.length >= 4 && englishNorm.includes(qNorm)) {
      bestNameScore = 630;
    } else {
      // Score official name tokens higher than secondary alias tokens (so "safarcom" ranks Safaricom ahead of M-Pesa)
      const officialTokenScore = bestTokenFuzzyScore(effectiveTokens, company.englishName);
      const firstOfficialToken = normalizeQuery(company.englishName).split(' ')[0] ?? '';
      const firstTokenSim =
        effectiveTokens.length > 0 && firstOfficialToken.length >= 4 && effectiveTokens[0].length >= 4
          ? fuzzyRatio(effectiveTokens[0], firstOfficialToken)
          : 0;
      const officialFullSim =
        qStripped.length >= 4 ? fuzzyRatio(qStripped, englishStripped) : 0;

      const altTokenScore = bestTokenFuzzyScore(effectiveTokens, altPool.join(' '));
      const altFullSim =
        qStripped.length >= 4
          ? Math.max(
              0,
              ...altPool
                .map((a) => stripLegalSuffixes(a))
                .filter((a) => a.length >= 4)
                .map((a) => fuzzyRatio(qStripped, a))
            )
          : 0;

      const leadingBoost = firstTokenSim >= 0.72 ? 45 : 0;

      if (officialFullSim >= 0.7) {
        bestNameScore = Math.round(560 + officialFullSim * 120) + leadingBoost;
      } else if (officialTokenScore >= 0.64) {
        bestNameScore = Math.round(520 + officialTokenScore * 120) + leadingBoost;
      } else if (altFullSim >= 0.72) {
        bestNameScore = Math.round(490 + altFullSim * 100);
      } else if (altTokenScore >= 0.68) {
        bestNameScore = Math.round(460 + altTokenScore * 100);
      }
    }

    if (bestNameScore > 0) {
      ranked.push({
        company,
        matchTier: 'similar_name',
        score: bestNameScore,
        matchedTerm: nameMatchedTerm,
      });
      continue;
    }

    // Priority 4: Search description, products, services, sector, industry, keywords, location
    const descriptorText = [
      company.mainSector,
      company.industryClassification,
      company.shortDescription,
      company.businessDescription,
      company.headquarters,
      ...(company.productsAndServices ?? []),
      ...(company.mainBusinessActivities ?? []),
      ...(company.keywords ?? []),
    ].join(' ');

    const descriptorNorm = normalizeQuery(descriptorText);
    const directWholeHit = qNorm.length >= 3 && hasWholeWord(descriptorNorm, qNorm);
    const directLongSubHit = qNorm.length >= 5 && descriptorNorm.includes(qNorm);
    const tokenDescScore = bestTokenFuzzyScore(effectiveTokens, descriptorText);

    if (directWholeHit || directLongSubHit || tokenDescScore >= 0.62) {
      const keywordExactHit = (company.keywords ?? []).some((kw) => normalizeQuery(kw) === qNorm);
      const sectorExactHit = normalizeQuery(company.mainSector).includes(qNorm);
      const computedScore =
        (keywordExactHit ? 360 : sectorExactHit ? 320 : directWholeHit ? 270 : 180) +
        Math.round(tokenDescScore * 100);

      ranked.push({
        company,
        matchTier: 'description_industry',
        score: computedScore,
        matchedTerm: company.mainSector,
      });
    }
  }

  // Sort strictly by score tier first, keeping exact name & prefix matches above unrelated substring matches
  ranked.sort((a, b) => {
    // Allow strong official prefix match (score >= 790) to outrank weak alias substring match (score <= 770)
    const aIsExact = a.matchTier === 'exact_name';
    const bIsExact = b.matchTier === 'exact_name';
    if (aIsExact !== bIsExact) return aIsExact ? -1 : 1;

    if (b.score !== a.score) return b.score - a.score;

    const tierDiff = TIER_RANK[b.matchTier] - TIER_RANK[a.matchTier];
    if (tierDiff !== 0) return tierDiff;

    return a.company.englishName.localeCompare(b.company.englishName);
  });

  return {
    results: ranked,
    isForeignOnlyMatch: false,
  };
}

export function getSearchSuggestions(
  companies: CompanyProfile[],
  rawQuery: string,
  limit = 6
): SearchResultItem[] {
  if (!rawQuery.trim()) return [];
  const { results } = searchEthiopianCompanies(companies, rawQuery);
  return results.slice(0, limit);
}

export function matchTierLabel(tier: MatchTier): string {
  switch (tier) {
    case 'exact_name':
      return 'Exact match';
    case 'alternative_name':
      return 'Alias / previous name';
    case 'similar_name':
      return 'Similar name';
    case 'description_industry':
      return 'Sector / activity match';
  }
}
