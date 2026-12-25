import { ArrowUpRight, Briefcase, ExternalLink, Scale, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CompanyProfile, VerificationStatus } from '../types/company';
import { CompanyLogo } from './CompanyLogo';
import { isSafeHttpUrl, VerificationBadge } from './VerificationBadge';

interface CareerCompareViewProps {
  companies: CompanyProfile[];
  onSelectCompany: (company: CompanyProfile) => void;
}

const ROLE_PRESETS = [
  'chemical regulation',
  'construction & civil engineering',
  'food safety & beverage quality',
  'textile dyeing & manufacturing',
  'coffee export & agriculture',
  'footwear & leather',
];

// Domain synonyms so queries like "chemical regulation" surface real relevant employers
const ROLE_SYNONYMS: Array<{ trigger: RegExp; expand: string[] }> = [
  {
    trigger: /chemical|coating|paint|adhesive|ehs|hazmat|regulation|compliance|environment/i,
    expand: ['chemical', 'chemicals', 'paint', 'coatings', 'adhesive', 'waterproofing', 'dyeing', 'finishing', 'textile', 'beverage', 'feed', 'quality'],
  },
  {
    trigger: /civil|road|bridge|construction|architect|structural/i,
    expand: ['construction', 'road', 'roads', 'bridge', 'bridges', 'infrastructure', 'real estate', 'buildings', 'cement', 'steel'],
  },
  {
    trigger: /food|beverage|safety|qa|qc|microbiology|dairy|poultry/i,
    expand: ['food', 'beverage', 'water', 'poultry', 'eggs', 'feed', 'oil', 'edible', 'bottling', 'agro'],
  },
  {
    trigger: /textile|garment|apparel|fashion|dye/i,
    expand: ['textile', 'garment', 'spinning', 'knitting', 'dyeing', 'cotton', 'apparel'],
  },
  {
    trigger: /coffee|agro|farm|export|supply chain|logistics/i,
    expand: ['coffee', 'export', 'washing', 'farm', 'agriculture', 'agro', 'logistics', 'trading'],
  },
  {
    trigger: /shoe|leather|footwear|tannery/i,
    expand: ['shoe', 'footwear', 'leather', 'tannery', 'boots'],
  },
];

export interface CareerMatch {
  company: CompanyProfile;
  score: number;
  matchedTerms: string[];
}

export function matchCompaniesForRole(
  companies: CompanyProfile[],
  rawRole: string
): CareerMatch[] {
  const q = rawRole.trim().toLowerCase();
  // Prioritize curated traditional 10 so results stay grounded & sourced
  const curated = companies.filter((c) => c.datasetTier === 'curated_traditional');
  const pool = curated.length > 0 ? curated : companies;

  if (!q) {
    return pool
      .filter((c) => c.entityType !== 'Unconfirmed Entity')
      .map((company) => ({ company, score: 0, matchedTerms: [] }));
  }

  const baseTokens = q
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !['and', 'the', 'for', 'with', 'job', 'role', 'in'].includes(t));

  const expanded = new Set<string>(baseTokens);
  for (const rule of ROLE_SYNONYMS) {
    if (rule.trigger.test(q)) {
      for (const word of rule.expand) expanded.add(word);
    }
  }

  return pool
    .filter((c) => c.entityType !== 'Unconfirmed Entity')
    .map((company) => {
      const haystack = [
        company.englishName,
        company.mainSector,
        company.industryClassification,
        company.shortDescription,
        company.businessDescription,
        ...company.productsAndServices,
        ...company.mainBusinessActivities,
        ...company.keywords,
      ]
        .join(' ')
        .toLowerCase();

      const matchedTerms: string[] = [];
      let score = 0;
      for (const token of expanded) {
        if (haystack.includes(token)) {
          matchedTerms.push(token);
          score += baseTokens.includes(token) ? 3 : 1;
        }
      }
      return { company, score, matchedTerms: matchedTerms.slice(0, 5) };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.company.englishName.localeCompare(b.company.englishName));
}

function getSignalStatus(company: CompanyProfile, keys: string[]): VerificationStatus {
  const claim = (company.claims ?? []).find((c) =>
    keys.some((k) => c.fieldKey.toLowerCase().includes(k))
  );
  return claim?.verificationStatus ?? 'unverified';
}

