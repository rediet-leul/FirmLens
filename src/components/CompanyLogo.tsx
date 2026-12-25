import type { CSSProperties } from 'react';

interface CompanyLogoProps {
  monogram: string;
  accentColor: string;
  secondaryColor?: string;
  logoStyle?: 'solid' | 'split' | 'outline' | 'geometric';
  size?: 'sm' | 'md' | 'lg';
  name: string;
}

const DEFAULT_ACCENT = '#0F5132';

function normalizeHexColor(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  const shortMatch = /^#([0-9a-fA-F]{3})$/.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  const mix = (a: number, b: number) =>
    Math.round(a * (1 - w) + b * w)
      .toString(16)
      .padStart(2, '0');
  return `#${mix(r1, r2)}${mix(g1, g2)}${mix(b1, b2)}`.toUpperCase();
}

function ensureAccessibleTextColor(baseHex: string, bgHex: string, targetHex: string, minRatio = 4.5): string {
  let candidate = baseHex;
  for (let step = 0; step < 10; step++) {
    if (contrastRatio(candidate, bgHex) >= minRatio) {
      return candidate;
    }
    candidate = mixHex(baseHex, targetHex, (step + 1) * 0.1);
  }
  return targetHex;
}

function pickForegroundForBg(hexA: string, hexB?: string): string {
  const whiteScore = hexB
    ? Math.min(contrastRatio('#FFFFFF', hexA), contrastRatio('#FFFFFF', hexB))
    : contrastRatio('#FFFFFF', hexA);
  const darkScore = hexB
    ? Math.min(contrastRatio('#0F172A', hexA), contrastRatio('#0F172A', hexB))
    : contrastRatio('#0F172A', hexA);
  return whiteScore >= darkScore ? '#FFFFFF' : '#0F172A';
}

function formatMonogram(monogram: string, name: string): string {
  const cleaned = (monogram ?? '').trim();
  if (cleaned) {
    return Array.from(cleaned).slice(0, 2).join('').toUpperCase();
  }
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const first = Array.from(words[0])[0] ?? '';
    const second = Array.from(words[1])[0] ?? '';
    return `${first}${second}`.toUpperCase();
  }
  if (words.length === 1) {
    return Array.from(words[0]).slice(0, 2).join('').toUpperCase();
  }
  return 'CO';
}

export function CompanyLogo({
  monogram,
  accentColor,
  secondaryColor,
  logoStyle = 'solid',
  size = 'md',
  name,
}: CompanyLogoProps) {
  const dims =
    size === 'lg'
      ? 'w-16 h-16 text-xl rounded-xl'
      : size === 'sm'
      ? 'w-9 h-9 text-xs rounded-lg'
      : 'w-12 h-12 text-sm rounded-lg';

  const primary = normalizeHexColor(accentColor, DEFAULT_ACCENT);
  const secondary = normalizeHexColor(secondaryColor, primary);
  const displayMonogram = formatMonogram(monogram, name);
  const ariaLabel = name?.trim() ? `${name.trim()} emblem` : 'Company emblem';

  if (logoStyle === 'outline') {
    const lightInk = ensureAccessibleTextColor(primary, '#FFFFFF', '#0F172A');
    const darkInk = ensureAccessibleTextColor(primary, '#16202C', '#F1F5F9');
    const outlineStyle = {
      '--logo-ink-light': lightInk,
      '--logo-ink-dark': darkInk,
    } as CSSProperties;

    return (
     - <div
        role="img"
        aria-label={ariaLabel}
        className={`${dims} shrink-0 flex items-center justify-center font-semibold tracking-tight select-none bg-white dark:bg-[#16202C] border border-slate-200 dark:border-slate-700 text-[color:var(--logo-ink-light)] dark:text-[color:var(--logo-ink-dark)]`}
        style={outlineStyle}
      >
        <span aria-hidden="true">{displayMonogram}</span>
      </div>
    );
  }

  if (logoStyle === 'split') {
    const fg = pickForegroundForBg(primary, secondary);
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        className={`${dims} shrink-0 flex items-center justify-center font-semibold tracking-tight select-none relative overflow-hidden`}
        style={{
          color: fg,
          background: `linear-gradient(135deg, ${primary} 0%, ${primary} 57.6%, ${secondary} 58.4%, ${secondary} 100%)`,
        }}
      >
        <span aria-hidden="true" className="relative z-10">
          {displayMonogram}
        </span>
      </div>
    );
  }

  if (logoStyle === 'geometric') {
    const fg = pickForegroundForBg(primary);
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        className={`${dims} shrink-0 flex items-center justify-center font-semibold tracking-tight select-none relative overflow-hidden`}
        style={{ backgroundColor: primary, color: fg }}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 40 40"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-20"
        >
          <path d="M0 40 L40 0 L40 40 Z" fill={secondary} />
          <circle cx="8" cy="8" r="10" fill="#ffffff" />
        </svg>
        <span aria-hidden="true" className="relative z-10">
          {displayMonogram}
        </span>
      </div>
    );
  }

  const fg = pickForegroundForBg(primary);
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={`${dims} shrink-0 flex items-center justify-center font-semibold tracking-tight select-none`}
      style={{ backgroundColor: primary, color: fg }}
    >
      <span aria-hidden="true">{displayMonogram}</span>
    </div>
  );
}
