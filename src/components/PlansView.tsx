import { Building2, Check, Search, ShieldCheck } from 'lucide-react';

interface PlansViewProps {
  onBrowseDirectory: () => void;
}

const TIERS = [
  {
    name: 'Free',
    audience: 'Public discovery',
    summary:
      'General company information for discovering Ethiopian businesses, understanding their industries, and reading publicly available profile details.',
    icon: Search,
    features: [
      'Company directory search by English name, Amharic name, and aliases',
      'Sector and corporate group browsing',
      'Public company overview, location, and product details',
      'Transparent visibility into Unverified, Disputed, and Outdated labels',
    ],
  },
  {
    name: 'Premium',
    audience: 'Banks, suppliers & investors',
    summary:
      'Deeper, evidence-backed company intelligence for organizations evaluating counterparties before entering commercial relationships.',
    icon: ShieldCheck,
    features: [
      'Detailed ownership and shareholder research',
      'Management and board leadership tracking',
      'Parent, subsidiary, and joint-venture relationship mapping',
      'Claim-level source documentation and verification reviews',
      'Historical records and regularly updated profile reports',
      'Job-seeker role matching & comparison (environment, pay, profit signals)',
    ],
  },
  {
    name: 'Enterprise',
    audience: 'Large institutions',
    summary:
      'Custom research workflows and system integrations tailored to risk, credit, procurement, and compliance teams.',
    icon: Building2,
    features: [
      'Dedicated enterprise research services',
      'Bulk company intelligence delivery',
      'API integrations for internal KYC and risk platforms',
      'Customized due-diligence reports on priority counterparties',
    ],
  },
];

export function PlansView({ onBrowseDirectory }: PlansViewProps) {
  return (
    <section className="max-w-6xl mx-auto space-y-10">
      <div className="max-w-3xl space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium tracking-wide text-[#0F5132] dark:text-emerald-400">
          Business Model &amp; Commercialization
        </p>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Freemium intelligence built on independent evidence
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          FirmLens generates revenue from subscriptions, paid research reports, and enterprise services—never from companies seeking to edit their profiles or influence verification outcomes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TIERS.map((tier) => {
          const Icon = tier.icon;
          const highlighted = tier.name === 'Premium';
          return (
            <div
              key={tier.name}
              className={`rounded-xl p-6 sm:p-7 flex flex-col justify-between border transition-colors ${
                highlighted
                  ? 'bg-white dark:bg-[#111923] border-[#0F5132] dark:border-emerald-500/70'
                  : 'bg-white dark:bg-[#111923] border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      highlighted
                        ? 'bg-[#0F5132] text-white dark:bg-emerald-600'
                        : 'bg-slate-100 dark:bg-[#16202C] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {tier.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{tier.audience}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tier.summary}
                </p>

                <ul className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {tier.features.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-snug"
                    >
                      <Check
                        className="w-4 h-4 text-[#0F5132] dark:text-emerald-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Editorial independence &amp; trust guarantee
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Our revenue comes from subscriptions, paid research reports, and enterprise services. We do not charge companies to influence their profiles or alter verification outcomes. Trust and evidence remain central to the platform.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseDirectory}
          className="px-4 py-2.5 text-sm font-medium text-white bg-[#0F5132] hover:bg-[#0B3D25] dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Explore directory
        </button>
      </div>
    </section>
  );
}
