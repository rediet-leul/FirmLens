import type { InternalEvidenceRecord } from '../types/company';

/**
 * INTERNAL DATA MANAGEMENT & QUALITY CONTROL RECORD STORE.
 * Per platform policy, these evidence metadata fields (sourceUrl, publisher,
 * publicationDate, dateAccessed, factSupported, verificationStatus) MUST NOT
 * be rendered in the public-facing user interface.
 */
export const INTERNAL_EVIDENCE_VAULT: Record<string, InternalEvidenceRecord[]> = {
  'bits-college': [
    {
      sourceUrl: 'https://bitscollege.edu.et/',
      publisher: 'BITS College Addis Ababa',
      publicationDate: '2024',
      dateAccessed: '2026-12-24',
      factSupported: 'Programs offered, campus location in Addis Ababa, Ethiopian institutional identity distinct from international namesakes',
      verificationStatus: 'primary_registry',
    },
  ],
  'ethiopian-investment-holdings': [
    {
      sourceUrl: 'https://eih.et/',
      publisher: 'Ethiopian Investment Holdings',
      publicationDate: '2024',
      dateAccessed: '2026-12-24',
      factSupported: 'Founding regulation 487/2021, portfolio enterprises, mandate, leadership',
      verificationStatus: 'primary_registry',
    },
  ],
  'ethiopian-airlines-group': [
    {
      sourceUrl: 'https://corporate.ethiopianairlines.com/',
      publisher: 'Ethiopian Airlines Group',
      publicationDate: '2025',
      dateAccessed: '2026-12-24',
      factSupported: 'Corporate structure, subsidiaries, hub network, leadership, fleet expansion',
      verificationStatus: 'primary_registry',
    },
  ],
  'ethio-telecom': [
    {
      sourceUrl: 'https://www.ethiotelecom.et/',
      publisher: 'Ethio Telecom',
      publicationDate: '2024',
      dateAccessed: '2026-12-24',
      factSupported: 'History, telebirr, 5G rollout, 2024 share offering',
      verificationStatus: 'primary_registry',
    },
  ],
  'safaricom-ethiopia': [
    {
      sourceUrl: 'https://www.safaricom.et/',
      publisher: 'Safaricom Telecommunications Ethiopia PLC',
      publicationDate: '2024',
      dateAccessed: '2026-12-24',
      factSupported: 'ECA license, M-Pesa authorization, parent consortium context',
      verificationStatus: 'primary_registry',
    },
  ],
  'commercial-bank-of-ethiopia': [
    {
      sourceUrl: 'https://combanketh.et/',
      publisher: 'Commercial Bank of Ethiopia',
      publicationDate: '2024',
      dateAccessed: '2026-12-24',
      factSupported: 'History, headquarters, CBE Birr, branch network, leadership',
      verificationStatus: 'primary_registry',
    },
  ],
  'ethiopian-securities-exchange': [
    {
      sourceUrl: 'https://esx.et/',
      publisher: 'Ethiopian Securities Exchange',
      publicationDate: '2025',
      dateAccessed: '2026-12-24',
      factSupported: 'Shareholding structure, official launch, ECMA licensing',
      verificationStatus: 'primary_registry',
    },
  ],
  'chapa': [
    {
      sourceUrl: 'https://chapa.co/',
      publisher: 'Chapa Financial Technologies S.C.',
      publicationDate: '2024',
      dateAccessed: '2026-12-24',
      factSupported: 'NBE payment gateway license, founders, services',
      verificationStatus: 'corroborated',
    },
  ],
};
