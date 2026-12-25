# FirmLens Migration & Seed Runbook

**Never run migrations before running `db/scripts/01_backup_firmlens.sql`.**

## Execution Order

1. **Back up & audit your local `FirmLens` database:**
   - Run `db/scripts/01_backup_firmlens.sql`
   - Run `db/scripts/02_export_schema_only.sql`
   - Run `db/scripts/03_export_sanitized_data.sql`
   - Run `db/scripts/04_audit_readonly.sql`
2. **Apply additive, idempotent schema migrations:**
   ```powershell
   sqlcmd -S localhost -E -d FirmLens -i db\migrations\001_initial_schema.sql
   sqlcmd -S localhost -E -d FirmLens -i db\migrations\002_indexes_and_views.sql
   ```
   - Both migrations use `IF OBJECT_ID(...) IS NULL` and `IF NOT EXISTS(...)`.
   - Zero tables are dropped; zero existing rows are modified or deleted.
3. **Seed the curated 10 traditional Ethiopian businesses + legacy 27-company directory (insert-only / skip existing):**
   ```bash
   # Ensure DB_SERVER, DB_PORT, DB_NAME=FirmLens, DB_USER, DB_PASSWORD are set in .env (never commit .env!)
   npx tsx server/seed.ts
   ```
   - `server/seed.ts` **skips any `company_id` that already exists** so it never overwrites existing manual edits or records in your local database.
   - Pass `--dry-run` (`npx tsx server/seed.ts --dry-run`) to preview what would be inserted without touching SQL Server.
4. **Re-run the read-only audit to verify:**
   ```powershell
   sqlcmd -S localhost -E -d FirmLens -i db\scripts\04_audit_readonly.sql
   ```

## Notes Requiring Local Schema Confirmation

- If your local `FirmLens` database already contains a `Companies` or `companies` table with different columns, pause before step 2 and share the sanitized output of `02_export_schema_only.sql` so we can write a non-destructive adapter migration rather than creating parallel tables.
