import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  MapPin,
  Network,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type { CompanyProfile, SubsidiaryEntry } from '../types/company';
import { CompanyLogo } from './CompanyLogo';
import { DatasetTierLabel, isSafeHttpUrl, VerificationBadge } from './VerificationBadge';

interface CompanyProfileViewProps {
  company: CompanyProfile;
  backLabel?: string;
  onBack: () => void;
  onOpenCompanyById: (id: string) => void;
  onOpenSubsidiary: (subsidiary: SubsidiaryEntry) => void;
  hasProfileForId: (id: string) => boolean;
}

const SECTION_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'evidence', label: 'Evidence & sources' },
  { id: 'company-info', label: 'Company information' },
  { id: 'products', label: 'Products & services' },
  { id: 'ownership', label: 'Ownership & leadership' },
  { id: 'subsidiaries', label: 'Subsidiaries' },
  { id: 'operations', label: 'Operations & locations' },
  { id: 'activities', label: 'Recent activities' },
];

export function CompanyProfileView({
  company,
  backLabel = 'Back to directory',
  onBack,
  onOpenCompanyById,
  onOpenSubsidiary,
  hasProfileForId,
}: CompanyProfileViewProps) {
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [showAllLocations, setShowAllLocations] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('overview');

  const previousNames = company.previousNames ?? [];
  const alternativeNames = company.alternativeNames ?? [];
  const abbreviations = company.abbreviations ?? [];
  const mainBusinessActivities = company.mainBusinessActivities ?? [];
  const productsAndServices = company.productsAndServices ?? [];
  const founders = company.founders ?? [];
  const owners = company.owners ?? [];
  const shareholders = company.shareholders ?? [];
  const executives = company.executives ?? [];
  const directors = company.directors ?? [];
  const subsidiaries = company.subsidiaries ?? [];
  const locations = company.locations ?? [];
  const recentActivities = company.recentActivities ?? [];
  const ethiopiaOps = company.countriesOfOperation?.ethiopia ?? [];
  const intlOps = company.countriesOfOperation?.international ?? [];
  const claims = company.claims ?? [];
  const dataGaps = company.dataGaps ?? [];

  const visibleActivities = showAllActivities
    ? recentActivities
    : recentActivities.slice(0, 4);

  const hasOwnershipData =
    Boolean(company.ownershipSummary) ||
    founders.length > 0 ||
    owners.length > 0 ||
    shareholders.length > 0 ||
    Boolean(company.parentCompany) ||
    executives.length > 0 ||
    directors.length > 0;

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article className="space-y-8">
      {/* Breadcrumb back link */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#0F5132] dark:hover:text-emerald-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* A. COMPANY IDENTITY HEADER */}
      <header className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start gap-6">
          <CompanyLogo
            monogram={company.monogram}
            accentColor={company.accentColor}
            secondaryColor={company.secondaryColor}
            logoStyle={company.logoStyle}
            size="lg"
            name={company.englishName}
          />

          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="text-[#0F5132] dark:text-emerald-400">{company.entityType}</span>
              <span aria-hidden="true">·</span>
              <span>{company.mainSector}</span>
              <span aria-hidden="true">·</span>
              <DatasetTierLabel tier={company.datasetTier} />
              <VerificationBadge status={company.identityStatus ?? 'unverified'} size="xs" />
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance leading-tight">
              {company.englishName}
            </h1>

            {company.amharicName && (
              <p className="text-lg sm:text-xl font-ethiopic font-medium text-slate-600 dark:text-slate-300">
                {company.amharicName}
              </p>
            )}

            <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl pt-1">
              {company.shortDescription}
            </p>
          </div>
        </div>

        {/* Prominent caution notice for unconfirmed identity or live AI draft */}
        {company.entityType === 'Unconfirmed Entity' && (
          <div className="mt-6 p-4 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/70 text-sm text-rose-900 dark:text-rose-200 leading-relaxed">
            <strong>Identity unconfirmed:</strong> FirmLens found no verified corporate registry entry matching this exact name. Do not conflate it with similarly named companies (such as BGI Ethiopia PLC) without official registration documentation.
          </div>
        )}

        {company.datasetTier === 'legacy_directory' && (
          <div className="mt-6 p-4 rounded-lg bg-slate-50 dark:bg-[#16202C] border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>Legacy directory record:</strong> Retained from the earlier 27-company repository dataset. Individual claims have not yet been audited claim-by-claim against dated primary sources and are marked <strong>Unverified</strong>.
          </div>
        )}

        {company.datasetTier === 'live_research' && (
          <div className="mt-6 p-4 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 text-xs text-sky-900 dark:text-sky-200 leading-relaxed">
            <strong>Live web-grounded research:</strong> Generated with Google Search citations below. All claims remain marked <strong>Unverified</strong> until reviewed by a human analyst.
          </div>
        )}

        {/* Key Identity Summary Strip */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Headquarters</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {company.headquarters || 'Not found'}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Year established</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
              {company.yearEstablished ? company.yearEstablished : 'Not found'}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Industry classification</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {company.industryClassification || company.mainSector || 'Not found'}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Documented employees</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
              {company.employeeCount || 'Not found'}
            </div>
          </div>
        </div>
      </header>

      {/* Section anchor tabs */}
      <nav
        aria-label="Profile sections"
        className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 -mx-1 px-1"
      >
        {SECTION_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => scrollToSection(tab.id)}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-[#0F5132] dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0F5132] dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-[#16202C]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* MAIN CONTENT GRID */}
      <div className="space-y-8">
        {/* 1. OVERVIEW */}
        <section
          id="overview"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
        >
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Overview
          </h2>
          <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">
            {company.businessDescription || company.shortDescription}
          </p>

          {mainBusinessActivities.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Main business activities
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-700 dark:text-slate-300">
                {mainBusinessActivities.map((activity, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span
                      aria-hidden="true"
                      className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0F5132] dark:bg-emerald-400 shrink-0"
                    />
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 1B. CLAIM-LEVEL EVIDENCE & SOURCES */}
        <section
          id="evidence"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Evidence &amp; sources
              </h2>
            </div>
            {company.evidenceSummary && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                <span>{company.evidenceSummary.verifiedClaims} verified</span>
                <span aria-hidden="true">·</span>
                <span>{company.evidenceSummary.unverifiedClaims} unverified</span>
                <span aria-hidden="true">·</span>
                <span>{company.evidenceSummary.disputedClaims} disputed</span>
                <span aria-hidden="true">·</span>
                <span>{company.evidenceSummary.outdatedClaims} outdated</span>
              </div>
            )}
          </div>

          {claims.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {claims.map((claim, idx) => (
                <div key={`${claim.fieldKey}-${idx}`} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {claim.fieldKey.replace(/_/g, ' ')}
                      </div>
                      <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                        {claim.claimText}
                      </p>
                    </div>
                    <VerificationBadge status={claim.verificationStatus} size="xs" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                    <span>
                      <strong>Source:</strong>{' '}
                      {isSafeHttpUrl(claim.sourceUrl) ? (
                        <a
                          href={claim.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0F5132] dark:text-emerald-400 hover:underline font-medium"
                        >
                          <span>{claim.sourceName}</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span>{claim.sourceName} (No URL available)</span>
                      )}
                    </span>
                    <span>
                      <strong>Published:</strong> {claim.publicationDate || 'Not found'}
                    </span>
                    <span>
                      <strong>Accessed:</strong> {claim.accessDate}
                    </span>
                  </div>

                  {claim.evidenceNotes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      <strong>Notes:</strong> {claim.evidenceNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Not found — no claim-level source evidence is attached to this profile yet.
            </p>
          )}

          {dataGaps.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Information not found (open gaps)
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {dataGaps.map((gap, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" aria-hidden="true" />
                    <span>{gap}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 2. COMPANY INFORMATION */}
        <section
          id="company-info"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 mb-5">
            <Building2 className="w-5 h-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Company information
            </h2>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm text-slate-500 dark:text-slate-400">English company name</dt>
              <dd className="sm:col-span-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                {company.englishName}
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Amharic company name</dt>
              <dd className="sm:col-span-2 text-sm font-ethiopic font-medium text-slate-900 dark:text-slate-100">
                {company.amharicName || 'Not found'}
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Previous names</dt>
              <dd className="sm:col-span-2 text-sm text-slate-700 dark:text-slate-300">
                {previousNames.length > 0
                  ? previousNames.join(' · ')
                  : 'Not found'}
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Alternative names & aliases</dt>
              <dd className="sm:col-span-2 text-sm text-slate-700 dark:text-slate-300">
                {[...alternativeNames, ...abbreviations].length > 0
                  ? Array.from(new Set([...alternativeNames, ...abbreviations])).join(' · ')
                  : 'Not found'}
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Entity classification</dt>
              <dd className="sm:col-span-2 text-sm text-slate-700 dark:text-slate-300">
                {company.entityType}
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Year established</dt>
              <dd className="sm:col-span-2 text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                {company.yearEstablished || 'Not found'}
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-sm text-slate-500 dark:text-slate-400">Official registration</dt>
              <dd className="sm:col-span-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {company.registrationInfo || 'Not found'}
              </dd>
            </div>
          </dl>
        </section>

        {/* 3. PRODUCTS AND SERVICES */}
        <section
          id="products"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
        >
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-5">
            Products and services
          </h2>

          {productsAndServices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              {productsAndServices.map((item, idx) => (
                <div
                  key={idx}
                  className="py-3 border-b border-slate-100 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 leading-relaxed"
                >
                  <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {item}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Detailed product and service listings are not publicly documented.
            </p>
          )}
        </section>

        {/* 4. OWNERSHIP AND LEADERSHIP */}
        <section
          id="ownership"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Ownership and leadership
            </h2>
          </div>

          {!hasOwnershipData ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ownership and executive leadership details are not publicly documented for this entity.
            </p>
          ) : (
            <div className="space-y-6">
              {company.ownershipSummary && (
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                  {company.ownershipSummary}
                </p>
              )}

              {/* Parent company link */}
              {company.parentCompany && (
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#16202C] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Parent company · {company.parentCompany.country}
                    </div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {company.parentCompany.name}
                      </span>
                      {company.parentCompany.amharicName && (
                        <span className="text-xs font-ethiopic text-slate-500 dark:text-slate-400">
                          {company.parentCompany.amharicName}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {company.parentCompany.relationship}
                    </div>
                  </div>
                  {company.parentCompany.linkedId && hasProfileForId(company.parentCompany.linkedId) && (
                    <button
                      type="button"
                      onClick={() => onOpenCompanyById(company.parentCompany!.linkedId!)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F5132] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>View parent profile</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              {/* Founders & Owners */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                    Founders
                  </h3>
                  {founders.length > 0 ? (
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {founders.map((f, idx) => (
                        <li key={idx}>{f}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">Not found</p>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                    Documented owners
                  </h3>
                  {owners.length > 0 ? (
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {owners.map((o, idx) => (
                        <li key={idx}>{o}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">Not found</p>
                  )}
                </div>
              </div>

              {/* Shareholders table */}
              {shareholders.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Documented shareholders
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                          <th className="py-2 pr-4 font-medium">Shareholder</th>
                          <th className="py-2 px-4 font-medium text-right">Stake</th>
                          <th className="py-2 pl-4 font-medium text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {shareholders.map((sh, idx) => (
                          <tr key={idx}>
                            <td className="py-2.5 pr-4 text-slate-800 dark:text-slate-200">
                              {sh.name}
                              {sh.notes && (
                                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                  {sh.notes}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                              {sh.stake || 'Not found'}
                            </td>
                            <td className="py-2.5 pl-4 text-right whitespace-nowrap">
                              <VerificationBadge status={sh.verificationStatus ?? 'unverified'} size="xs" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Executives & Directors */}
              {(executives.length > 0 || directors.length > 0) && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                      Executives
                    </h3>
                    {executives.length > 0 ? (
                      <ul className="space-y-3">
                        {executives.map((exec, idx) => (
                          <li key={idx} className="text-sm flex items-start justify-between gap-2">
                            <div>
                              <div className="font-medium text-slate-900 dark:text-slate-100">
                                {exec.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {exec.role}
                              </div>
                            </div>
                            <VerificationBadge status={exec.verificationStatus ?? 'unverified'} size="xs" />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Not found
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                      Board of directors
                    </h3>
                    {directors.length > 0 ? (
                      <ul className="space-y-3">
                        {directors.map((dir, idx) => (
                          <li key={idx} className="text-sm flex items-start justify-between gap-2">
                            <div>
                              <div className="font-medium text-slate-900 dark:text-slate-100">
                                {dir.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {dir.role}
                              </div>
                            </div>
                            <VerificationBadge status={dir.verificationStatus ?? 'unverified'} size="xs" />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Not found
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 5. SUBSIDIARIES */}
        <section
          id="subsidiaries"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2">
              <Network className="w-5 h-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Subsidiaries & controlled entities
              </h2>
            </div>
            {subsidiaries.length > 0 && (
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {subsidiaries.length} linked
              </span>
            )}
          </div>

          {subsidiaries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subsidiaries.map((sub, idx) => {
                const clickable = sub.operatingInEthiopia;
                return (
                  <button
                    key={sub.id || `${sub.name}-${idx}`}
                    type="button"
                    disabled={!clickable}
                    onClick={() => clickable && onOpenSubsidiary(sub)}
                    className={`group text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 transition-all flex items-start gap-3.5 ${
                      clickable
                        ? 'hover:border-[#0F5132]/50 dark:hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-[#16202C] cursor-pointer'
                        : 'opacity-80 cursor-default'
                    }`}
                  >
                    <CompanyLogo
                      monogram={sub.monogram}
                      accentColor={sub.accentColor}
                      size="sm"
                      name={sub.name}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0F5132] dark:group-hover:text-emerald-400 transition-colors truncate">
                          {sub.name}
                        </span>
                        {clickable && (
                          <ArrowUpRight
                            className="w-4 h-4 text-slate-400 group-hover:text-[#0F5132] dark:group-hover:text-emerald-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      {sub.amharicName && (
                        <div className="text-xs font-ethiopic text-slate-500 dark:text-slate-400 mt-0.5">
                          {sub.amharicName}
                        </div>
                      )}
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed line-clamp-2">
                        {sub.description}
                      </p>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        <span>{sub.sector}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{sub.relationship}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No independently registered subsidiaries are documented for this entity.
            </p>
          )}
        </section>

        {/* 6. OPERATIONS AND LOCATIONS */}
        <section
          id="operations"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Operations and locations
              </h2>
            </div>
            {locations.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllLocations((p) => !p)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                <span>{showAllLocations ? 'Hide sites' : 'Show sites'}</span>
                {showAllLocations ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          {/* Ethiopia vs International coverage distinction */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Ethiopian operations
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {ethiopiaOps.map((loc, idx) => (
                  <li key={idx}>{loc}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                International operations
              </h3>
              {intlOps.length > 0 ? (
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {intlOps.map((loc, idx) => (
                    <li key={idx}>{loc}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Operations are concentrated exclusively within Ethiopia.
                </p>
              )}
            </div>
          </div>

          {/* Documented site directory */}
          {showAllLocations && locations.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Documented headquarters, branches, and facilities
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {locations.map((site, idx) => (
                  <div
                    key={idx}
                    className="py-3 flex flex-wrap items-baseline justify-between gap-2 text-sm"
                  >
                    <div>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {site.name}
                      </span>
                      {site.notes && (
                        <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">
                          {site.notes}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      <span>{site.type}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {site.city}, {site.country}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 7. RECENT COMPANY ACTIVITIES */}
        <section
          id="activities"
          className="scroll-mt-24 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
        >
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-5">
            Recent activities
          </h2>

          {recentActivities.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleActivities.map((act, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {act.title}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                      <span>{act.category}</span>
                      {act.date && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{act.date}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {act.summary}
                  </p>
                </div>
              ))}
              {recentActivities.length > 4 && (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAllActivities((prev) => !prev)}
                    className="text-sm font-medium text-[#0F5132] dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {showAllActivities
                      ? 'Show fewer activities'
                      : `Show all ${recentActivities.length} activities`}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No recent corporate developments are currently documented.
            </p>
          )}
        </section>
      </div>
    </article>
  );
}
