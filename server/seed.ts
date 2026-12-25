import dotenv from 'dotenv';
import { CURATED_TRADITIONAL_COMPANIES, LEGACY_DIRECTORY_COMPANIES } from '../src/data/companies.ts';
import { closeSqlPool, getSqlPool } from './db.ts';
import { insertCompanyIfMissing } from './repository.ts';

dotenv.config();

async function run() {
  const dryRun = process.argv.includes('--dry-run');
  const allCompanies = [
    ...CURATED_TRADITIONAL_COMPANIES,
    ...LEGACY_DIRECTORY_COMPANIES,
  ];

  console.log(`FirmLens insert-only seed (${dryRun ? 'DRY RUN' : 'LIVE'})`);
  console.log(`- Curated traditional Ethiopian businesses: ${CURATED_TRADITIONAL_COMPANIES.length}`);
  console.log(`- Legacy directory records (tagged unverified): ${LEGACY_DIRECTORY_COMPANIES.length}`);
  console.log(`- Total records prepared: ${allCompanies.length}`);

  if (dryRun) {
    for (const c of allCompanies) {
      console.log(`  [${c.datasetTier}] ${c.id} — ${c.englishName} (claims: ${c.claims?.length ?? 0}, status: ${c.identityStatus})`);
    }
    return;
  }

  const pool = await getSqlPool();
  if (!pool) {
    console.error('Cannot connect to SQL Server. Check DB_SERVER, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD in .env.');
    process.exitCode = 1;
    return;
  }

  let inserted = 0;
  let skipped = 0;

  try {
    for (const company of allCompanies) {
      const result = await insertCompanyIfMissing(pool, company);
      if (result === 'inserted') {
        inserted++;
        console.log(`  INSERTED  ${company.id}`);
      } else {
        skipped++;
        console.log(`  SKIPPED   ${company.id} (already exists — preserved untouched)`);
      }
    }
    console.log(`Seed complete. Inserted: ${inserted}, Skipped (preserved): ${skipped}.`);
  } finally {
    await closeSqlPool();
  }
}

run().catch((err) => {
  console.error('Seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
