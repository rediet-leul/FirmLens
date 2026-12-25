import type { CompanyProfile } from '../types/company';
import { COMPANIES_PART_1 } from './companiesPart1';
import { COMPANIES_PART_2 } from './companiesPart2';
import { CURATED_TRADITIONAL_COMPANIES } from './curatedTraditional';
import { getLegacyClaimsForCompany } from './internalEvidence';

export const LEGACY_DIRECTORY_COMPANIES: CompanyProfile[] = [
  ...COMPANIES_PART_1,
  ...COMPANIES_PART_2,
].map((company) => {
  const claims = getLegacyClaimsForCompany(company.id);
  const distinctSources = new Set(
    claims.map((c) => c.sourceUrl).filter((u): u is string => Boolean(u))
  ).size;
  return {
    ...company,
    datasetTier: 'legacy_directory' as const,
    identityStatus: 'unverified' as const,
    claims,
    dataGaps: ['Claim-level source verification pending on legacy directory record'],
    evidenceSummary: {
      totalClaims: claims.length,
      verifiedClaims: claims.filter((c) => c.verificationStatus === 'verified').length,
      unverifiedClaims: claims.filter((c) => c.verificationStatus === 'unverified').length,
      disputedClaims: claims.filter((c) => c.verificationStatus === 'disputed').length,
      outdatedClaims: claims.filter((c) => c.verificationStatus === 'outdated').length,
      distinctSources,
    },
  };
});

export { CURATED_TRADITIONAL_COMPANIES };

// Curated 10 traditional Ethiopian businesses prioritized first, legacy 27 retained separately
export const ETHIOPIAN_COMPANIES: CompanyProfile[] = [
  ...CURATED_TRADITIONAL_COMPANIES,
  ...LEGACY_DIRECTORY_COMPANIES,
];

export const ALL_SECTORS: string[] = Array.from(
  new Set(ETHIOPIAN_COMPANIES.map((c) => c.mainSector))
).sort();

export function findCompanyById(
  id: string,
  extraCompanies: CompanyProfile[] = []
): CompanyProfile | undefined {
  return (
    extraCompanies.find((c) => c.id === id) ||
    ETHIOPIAN_COMPANIES.find((c) => c.id === id)
  );
}
