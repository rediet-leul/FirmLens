import { ArrowUpRight } from 'lucide-react';
import type { CompanyProfile, SubsidiaryEntry } from '../types/company';
import { CompanyLogo } from './CompanyLogo';

interface GroupsViewProps {
  companies: CompanyProfile[];
  onSelectCompany: (company: CompanyProfile) => void;
  onOpenSubsidiary: (subsidiary: SubsidiaryEntry) => void;
}

export function GroupsView({
  companies,
  onSelectCompany,
  onOpenSubsidiary,
}: GroupsViewProps) {
  const parentGroups = companies
    .filter((c) => c.subsidiaries.length > 0)
    .sort((a, b) => b.subsidiaries.length - a.subsidiaries.length);

  return (
    <section className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Corporate groups & subsidiaries
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          Explore holding companies, conglomerates, and linked Ethiopian subsidiaries across the economy.
        </p>
      </div>

      <div className="space-y-6">
        {parentGroups.map((group) => (
          <div
            key={group.id}
            className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-4">
                <CompanyLogo
                  monogram={group.monogram}
                  accentColor={group.accentColor}
                  secondaryColor={group.secondaryColor}
                  logoStyle={group.logoStyle}
                  size="md"
                  name={group.englishName}
                />
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectCompany(group)}
                    className="text-lg font-semibold text-slate-900 dark:text-slate-100 hover:text-[#0F5132] dark:hover:text-emerald-400 transition-colors cursor-pointer text-left"
                  >
                    {group.englishName}
                  </button>
                  {group.amharicName && (
                    <div className="text-sm font-ethiopic text-slate-500 dark:text-slate-400 mt-0.5">
                      {group.amharicName}
                    </div>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {group.entityType} · {group.subsidiaries.length}{' '}
                    {group.subsidiaries.length === 1 ? 'subsidiary' : 'subsidiaries'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectCompany(group)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F5132] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open group profile</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.subsidiaries.map((sub, idx) => (
                <button
                  key={sub.id || `${sub.name}-${idx}`}
                  type="button"
                  onClick={() => onOpenSubsidiary(sub)}
                  className="group text-left p-4 rounded-lg bg-slate-50 dark:bg-[#16202C] hover:bg-slate-100 dark:hover:bg-[#1C2836] border border-slate-200/80 dark:border-slate-800 transition-colors flex items-start gap-3 cursor-pointer"
                >
                  <CompanyLogo
                    monogram={sub.monogram}
                    accentColor={sub.accentColor}
                    size="sm"
                    name={sub.name}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#0F5132] dark:group-hover:text-emerald-400 truncate transition-colors">
                      {sub.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {sub.sector}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {sub.relationship}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
