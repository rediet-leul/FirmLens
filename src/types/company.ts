export type ThemePreference = 'light' | 'dark' | 'default';

export type EthiopianEntityType =
  | 'State-Owned Enterprise'
  | 'Private Limited Company (PLC)'
  | 'Share Company (S.C.)'
  | 'Subsidiary of Foreign Group'
  | 'Higher Education Institution'
  | 'Public-Private Joint Venture'
  | 'Conglomerate / Group'
  | 'Regulatory / Exchange Entity';

export type OperatingPresenceScope = 'ethiopia_only' | 'ethiopia_headquartered_international' | 'foreign_parent_ethiopian_subsidiary';

export interface LeadershipEntry {
  name: string;
  role: string;
  category: 'founder' | 'executive' | 'director' | 'owner';
}

export interface ShareholderEntry {
  name: string;
  stake?: string;
  notes?: string;
}

export interface ParentCompanyRef {
  name: string;
  amharicName?: string;
  linkedId?: string; // Present only if parent is an Ethiopian company with a profile
  country: string;
  relationship: string;
}

export interface SubsidiaryEntry {
  id?: string; // Matches another CompanyProfile.id when profile exists in platform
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
  type: 'headquarters' | 'factory' | 'branch' | 'office' | 'campus' | 'hub';
  notes?: string;
}

export interface RecentActivity {
  title: string;
  date?: string;
  category: 'Expansion' | 'Partnership' | 'Product' | 'Investment' | 'Corporate' | 'Hiring' | 'Project';
  summary: string;
}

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