function getFirstSourceForKeys(company: CompanyProfile, keys: string[]) {
  return (company.claims ?? []).find((c) =>
    keys.some((k) => c.fieldKey.toLowerCase().includes(k))
  );
}

function extractProfitSignal(company: CompanyProfile): {
  text: string;
  status: VerificationStatus;
  note: string;
} {
  // Never fabricate net profit figures — report only sourced financial/capital events or "Not found"
  const capitalClaim = (company.claims ?? []).find(
    (c) =>
      c.fieldKey.toLowerCase().includes('capital') ||
      c.claimText.toLowerCase().includes('usd') ||
      c.claimText.toLowerCase().includes('etb') ||
      c.claimText.toLowerCase().includes('ifc')
  );
  if (capitalClaim) {
    return {
      text: capitalClaim.claimText,
      status: capitalClaim.verificationStatus,
      note: 'Net profit margin: Not found in reviewed public filings. Capital/deal context shown instead.',
    };
  }
  return {
    text: 'Not found',
    status: 'unverified',
    note: 'Audited profit statements and revenue figures are not publicly disclosed in reviewed sources.',
  };
}

function extractEnvironmentSignal(company: CompanyProfile): {
  text: string;
  status: VerificationStatus;
  note: string;
} {
  const sites = company.locations.length;
  const emp = company.employeeCount ? `Workforce: ${company.employeeCount}` : 'Workforce: Not found';
  const empStatus = getSignalStatus(company, ['employee']);
  const siteSummary =
    sites > 0
      ? `${sites} documented ${sites === 1 ? 'site' : 'sites'} (${company.headquarters}).`
      : `Location: ${company.headquarters || 'Not found'}.`;
  return {
    text: `${siteSummary} ${emp}.`,
    status: company.employeeCount ? empStatus : 'unverified',
    note: 'Internal workplace culture & safety ratings: Not found (no unverified review scores invented).',
  };
}

