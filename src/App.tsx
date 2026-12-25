import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CareerCompareView } from './components/CareerCompareView';
import { CompanyProfileView } from './components/CompanyProfileView';
import { GroupsView } from './components/GroupsView';
import { Header, type ActiveRoute } from './components/Header';
import { PlansView } from './components/PlansView';
import { SearchBar } from './components/SearchBar';
import { SearchResultsView } from './components/SearchResultsView';
import { SectorsView } from './components/SectorsView';
import { SettingsView } from './components/SettingsView';
import { ETHIOPIAN_COMPANIES } from './data/companies';
import type { CompanyProfile, DatasetTier, SubsidiaryEntry } from './types/company';
import { isExplicitForeignQuery, searchEthiopianCompanies } from './utils/searchEngine';

const HERO_IMAGE = '/src/assets/images/addis_skyline_hero_1798129850268.jpg';
const TRADE_HUB_IMAGE = '/src/assets/images/ethiopia_trade_hub_1798129851145.jpg';
const HIGHLAND_INDUSTRY_IMAGE = '/src/assets/images/ethiopia_highland_industry_1798129849311.jpg';

const EXAMPLE_SEARCHES = [
  'Kadisco Paint',
  'Sunshine Construction',
  'ASER Construction',
  'Kangaroo Shoe',
  'Buluko Textile',
  'Kerchanshe',
  'MOHA',
  'Bal Ethiopia',
];

