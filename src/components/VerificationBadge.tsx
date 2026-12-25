import { AlertTriangle, CheckCircle2, Clock, HelpCircle } from 'lucide-react';
import type { DatasetTier, VerificationStatus } from '../types/company';

const STATUS_CONFIG: Record<
  VerificationStatus,
  { label: string; className: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    label: 'Verified',
    className:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/70',
    Icon: CheckCircle2,
  },
  unverified: {
    label: 'Unverified',
    className:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
    Icon: HelpCircle,
  },
  disputed: {
    label: 'Disputed',
    className:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/70',
    Icon: AlertTriangle,
  },
  outdated: {
    label: 'Outdated',
    className:
      'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/70',
    Icon: Clock,
  },
};

export function VerificationBadge({
  status = 'unverified',
  size = 'sm',
}: {
  status?: VerificationStatus;
  size?: 'xs' | 'sm';
}) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.unverified;
  const Icon = cfg.Icon;
  const sizing =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[11px] gap-1'
      : 'px-2 py-0.5 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-medium border rounded-md whitespace-nowrap ${sizing} ${cfg.className}`}
    >
      <Icon className={size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function DatasetTierLabel({ tier }: { tier?: DatasetTier }) {
  if (tier === 'curated_traditional') {
    return (
      <span className="text-xs font-medium text-[#0F5132] dark:text-emerald-400 whitespace-nowrap">
        Curated Traditional
      </span>
    );
  }
  if (tier === 'live_research') {
    return (
      <span className="text-xs font-medium text-sky-700 dark:text-sky-400 whitespace-nowrap">
        Live AI Research (Unverified)
      </span>
    );
  }
  return (
    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
      Legacy Dataset
    </span>
  );
}

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
