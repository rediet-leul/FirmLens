import { ArrowRight } from 'lucide-react';
import type { CompanyProfile } from '../types/company';
import { CompanyLogo } from './CompanyLogo';

interface SectorsViewProps {
  companies: CompanyProfile[];
  onSelectCompany: (company: CompanyProfile) => void;
  onFilterBySector: (sector: string) => void;
}

export function SectorsView({
  companies,
  onSelectCompany,
  onFilterBySector,
}: SectorsViewProps) {
  const bySector = new Map<string, CompanyProfile[]>();
  for (const company of companies) {
    const list = bySector.get(company.mainSector) ?? [];
    list.push(company);
    bySector.set(company.mainSector, list);
  }

  const sectorEntries = Array.from(bySector.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  return (
    <section className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Browse by sector
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          Explore Ethiopian institutions and enterprises organized across key economic sectors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sectorEntries.map(([sector, items]) => (
          <div
            key={sector}
            className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col"
          >
            <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {sector}
              </h2>
              <button
                type="button"
                onClick={() => onFilterBySector(sector)}
                className="text-xs font-medium text-[#0F5132] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
              >
                View all ({items.length})
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2 flex-1">
              {items.slice(0, 4).map((company) => (
                <button
                  key={company.id}
                  type="button"
                  onClick={() => onSelectCompany(company)}
                  className="group w-full text-left py-3 flex items-center gap-3 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <CompanyLogo
                    monogram={company.monogram}
                    accentColor={company.accentColor}
                    secondaryColor={company.secondaryColor}
                    logoStyle={company.logoStyle}
                    size="sm"
                    name={company.englishName}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-[#0F5132] dark:group-hover:text-emerald-400 truncate transition-colors">
                      {company.englishName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {company.headquarters.replace(', Ethiopia', '')}
                      {company.yearEstablished ? ` · Est. ${company.yearEstablished}` : ''}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F5132] dark:group-hover:text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