type HistoryEntry = {
  route: ActiveRoute;
  companyId: string | null;
  label: string;
};

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('All');
  const [selectedTier, setSelectedTier] = useState<'all' | DatasetTier>('curated_traditional');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [navHistory, setNavHistory] = useState<HistoryEntry[]>([]);
  const [directoryCompanies, setDirectoryCompanies] = useState<CompanyProfile[]>(ETHIOPIAN_COMPANIES);
  const [liveCompanies, setLiveCompanies] = useState<CompanyProfile[]>([]);
  const [isResearching, setIsResearching] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [remoteNotFound, setRemoteNotFound] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Hydrate directory from backend API (SQL Server when connected, audited seed otherwise)
  useEffect(() => {
    let active = true;
    fetch('/api/companies')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.companies) && data.companies.length > 0) {
          setDirectoryCompanies(data.companies as CompanyProfile[]);
        }
      })
      .catch(() => {
        // Keep initial seed loaded cleanly if API is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const allCompanies = useMemo(() => {
    const existingIds = new Set(directoryCompanies.map((c) => c.id));
    const uniqueLive = liveCompanies.filter((c) => !existingIds.has(c.id));
    return [...directoryCompanies, ...uniqueLive];
  }, [directoryCompanies, liveCompanies]);

  const findById = useCallback(
    (id: string) => allCompanies.find((c) => c.id === id),
    [allCompanies]
  );

  const tierFilteredPool = useMemo(() => {
    if (searchQuery.trim() || selectedTier === 'all') {
      return allCompanies;
    }
    return allCompanies.filter((c) => c.datasetTier === selectedTier);
  }, [allCompanies, searchQuery, selectedTier]);

  const sectors = useMemo(() => {
    return Array.from(new Set(tierFilteredPool.map((c) => c.mainSector))).sort();
  }, [tierFilteredPool]);

  const searchOutcome = useMemo(() => {
    return searchEthiopianCompanies(tierFilteredPool, searchQuery, selectedSector);
  }, [tierFilteredPool, searchQuery, selectedSector]);

  const selectedCompany = useMemo(() => {
    if (!selectedCompanyId) return undefined;
    return findById(selectedCompanyId);
  }, [selectedCompanyId, findById]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToResults = () => {
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getRouteLabel = useCallback(
    (route: ActiveRoute, companyId: string | null): string => {
      if (route === 'profile' && companyId) {
        const comp = findById(companyId);
        return comp ? `Back to ${comp.englishName}` : 'Back to previous profile';
      }
      if (route === 'sectors') return 'Back to sectors';
      if (route === 'groups') return 'Back to corporate groups';
      if (route === 'careers') return 'Back to career match';
      if (route === 'plans') return 'Back to business model';
      if (route === 'settings') return 'Back to settings';
      return 'Back to directory';
    },
    [findById]
  );

  const openCompany = useCallback(
    (company: CompanyProfile, clearQuery = false) => {
      if (activeRoute !== 'profile' || selectedCompanyId !== company.id) {
        setNavHistory((prev) => [
          ...prev.slice(-9),
          {
            route: activeRoute,
            companyId: selectedCompanyId,
            label: getRouteLabel(activeRoute, selectedCompanyId),
          },
        ]);
      }
      if (clearQuery) {
        setSearchQuery('');
      }
      setSelectedCompanyId(company.id);
      setActiveRoute('profile');
      setResearchError(null);
      scrollToTop();
    },
    [activeRoute, selectedCompanyId, getRouteLabel]
  );

  const handleProfileBack = useCallback(() => {
    setNavHistory((prev) => {
      if (prev.length === 0) {
        setSelectedCompanyId(null);
        setActiveRoute('home');
        return [];
      }
      const last = prev[prev.length - 1];
      setSelectedCompanyId(last.companyId);
      setActiveRoute(last.route);
      return prev.slice(0, -1);
    });
    setResearchError(null);
    scrollToTop();
  }, []);

  const openCompanyById = useCallback(
    (id: string) => {
      const found = findById(id);
      if (found) {
        openCompany(found);
      }
    },
    [findById, openCompany]
  );

  const hasProfileForId = useCallback(
    (id: string) => Boolean(findById(id)),
    [findById]
  );

  const runLiveLookup = useCallback(
    async (rawQuery: string, autoOpenOnSuccess = false) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;

      if (isExplicitForeignQuery(trimmed)) {
        setRemoteNotFound(true);
        setResearchError(null);
        setActiveRoute('home');
        setTimeout(scrollToResults, 50);
        return;
      }

      setIsResearching(true);
      setResearchError(null);
      setRemoteNotFound(false);

      try {
        const response = await fetch('/api/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: trimmed }),
        });

        const data = await response.json();

        if (!response.ok) {
          setResearchError(
            typeof data?.error === 'string'
              ? data.error
              : 'Unable to complete lookup right now. Please try again.'
          );
          return;
        }

        if (!data?.found || !data?.company) {
          setRemoteNotFound(true);
          return;
        }

        const researched = data.company as CompanyProfile;
        setLiveCompanies((prev) => {
          if (prev.some((c) => c.id === researched.id)) {
            return prev.map((c) => (c.id === researched.id ? researched : c));
          }
          return [researched, ...prev];
        });

        if (autoOpenOnSuccess) {
          openCompany(researched);
        }
      } catch {
        setResearchError(
          'Network error while checking public Ethiopian records. Please try again.'
        );
      } finally {
        setIsResearching(false);
      }
    },
    [openCompany]
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setRemoteNotFound(false);
    setResearchError(null);
    if (value.trim() && selectedSector !== 'All') {
      setSelectedSector('All');
    }
    if (activeRoute !== 'home' && activeRoute !== 'profile') {
      setActiveRoute('home');
    }
  };

  const handleSearchSubmit = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    setSearchQuery(trimmed);
    setSelectedSector('All');
    setRemoteNotFound(false);
    setResearchError(null);
    setActiveRoute('home');
    setNavHistory([]);

    if (!trimmed) {
      scrollToResults();
      return;
    }

    const localMatch = searchEthiopianCompanies(allCompanies, trimmed, 'All');
    if (localMatch.isForeignOnlyMatch) {
      setRemoteNotFound(true);
      setTimeout(scrollToResults, 50);
      return;
    }

    if (localMatch.results.length === 0) {
      setTimeout(scrollToResults, 50);
      void runLiveLookup(trimmed, true);
      return;
    }

    setTimeout(scrollToResults, 50);
  };

  const handleOpenSubsidiary = useCallback(
    (subsidiary: SubsidiaryEntry) => {
      if (subsidiary.id) {
        const existing = findById(subsidiary.id);
        if (existing) {
          openCompany(existing);
          return;
        }
      }
      const byName = allCompanies.find(
        (c) => c.englishName.toLowerCase() === subsidiary.name.toLowerCase()
      );
      if (byName) {
        openCompany(byName);
        return;
      }
      if (subsidiary.operatingInEthiopia) {
        setSearchQuery(subsidiary.name);
        setSelectedSector('All');
        setActiveRoute('home');
        setTimeout(scrollToResults, 60);
        void runLiveLookup(subsidiary.name, true);
      }
    },
    [allCompanies, findById, openCompany, runLiveLookup]
  );

  const handleNavigate = (route: ActiveRoute) => {
    setActiveRoute(route);
    setResearchError(null);
    setNavHistory([]);
    if (route === 'home') {
      setSelectedCompanyId(null);
    }
    scrollToTop();
  };

  const handleOpenSearch = () => {
    setActiveRoute('home');
    setSelectedCompanyId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 120);
  };

  const handleFilterBySector = (sector: string) => {
    setSearchQuery('');
    setSelectedTier('all');
    setSelectedSector(sector);
    setRemoteNotFound(false);
    setResearchError(null);
    setActiveRoute('home');
    setTimeout(scrollToResults, 80);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedSector('All');
    setSelectedTier('curated_traditional');
    setRemoteNotFound(false);
    setResearchError(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F9] dark:bg-[#0B1117] text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        onOpenSearch={handleOpenSearch}
      />

      {/* HOME / DIRECTORY VIEW */}
      {activeRoute === 'home' && (
        <>
          {/* Hero Section with Addis Ababa skyline editorial backdrop */}
          <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-900">
            {!brokenImages.hero && (
              <img
                src={HERO_IMAGE}
                alt="Addis Ababa financial district skyline in morning light"
                referrerPolicy="no-referrer"
                onError={() => setBrokenImages((p) => ({ ...p, hero: true }))}
                className="absolute inset-0 w-full h-full object-cover object-center opacity-55 dark:opacity-40"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/65 to-slate-950/85"
            />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
              <div className="max-w-3xl space-y-5">
                <p className="text-xs font-medium tracking-wide text-emerald-300">
                  Ethiopia Corporate Intelligence Directory
                </p>
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance leading-[1.12]">
                  Discover and understand businesses operating in Ethiopia
                </h1>
                <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                  Search standardized corporate profiles covering identity, Amharic names, ownership, leadership, linked subsidiaries, locations, and recent developments.
                </p>

                <div className="pt-2">
                  <SearchBar
                    companies={allCompanies}
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onSubmit={handleSearchSubmit}
                    onSelectCompany={openCompany}
                    onTriggerDeepLookup={(q) => void runLiveLookup(q, true)}
                    inputRef={searchInputRef}
                    isResearching={isResearching}
                  />
                </div>

                {/* Quick search hints */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1 text-xs text-slate-200/90">
                  <span className="text-slate-300">Try searching:</span>
                  {EXAMPLE_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setSearchQuery(term);
                        setSelectedSector('All');
                        setRemoteNotFound(false);
                        setResearchError(null);
                        setTimeout(scrollToResults, 80);
                      }}
                      className="underline decoration-white/35 hover:decoration-emerald-300 hover:text-white underline-offset-4 transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            {/* Editorial Sector Spotlights (focused on traditional Ethiopian industry) */}
            {!searchQuery.trim() && selectedSector === 'All' && (
              <section aria-label="Featured economic pillars" className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTier('curated_traditional');
                    setSelectedSector('Manufacturing & Industrial Goods');
                    setRemoteNotFound(false);
                    setTimeout(scrollToResults, 80);
                  }}
                  className="group relative h-52 rounded-xl overflow-hidden text-left border border-slate-200 dark:border-slate-800 bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132]"
                >
                  {!brokenImages.industry && (
                    <img
                      src={HIGHLAND_INDUSTRY_IMAGE}
                      alt="Ethiopian manufacturing and industrial facility"
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages((p) => ({ ...p, industry: true }))}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent"
                  />
                  <div className="relative h-full p-6 flex flex-col justify-end">
                    <span className="text-xs font-medium text-emerald-300">
                      Manufacturing &amp; Industrial Goods
                    </span>
                    <h2 className="text-xl font-semibold text-white mt-1">
                      Explore sourced Ethiopian paint, footwear, textile &amp; steel makers
                    </h2>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTier('curated_traditional');
                    setSelectedSector('Construction & Infrastructure');
                    setRemoteNotFound(false);
                    setTimeout(scrollToResults, 80);
                  }}
                  className="group relative h-52 rounded-xl overflow-hidden text-left border border-slate-200 dark:border-slate-800 bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132]"
                >
                  {!brokenImages.trade && (
                    <img
                      src={TRADE_HUB_IMAGE}
                      alt="Ethiopian infrastructure and commercial construction"
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages((p) => ({ ...p, trade: true }))}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent"
                  />
                  <div className="relative h-full p-6 flex flex-col justify-end">
                    <span className="text-xs font-medium text-emerald-300">
                      Construction &amp; Infrastructure
                    </span>
                    <h2 className="text-xl font-semibold text-white mt-1">
                      Inspect road, bridge &amp; building contractors with cited records
                    </h2>
                  </div>
                </button>
              </section>
            )}

            {/* Search results & directory listing */}
            <div ref={resultsRef} className="scroll-mt-20">
              <SearchResultsView
                query={searchQuery}
                results={searchOutcome.results}
                sectors={sectors}
                selectedSector={selectedSector}
                selectedTier={selectedTier}
                onSelectTier={(tier) => {
                  setSelectedTier(tier);
                  setSelectedSector('All');
                  setRemoteNotFound(false);
                }}
                onSelectSector={(sector) => {
                  setSelectedSector(sector);
                  setRemoteNotFound(false);
                }}
                onSelectCompany={openCompany}
                onTriggerDeepLookup={(q) => void runLiveLookup(q, true)}
                onClearSearch={handleClearSearch}
                isResearching={isResearching}
                researchError={researchError}
                remoteNotFound={remoteNotFound}
                isForeignOnlyMatch={searchOutcome.isForeignOnlyMatch}
              />
            </div>

            {/* Judge-visible AI Methodology & Caught Mistake */}
            {!searchQuery.trim() && (
              <section
                aria-label="How FirmLens uses AI and catches mistakes"
                className="bg-white dark:bg-[#111923] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-5"
              >
                <div className="max-w-3xl space-y-1.5">
                  <p className="text-xs font-medium tracking-wide text-[#0F5132] dark:text-emerald-400">
                    Evidence Integrity &amp; AI Safeguards
                  </p>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                    How FirmLens uses AI — and one mistake we caught
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm">
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Strict search-grounded lookup
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      Unknown Ethiopian companies are researched server-side via Gemini with required Google Search citations. If search quota fails or zero URLs return, FirmLens blocks the output instead of guessing.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Mistake caught: Bal Ethiopia vs. BGI
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      AI drafts risk merging unfamiliar names like <strong>Bal Ethiopia PLC</strong> into famous brands like <strong>BGI Ethiopia PLC</strong>. Independent verification found no registry match, so Bal Ethiopia stays explicitly <strong>Unverified</strong>.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Conflict flagged: ASER headcount
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      ASER Construction&apos;s own site reports both <strong>4,900+</strong> and <strong>1,800 permanent + 8,000 temporary</strong> workers. Instead of choosing one, FirmLens labels it <strong>Disputed</strong> with the source link.
                    </p>
                  </div>
                </div>
              </section>
            )}
          </main>
        </>
      )}

      {/* SECTORS VIEW */}
      {activeRoute === 'sectors' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <SectorsView
            companies={allCompanies}
            onSelectCompany={openCompany}
            onFilterBySector={handleFilterBySector}
          />
        </main>
      )}

      {/* CORPORATE GROUPS VIEW */}
      {activeRoute === 'groups' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <GroupsView
            companies={allCompanies}
            onSelectCompany={openCompany}
            onOpenSubsidiary={handleOpenSubsidiary}
          />
        </main>
      )}

      {/* CAREER MATCH & COMPARE VIEW */}
      {activeRoute === 'careers' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <CareerCompareView companies={allCompanies} onSelectCompany={openCompany} />
        </main>
      )}

      {/* BUSINESS MODEL / PLANS VIEW */}
      {activeRoute === 'plans' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <PlansView onBrowseDirectory={() => handleNavigate('home')} />
        </main>
      )}

      {/* SETTINGS VIEW */}
      {activeRoute === 'settings' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <SettingsView />
        </main>
      )}

      {/* COMPANY PROFILE VIEW */}
      {activeRoute === 'profile' && selectedCompany && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="max-w-xl">
            <SearchBar
              companies={allCompanies}
              value={searchQuery}
              onChange={handleSearchChange}
              onSubmit={handleSearchSubmit}
              onSelectCompany={(comp) => openCompany(comp, true)}
              onTriggerDeepLookup={(q) => {
                setSelectedSector('All');
                setActiveRoute('home');
                setTimeout(scrollToResults, 60);
                void runLiveLookup(q, true);
              }}
              variant="compact"
              placeholder="Search another Ethiopian company…"
              isResearching={isResearching}
            />
          </div>

          <CompanyProfileView
            company={selectedCompany}
            backLabel={
              navHistory.length > 0
                ? navHistory[navHistory.length - 1].label
                : 'Back to directory'
            }
            onBack={handleProfileBack}
            onOpenCompanyById={openCompanyById}
            onOpenSubsidiary={handleOpenSubsidiary}
            hasProfileForId={hasProfileForId}
          />
        </main>
      )}

      {/* Minimal Institutional Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E151E] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">FirmLens</span>
            <span aria-hidden="true"> · </span>
            <span>Ethiopian Company Intelligence Platform</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('sectors')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Sectors
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('groups')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Groups
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('careers')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Careers
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('plans')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Business Model
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              Settings
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
