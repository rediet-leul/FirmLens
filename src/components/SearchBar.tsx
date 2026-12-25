import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import type { CompanyProfile } from '../types/company';
import { getSearchSuggestions, isExplicitForeignQuery, matchTierLabel } from '../utils/searchEngine';
import { CompanyLogo } from './CompanyLogo';

interface SearchBarProps {
  companies: CompanyProfile[];
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  onSelectCompany: (company: CompanyProfile) => void;
  onTriggerDeepLookup: (query: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  placeholder?: string;
  variant?: 'hero' | 'compact';
  isResearching?: boolean;
}

export function SearchBar({
  companies,
  value,
  onChange,
  onSubmit,
  onSelectCompany,
  onTriggerDeepLookup,
  inputRef,
  placeholder = 'Search by English or Amharic name, acronym, sector, or product…',
  variant = 'hero',
  isResearching = false,
}: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    if (!value.trim()) return [];
    return getSearchSuggestions(companies, value, 6);
  }, [companies, value]);

  const foreignQuery = useMemo(() => isExplicitForeignQuery(value), [value]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
  }, [value]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    if (activeIndex >= 0 && activeIndex < suggestions.length) {
      onSelectCompany(suggestions[activeIndex].company);
      return;
    }
    onSubmit(value.trim());
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    }
  };

  const isHero = variant === 'hero';
  const showDropdown = isOpen && value.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleFormSubmit} role="search" aria-label="Ethiopian company search">
        <div
          className={`flex items-center w-full bg-white dark:bg-[#111923] border border-slate-300 dark:border-slate-700 focus-within:border-[#0F5132] dark:focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-[#0F5132]/15 dark:focus-within:ring-emerald-400/20 transition-all ${
            isHero ? 'rounded-xl h-14 pl-4 pr-2 shadow-sm' : 'rounded-lg h-11 pl-3 pr-1.5'
          }`}
        >
          <Search
            className={`${isHero ? 'w-5 h-5 mr-3' : 'w-4 h-4 mr-2.5'} text-slate-400 dark:text-slate-500 shrink-0`}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Search Ethiopian companies"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-activedescendant={
              showDropdown && activeIndex >= 0 && suggestions[activeIndex]
                ? `search-suggestion-${suggestions[activeIndex].company.id}`
                : undefined
            }
            className={`w-full bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none ${
              isHero ? 'text-base' : 'text-sm'
            }`}
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setIsOpen(false);
                inputRef?.current?.focus();
              }}
              aria-label="Clear search"
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={isResearching}
            className={`ml-1 shrink-0 font-medium text-white bg-[#0F5132] hover:bg-[#0B3D25] dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer ${
              isHero ? 'px-5 h-10 rounded-lg text-sm' : 'px-3.5 h-8 rounded-md text-xs'
            }`}
          >
            {isResearching ? 'Searching…' : 'Search'}
          </button>
        </div>
      </form>

      {showDropdown && (
        <div
          role="listbox"
          aria-label="Ethiopian company suggestions"
          className="absolute left-0 right-0 mt-2 z-50 bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden"
        >
          {suggestions.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {suggestions.map((item, idx) => {
                const { company, matchTier, matchedTerm } = item;
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={company.id}
                    id={`search-suggestion-${company.id}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      setIsOpen(false);
                      onSelectCompany(company);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-center gap-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-50 dark:bg-[#192432]'
                        : 'hover:bg-slate-50 dark:hover:bg-[#192432]'
                    }`}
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
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {company.englishName}
                        </span>
                        {company.amharicName && (
                          <span className="text-xs font-ethiopic text-slate-500 dark:text-slate-400 truncate">
                            {company.amharicName}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 truncate">
                        <span>{company.mainSector}</span>
                        <span aria-hidden="true">·</span>
                        <span>{company.headquarters.replace(', Ethiopia', '')}</span>
                        {matchTier !== 'exact_name' && matchedTerm && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#0F5132] dark:text-emerald-400">
                              {matchTierLabel(matchTier)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}

              <button
                type="button"
                disabled={isResearching}
                onClick={() => {
                  setIsOpen(false);
                  onTriggerDeepLookup(value.trim());
                }}
                className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#0F5132] dark:text-emerald-400 bg-slate-50/70 dark:bg-[#0E1620] hover:bg-slate-100 dark:hover:bg-[#192432] disabled:opacity-50 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Look up “{value.trim()}” across public Ethiopian records</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ) : foreignQuery ? (
            <div className="px-4 py-4">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Company not found.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                This platform exclusively lists companies operating in or officially registered in Ethiopia.
              </p>
            </div>
          ) : (
            <div className="px-4 py-4 space-y-2.5">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No Ethiopian companies found in the core directory for “{value.trim()}”.
              </p>
              <button
                type="button"
                disabled={isResearching}
                onClick={() => {
                  setIsOpen(false);
                  onTriggerDeepLookup(value.trim());
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5132] dark:text-emerald-400 hover:underline disabled:opacity-50 cursor-pointer"
              >
                <span>Search public Ethiopian records for “{value.trim()}”</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
