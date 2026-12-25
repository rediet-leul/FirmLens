export type ThemePreference = 'light' | 'dark' | 'default';

export type VerificationStatus = 'verified' | 'unverified' | 'disputed' | 'outdated';

export type DatasetTier = 'curated_traditional' | 'legacy_directory' | 'live_research';

export type EthiopianEntityType =
  | 'State-Owned Enterprise'
  | 'Private Limited Company (PLC)'
  | 'Share Company (S.C.)'
  | 'Subsidiary of Foreign Group'
  | 'Higher Education Institution'
  | 'Public-Private Joint Venture'
  | 'Conglomerate / Group'
  | 'Regulatory / Exchange Entity'
  | 'Unconfirmed Entity';

export type OperatingPresenceScope =
  | 'ethiopia_only'
  | 'ethiopia_headquartered_international'
  | 'foreign_parent_ethiopian_subsidiary';

export interface LeadershipEntry {
  name: string;
  role: string;
  category: 'founder' | 'executive' | 'director' | 'owner';
  verificationStatus?: VerificationStatus;
  asOfDate?: string;
}

export interface ShareholderEntry {
  name: string;
  stake?: string;
  notes?: string;
  verificationStatus?: VerificationStatus;
}

export interface ParentCompanyRef {
  name: string;
  amharicName?: string;
  linkedId?: string;
  country: string;
  relationship: string;
}

export interface SubsidiaryEntry {
  id?: string;
  name: string;
  amharicName?: string;
  sector: string;
  description: string;
  relationship: string;
  monogram: string;
  accentColor: string;
  operatingInEthiopia: boolean;
}

export interface OperationLocation {
  name: string;
  city: string;
  country: string;
  type: 'headquarters' | 'factory' | 'branch' | 'office' | 'campus' | 'hub' | 'farm' | 'station';
  notes?: string;
}

export interface RecentActivity {
  title: string;
  date?: string;
  category:
    | 'Expansion'
    | 'Partnership'
    | 'Product'
    | 'Investment'
    | 'Corporate'
    | 'Hiring'
    | 'Project'
    | 'Ownership';
  summary: string;
  verificationStatus?: VerificationStatus;
}

export interface ClaimEvidence {
  fieldKey: string;
  claimText: string;
  sourceName: string;
  sourceUrl: string | null;
  sourceType?:
    | 'official_site'
    | 'registry'
    | 'regulator'
    | 'news'
    | 'multilateral'
    | 'directory'
    | 'ai_search'
    | 'web';
  publicationDate: string | null;
  accessDate: string;
  verificationStatus: VerificationStatus;
  evidenceNotes?: string;
}

/** @deprecated Kept for legacy mapping compatibility; use ClaimEvidence instead. */
export interface InternalEvidenceRecord {
  sourceUrl: string;
  publisher: string;
  publicationDate: string;
  dateAccessed: string;
  factSupported: string;
  verificationStatus: 'verified' | 'corroborated' | 'primary_registry';
}

export interface CompanyProfile {
  id: string;
  englishName: string;
  amharicName?: string;
  previousNames: string[];
  alternativeNames: string[];
  abbreviations: string[];
  yearEstablished?: number;
  registrationInfo?: string;
  entityType: EthiopianEntityType;
  presenceScope: OperatingPresenceScope;
  monogram: string;
  accentColor: string;
  secondaryColor: string;
  logoStyle: 'solid' | 'split' | 'outline' | 'geometric';
  shortDescription: string;
  businessDescription: string;
  mainSector: string;
  industryClassification: string;
  productsAndServices: string[];
  mainBusinessActivities: string[];
  headquarters: string;
  operatingRegion: string;
  countriesOfOperation: {
    ethiopia: string[];
    international: string[];
  };
  locations: OperationLocation[];
  employeeCount?: string;
  ownershipSummary?: string;
  founders: string[];
  owners: string[];
  shareholders: ShareholderEntry[];
  parentCompany?: ParentCompanyRef;
  executives: LeadershipEntry[];
  directors: LeadershipEntry[];
  subsidiaries: SubsidiaryEntry[];
  recentActivities: RecentActivity[];
  keywords: string[];
  isEthiopianEntity: true;
  originTag?: 'directory' | 'live_research';
  datasetTier?: DatasetTier;
  identityStatus?: VerificationStatus;
  claims?: ClaimEvidence[];
  dataGaps?: string[];
  evidenceSummary?: {
    totalClaims: number;
    verifiedClaims: number;
    unverifiedClaims: number;
    disputedClaims: number;
    outdatedClaims: number;
    distinctSources: number;
  };
}

export interface DataSourceStatus {
  mode: 'sql_server' | 'fallback_seed';
  connected: boolean;
  message: string;
  counts: {
    curatedTraditional: number;
    legacyDirectory: number;
    liveResearch: number;
    total: number;
  };
}

export type MatchTier =
  | 'exact_name'
  | 'alternative_name'
  | 'similar_name'
  | 'description_industry';

export interface SearchResultItem {
  company: CompanyProfile;
  matchTier: MatchTier;
  score: number;
  matchedTerm?: string;
}
