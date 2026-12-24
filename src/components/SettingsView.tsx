import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { ThemePreference } from '../types/company';

const OPTIONS: Array<{
  id: ThemePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  {
    id: 'light',
    label: 'Light Mode',
    description: 'Uses a crisp light interface across search, results, profiles, and dialogs.',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Dark Mode',
    description: 'Uses a low-glare dark slate interface designed for extended reading and research.',
    icon: Moon,
  },
  {
    id: 'default',
    label: 'Default Mode',
    description: 'Automatically matches your device or browser appearance preference.',
    icon: Monitor,
  },
];

export function SettingsView() {
  const { preference, resolvedTheme, setPreference } = useTheme();

  return (
    <section className="max-w-3xl mx-auto space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          Customize how FirmLens appears on this device. Your preference is saved automatically.
        </p>
      </div>

      <div className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Appearance
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Currently displaying{' '}
            <span className="font-medium text-slate-900 dark:text-slate-100 capitalize">
              {resolvedTheme}
            </span>{' '}
            appearance
            {preference === 'default' ? ' based on your system preference.' : '.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Appearance preference">
          {OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = preference === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPreference(option.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] dark:focus-visible:ring-emerald-400 ${
                  selected
                    ? 'border-[#0F5132] dark:border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/25'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#16202C]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-[#0F5132] text-white dark:bg-emerald-600'
                      : 'bg-slate-100 dark:bg-[#16202C] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {option.label}
                    </span>
                    {selected && (
                      <Check
                        className="w-4 h-4 text-[#0F5132] dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-2">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Geographic scope
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          All searches, suggestions, and corporate profiles on FirmLens are scoped exclusively to companies registered or operating in Ethiopia. International parent groups are referenced solely inside the ownership context of their Ethiopian subsidiaries.
        </p>
      </div>
    </section>
  );
}
