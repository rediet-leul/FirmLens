import type { CompanyProfile } from '../types/company';
import { COMPANIES_PART_1 } from './companiesPart1';
import { COMPANIES_PART_2 } from './companiesPart2';

export const ETHIOPIAN_COMPANIES: CompanyProfile[] = [
  ...COMPANIES_PART_1,
  ...COMPANIES_PART_2,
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