export function CareerCompareView({ companies, onSelectCompany }: CareerCompareViewProps) {
  const [roleQuery, setRoleQuery] = useState('chemical regulation');
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'kadisco-paint-and-adhesive',
    'buluko-textile-sc',
  ]);

  const matches = useMemo(
    () => matchCompaniesForRole(companies, roleQuery),
    [companies, roleQuery]
  );

  const comparedCompanies = useMemo(() => {
    const curated = companies.filter((c) => c.datasetTier === 'curated_traditional');
    return selectedIds
      .map((id) => curated.find((c) => c.id === id))
      .filter((c): c is CompanyProfile => Boolean(c));
  }, [companies, selectedIds]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <section className="space-y-10">
      {/* Header */}
      <div className="max-w-3xl space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium tracking-wide text-[#0F5132] dark:text-emerald-400">
          Career Intelligence · Freemium Preview
        </p>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Find and compare Ethiopian employers by role
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Enter a target field—such as <strong>chemical regulation</strong>—to discover matching companies and compare them strictly on evidenced <strong>work environment</strong>, <strong>pay</strong>, and <strong>profit/financial signals</strong>. Missing data stays marked <strong>Not found</strong>.
        </p>
      </div>

      {/* Role search input + quick presets */}
      <div className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
        <label htmlFor="career-role-input" className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
          Target job role or specialty
        </label>
        <div className="relative max-w-2xl">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="career-role-input"
            type="text"
            value={roleQuery}
            onChange={(e) => setRoleQuery(e.target.value)}
            placeholder="e.g., chemical regulation, road engineering, food safety…"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F5132] dark:focus:ring-emerald-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Try:</span>
          {ROLE_PRESETS.map((preset) => {
            const active = roleQuery.trim().toLowerCase() === preset.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setRoleQuery(preset)}
                className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F5132] text-white border-[#0F5132] dark:bg-emerald-600 dark:border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#16202C] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matching employers */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Matching employers ({matches.length})
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select up to 3 companies to compare side-by-side
          </span>
        </div>

        {matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map(({ company, matchedTerms }) => {
              const isSelected = selectedIds.includes(company.id);
              return (
                <div
                  key={company.id}
                  className={`p-5 rounded-xl border transition-all flex flex-col justify-between gap-4 ${
                    isSelected
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-[#0F5132] dark:border-emerald-500/70'
                      : 'bg-white dark:bg-[#111923] border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <CompanyLogo
                      monogram={company.monogram}
                      accentColor={company.accentColor}
                      secondaryColor={company.secondaryColor}
                      logoStyle={company.logoStyle}
                      size="sm"
                      name={company.englishName}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {company.englishName}
                        </h3>
                        <VerificationBadge status={company.identityStatus ?? 'unverified'} size="xs" />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {company.industryClassification}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 pt-0.5">
                        {company.shortDescription}
                      </p>
                      {matchedTerms.length > 0 && (
                        <p className="text-[11px] text-[#0F5132] dark:text-emerald-400 pt-1">
                          Matched keywords: {matchedTerms.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => toggleSelect(company.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F5132] text-white border-[#0F5132] dark:bg-emerald-600 dark:border-emerald-600'
                          : 'bg-white dark:bg-[#16202C] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {isSelected ? 'Selected for comparison' : 'Compare'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCompany(company)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5132] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <span>View full profile</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl text-center text-sm text-slate-600 dark:text-slate-400">
            No curated traditional employers matched “{roleQuery.trim()}”. Try another specialty such as <strong>chemical regulation</strong>, <strong>construction</strong>, or <strong>food safety</strong>.
          </div>
        )}
      </div>

      {/* Side-by-side evidence comparison */}
      <div className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Side-by-side evidence comparison
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            No invented salary, culture, or profit scores
          </span>
        </div>

        {comparedCompanies.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Select up to 3 companies above to compare their evidenced work environment, pay, and profit signals.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                  <th className="py-3 pr-4 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 w-44">
                    Dimension
                  </th>
                  {comparedCompanies.map((c) => (
                    <th key={c.id} className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 align-top">
                      <div>{c.englishName}</div>
                      <div className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                        {c.entityType}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 align-top">
                <tr>
                  <td className="py-4 pr-4 font-medium text-slate-700 dark:text-slate-300">
                    Work environment
                    <div className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                      Sites, scale &amp; workforce
                    </div>
                  </td>
                  {comparedCompanies.map((c) => {
                    const env = extractEnvironmentSignal(c);
                    return (
                      <td key={c.id} className="py-4 px-4 space-y-2">
                        <VerificationBadge status={env.status} size="xs" />
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                          {env.text}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {env.note}
                        </p>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="py-4 pr-4 font-medium text-slate-700 dark:text-slate-300">
                    Payment &amp; benefits
                    <div className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                      Verified salary disclosures
                    </div>
                  </td>
                  {comparedCompanies.map((c) => (
                    <td key={c.id} className="py-4 px-4 space-y-2">
                      <VerificationBadge status="unverified" size="xs" />
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        Not found
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Verified salary bands for {c.englishName} are not publicly documented in reviewed sources. Ask directly in interviews or subscribe to sourced Career Pro benchmarks when released.
                      </p>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-4 pr-4 font-medium text-slate-700 dark:text-slate-300">
                    Profit &amp; financial strength
                    <div className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                      Audited filings &amp; capital signals
                    </div>
                  </td>
                  {comparedCompanies.map((c) => {
                    const prof = extractProfitSignal(c);
                    const src = getFirstSourceForKeys(c, ['capital', 'ownership', 'joint_venture']);
                    return (
                      <td key={c.id} className="py-4 px-4 space-y-2">
                        <VerificationBadge status={prof.status} size="xs" />
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                          {prof.text}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {prof.note}
                        </p>
                        {src && isSafeHttpUrl(src.sourceUrl) && (
                          <a
                            href={src.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5132] dark:text-emerald-400 hover:underline"
                          >
                            <span>{src.sourceName}</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="py-4 pr-4 font-medium text-slate-700 dark:text-slate-300">
                    What to ask in an interview
                  </td>
                  {comparedCompanies.map((c) => (
                    <td key={c.id} className="py-4 px-4">
                      <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                        <li>EHS, chemical safety &amp; regulatory compliance certifications</li>
                        <li>Exact salary band, bonus structure, and benefits</li>
                        {(c.dataGaps ?? []).slice(0, 2).map((gap, i) => (
                          <li key={i}>{gap}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <strong>How Career Intelligence is commercialized:</strong> Role matching and public evidence stay <strong>Free</strong>. Paid <strong>Career Pro</strong> and <strong>Premium</strong> subscriptions add sourced compensation benchmarks, historical regulatory/EHS filing reviews, and change alerts—without ever charging employers to alter rankings or hide missing data.
        </div>
      </div>
    </section>
  );
}
