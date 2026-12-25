# FirmLens SQL Server — Backup & Restore Procedure

**Database:** `FirmLens` (Microsoft SQL Server, local instance)  
**Golden rule:** Always run a verified backup **before** executing any migration script. Never run destructive `DROP`, `TRUNCATE`, or unapproved `DELETE` statements.

## 1. Take a Verified Backup (Non-Destructive)

Using SQL Server Management Studio (SSMS) or `sqlcmd`:

```powershell
# Adjust server name (-S) and backup directory as needed
sqlcmd -S localhost -E -d master -i db\scripts\01_backup_firmlens.sql
```

Notes:
- The script uses `WITH COPY_ONLY, INIT, CHECKSUM, STATS = 10` so it does **not** break any existing scheduled backup chain.
- Wait for `RESTORE VERIFYONLY` at the end to report that the backup set is valid.
- Confirm the `.bak` file size is non-zero before continuing.

## 2. Export Schema, Sanitized Data, and Read-Only Audit

Run these three read-only scripts and save their outputs outside of Git (or inspect carefully before sharing):

```powershell
# Schema-only export (tables, columns, PK/FK, indexes, constraints, row counts)
sqlcmd -S localhost -E -d FirmLens -i db\scripts\02_export_schema_only.sql -o firmlens_schema.txt -W -s "|"

# Sanitized data export (masks sensitive column names automatically)
sqlcmd -S localhost -E -d FirmLens -i db\scripts\03_export_sanitized_data.sql -o firmlens_data_sanitized.txt -W -s "|"

# Read-only data quality & integrity audit
sqlcmd -S localhost -E -d FirmLens -i db\scripts\04_audit_readonly.sql -o firmlens_audit.txt -W -s "|"
```

> **Security check before sharing any export file:**
> Never commit `.bak`, `firmlens_data_sanitized.txt`, passwords, connection strings, or personal emails/phone numbers to Git.

## 3. Safe Restore Procedure (Only If Rollback Is Needed)

1. Verify the backup file integrity first:
   ```sql
   RESTORE VERIFYONLY
   FROM DISK = N'C:\SQLBackups\FirmLens_PreMigration_YYYYMMDD_HHMMSS.bak'
   WITH CHECKSUM;
   ```
2. **Recommended safest rollback:** Restore to a **side-by-side** copy (`FirmLens_RestoreCheck`) first to inspect data without overwriting `FirmLens`:
   ```sql
   RESTORE FILELISTONLY
   FROM DISK = N'C:\SQLBackups\FirmLens_PreMigration_YYYYMMDD_HHMMSS.bak';

   -- Replace logical names & file paths with values from RESTORE FILELISTONLY above:
   RESTORE DATABASE [FirmLens_RestoreCheck]
   FROM DISK = N'C:\SQLBackups\FirmLens_PreMigration_YYYYMMDD_HHMMSS.bak'
   WITH MOVE N'FirmLens' TO N'C:\SQLData\FirmLens_RestoreCheck.mdf',
        MOVE N'FirmLens_log' TO N'C:\SQLData\FirmLens_RestoreCheck_log.ldf',
        RECOVERY, CHECKSUM, STATS = 10;
   ```
3. Only after verifying `FirmLens_RestoreCheck` and obtaining team approval, switch or restore over `FirmLens`:
   ```sql
   USE master;
   ALTER DATABASE [FirmLens] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
   RESTORE DATABASE [FirmLens]
   FROM DISK = N'C:\SQLBackups\FirmLens_PreMigration_YYYYMMDD_HHMMSS.bak'
   WITH REPLACE, RECOVERY, CHECKSUM, STATS = 10;
   ALTER DATABASE [FirmLens] SET MULTI_USER;
   ```

## 4. Verify Restored Database

```sql
USE [FirmLens];
DBCC CHECKDB ([FirmLens]) WITH NO_INFOMSGS, ALL_ERRORMSGS;
SELECT t.name AS table_name, SUM(p.rows) AS row_count
FROM sys.tables t
JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0, 1)
GROUP BY t.name
ORDER BY t.name;
```
