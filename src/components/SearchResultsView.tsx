import { ArrowRight, Globe2, SearchX } from 'lucide-react';
import type { CompanyProfile, DatasetTier, SearchResultItem } from '../types/company';
import { matchTierLabel } from '../utils/searchEngine';
import { CompanyLogo } from './CompanyLogo';
import { DatasetTierLabel, VerificationBadge } from './VerificationBadge';

interface SearchResultsViewProps {
  query: string;
  results: SearchResultItem[];
  sectors: string[];
  selectedSector: string;
  selectedTier: 'all' | DatasetTier;
  onSelectTier: (tier: 'all' | DatasetTier) => void;
  onSelectSector: (sector: string) => void;
  onSelectCompany: (company: CompanyProfile) => void;
  onTriggerDeepLookup: (query: string) => void;
  onClearSearch: () => void;
  isResearching: boolean;
  researchError: string | null;
  remoteNotFound: boolean;
  isForeignOnlyMatch: boolean;
}

const TIER_TABS: Array<{ id: 'all' | DatasetTier; label: string }> = [
  { id: 'curated_traditional', label: 'Curated Traditional (10)' },
  { id: 'legacy_directory', label: 'Legacy Archive (27 — Unverified)' },
  { id: 'live_research', label: 'Live Research' },
  { id: 'all', label: 'All Companies' },
];

export function SearchResultsView({
  query,
  results,
  sectors,
  selectedSector,
  selectedTier,
  onSelectTier,
  onSelectSector,
  onSelectCompany,
  onTriggerDeepLookup,
  onClearSearch,
  isResearching,
  researchError,
  remoteNotFound,
  isForeignOnlyMatch,
}: SearchResultsViewProps) {
  const hasActiveQuery = query.trim().length > 0;

  return (
    <section aria-label="Search results" className="space-y-6">
      {/* Header row + interactive sector filter bar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {hasActiveQuery
                ? `Results for “${query.trim()}”`
                : selectedSector === 'All'
                ? 'Ethiopian Company Directory'
                : selectedSector}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {results.length === 1
                ? '1 Ethiopian entity'
                : `${results.length} Ethiopian entities`}
              {hasActiveQuery && ' · Ranked by exact name, aliases, similarity, and sector'}
            </p>
          </div>
          {(hasActiveQuery || selectedSector !== 'All') && (
            <button
              type="button"
              onClick={onClearSearch}
              className="text-sm font-medium text-[#0F5132] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset view
            </button>
          )}
        </div>

        {/* Dataset tier tabs (prioritizing 10 curated traditional businesses) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {TIER_TABS.map((tier) => {
            const active = selectedTier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier(tier.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-[#111923] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>

        {/* Functional sector filter controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {['All', ...sectors].map((sector) => {
            const active = selectedSector === sector;
            return (
              <button
                key={sector}
                type="button"
                onClick={() => onSelectSector(sector)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0F5132] text-white dark:bg-emerald-600'
                    : 'bg-slate-100 dark:bg-[#16202C] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1F2D3D]'
                }`}
              >
                {sector}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading skeleton */}
      {isResearching && (
        <div
          aria-live="polite"
          className="space-y-3"
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Checking public Ethiopian registries and corporate announcements for “{query.trim()}”…
          </p>
          {[0, 1].map((i) => (
            <div
              key={i}
              className="p-5 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl animate-pulse flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 shrink-0" />
              <div className="flex-1 space-y-2.5">
                <div className="h-5 w-1/3 bg-slate-200 dark:bg-slate-700 rounded" />
                <div className="h-4 w-4/5 bg-slate-100 dark:bg-slate-800 rounded" />
                <div className="h-3 w-2/5 bg-slate-100 dark:bg-slate-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error banner */}
      {!isResearching && researchError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-sm text-amber-900 dark:text-amber-200">
          {researchError}
        </div>
      )}

      {/* Results list */}
      {!isResearching && results.length > 0 && (
        <div className="grid grid-cols-1 gap-3">
          {results.map(({ company, matchTier, matchedTerm }) => (
            <button
              key={company.id}
              type="button"
              onClick={() => onSelectCompany(company)}
              className="group w-full text-left p-5 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 rounded-xl transition-all flex items-start gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] dark:focus-visible:ring-emerald-400"
            >
              <CompanyLogo
                monogram={company.monogram}
                accentColor={company.accentColor}
                secondaryColor={company.secondaryColor}
                logoStyle={company.logoStyle}
                size="md"
                name={company.englishName}
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0F5132] dark:group-hover:text-emerald-400 transition-colors">
                    {company.englishName}
                  </h3>
                  {company.amharicName && (
                    <span className="text-sm font-ethiopic text-slate-500 dark:text-slate-400">
                      {company.amharicName}
                    </span>
                  )}
                  <VerificationBadge status={company.identityStatus ?? 'unverified'} size="xs" />
                  <DatasetTierLabel tier={company.datasetTier} />
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed line-clamp-2 max-w-3xl">
                  {company.shortDescription}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {company.mainSector}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{company.headquarters}</span>
                  {company.yearEstablished && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Est. {company.yearEstablished}</span>
                    </>
                  )}
                  {company.subsidiaries.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {company.subsidiaries.length}{' '}
                        {company.subsidiaries.length === 1 ? 'subsidiary' : 'subsidiaries'}
                      </span>
                    </>
                  )}
                  {hasActiveQuery && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0F5132] dark:text-emerald-400">
                        {matchTierLabel(matchTier)}
                        {matchTier === 'alternative_name' && matchedTerm ? ` (${matchedTerm})` : ''}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <ArrowRight
                className="w-5 h-5 text-slate-400 group-hover:text-[#0F5132] dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </button>
          ))}

          {/* Offer extended live lookup for any Ethiopian business not yet listed */}
          {hasActiveQuery && (
            <div className="mt-2 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="text-slate-600 dark:text-slate-400">
                Looking for another Ethiopian entity matching “{query.trim()}”?
              </span>
              <button
                type="button"
                onClick={() => onTriggerDeepLookup(query.trim())}
                className="inline-flex items-center gap-1.5 font-medium text-[#0F5132] dark:text-emerald-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                <Globe2 className="w-4 h-4" aria-hidden="true" />
                <span>Search public Ethiopian records</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Empty state — strictly honoring Ethiopia-only messaging */}
      {!isResearching && results.length === 0 && (
        <div className="py-16 px-6 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 dark:bg-[#16202C] flex items-center justify-center text-slate-500 dark:text-slate-400 mb-4">
            <SearchX className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isForeignOnlyMatch || remoteNotFound
              ? 'Company not found.'
              : 'No Ethiopian companies found.'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
            {isForeignOnlyMatch || remoteNotFound
              ? 'Only companies operating in Ethiopia or officially registered in Ethiopia are listed. Foreign businesses without a qualifying Ethiopian entity are excluded.'
              : 'Try searching by an Amharic name, abbreviation, industry, product, or run a live lookup across public Ethiopian company records.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!isForeignOnlyMatch && !remoteNotFound && hasActiveQuery && (
              <button
                type="button"
                onClick={() => onTriggerDeepLookup(query.trim())}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B3D25] dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer"
              >
                Check public Ethiopian records
              </button>
            )}
            <button
              type="button"
              onClick={onClearSearch}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#16202C] hover:bg-slate-200 dark:hover:bg-[#1F2D3D] rounded-lg transition-colors cursor-pointer"
            >
              Browse directory
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
