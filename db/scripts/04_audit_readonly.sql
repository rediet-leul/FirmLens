-- ============================================================================
-- FirmLens SQL Server — Read-Only Database Quality & Integrity Audit Script
-- Safe to run repeatedly. Makes ZERO modifications.
-- Works on both legacy FirmLens schemas (dynamic discovery) and the new
-- normalized FirmLens schema (evidence/sources/status checks).
-- ============================================================================
USE [FirmLens];
GO

SET NOCOUNT ON;

PRINT '=== 1. TABLES MISSING PRIMARY KEY ===';
SELECT s.name AS schema_name, t.name AS table_name
FROM sys.tables t
INNER JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE t.is_ms_shipped = 0
  AND NOT EXISTS (
      SELECT 1 FROM sys.indexes i
      WHERE i.object_id = t.object_id AND i.is_primary_key = 1
  )
ORDER BY s.name, t.name;

PRINT '=== 2. UNTRUSTED OR DISABLED FOREIGN KEYS ===';
SELECT
    fk.name AS foreign_key_name,
    OBJECT_SCHEMA_NAME(fk.parent_object_id) + '.' + OBJECT_NAME(fk.parent_object_id) AS table_name,
    fk.is_disabled,
    fk.is_not_trusted
FROM sys.foreign_keys fk
WHERE fk.is_disabled = 1 OR fk.is_not_trusted = 1
ORDER BY table_name, fk.name;

PRINT '=== 3. ORPHAN FOREIGN KEY CHECK (READ-ONLY) ===';
DECLARE @OrphanSql NVARCHAR(MAX) = N'';
DECLARE @ParentObj NVARCHAR(300), @ParentCol SYSNAME, @RefObj NVARCHAR(300), @RefCol SYSNAME, @FkName SYSNAME;

DECLARE fk_cur CURSOR LOCAL FAST_FORWARD FOR
    SELECT
        fk.name,
        QUOTENAME(ps.name) + N'.' + QUOTENAME(pt.name),
        pc.name,
        QUOTENAME(rs.name) + N'.' + QUOTENAME(rt.name),
        rc.name
    FROM sys.foreign_keys fk
    INNER JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id = fk.object_id
    INNER JOIN sys.tables pt ON pt.object_id = fkc.parent_object_id
    INNER JOIN sys.schemas ps ON ps.schema_id = pt.schema_id
    INNER JOIN sys.columns pc ON pc.object_id = fkc.parent_object_id AND pc.column_id = fkc.parent_column_id
    INNER JOIN sys.tables rt ON rt.object_id = fkc.referenced_object_id
    INNER JOIN sys.schemas rs ON rs.schema_id = rt.schema_id
    INNER JOIN sys.columns rc ON rc.object_id = fkc.referenced_object_id AND rc.column_id = fkc.referenced_column_id;

CREATE TABLE #OrphanResults (
    fk_name NVARCHAR(256),
    parent_table NVARCHAR(300),
    parent_column NVARCHAR(128),
    referenced_table NVARCHAR(300),
    orphan_count INT
);

OPEN fk_cur;
FETCH NEXT FROM fk_cur INTO @FkName, @ParentObj, @ParentCol, @RefObj, @RefCol;

WHILE @@FETCH_STATUS = 0
BEGIN
    SET @OrphanSql = N'INSERT INTO #OrphanResults SELECT @FkName, @ParentObj, @ParentCol, @RefObj, COUNT(*) '
                   + N'FROM ' + @ParentObj + N' p '
                   + N'WHERE p.' + QUOTENAME(@ParentCol) + N' IS NOT NULL '
                   + N'AND NOT EXISTS (SELECT 1 FROM ' + @RefObj + N' r WHERE r.' + QUOTENAME(@RefCol) + N' = p.' + QUOTENAME(@ParentCol) + N');';
    EXEC sp_executesql @OrphanSql,
        N'@FkName NVARCHAR(256), @ParentObj NVARCHAR(300), @ParentCol SYSNAME, @RefObj NVARCHAR(300)',
        @FkName, @ParentObj, @ParentCol, @RefObj;
    FETCH NEXT FROM fk_cur INTO @FkName, @ParentObj, @ParentCol, @RefObj, @RefCol;
END

CLOSE fk_cur;
DEALLOCATE fk_cur;

SELECT * FROM #OrphanResults ORDER BY orphan_count DESC, fk_name;
DROP TABLE #OrphanResults;

PRINT '=== 4. POTENTIAL DUPLICATE COMPANY NAMES (IF companies / Companies TABLE EXISTS) ===';
IF OBJECT_ID(N'dbo.companies', N'U') IS NOT NULL
BEGIN
    SELECT
        LOWER(LTRIM(RTRIM(english_name))) AS normalized_name,
        COUNT(*) AS duplicate_count
    FROM dbo.companies
    GROUP BY LOWER(LTRIM(RTRIM(english_name)))
    HAVING COUNT(*) > 1;

    PRINT '=== 5. COMPANIES WITH MISSING CORE FIELDS ===';
    SELECT
        id,
        english_name,
        CASE WHEN amharic_name IS NULL OR LTRIM(RTRIM(amharic_name)) = '' THEN 'MISSING' ELSE 'OK' END AS amharic_status,
        CASE WHEN year_established IS NULL THEN 'MISSING' ELSE 'OK' END AS year_status,
        CASE WHEN registration_info IS NULL OR LTRIM(RTRIM(registration_info)) = '' THEN 'MISSING' ELSE 'OK' END AS reg_status,
        CASE WHEN headquarters IS NULL OR LTRIM(RTRIM(headquarters)) = '' THEN 'MISSING' ELSE 'OK' END AS hq_status,
        CASE WHEN ownership_summary IS NULL OR LTRIM(RTRIM(ownership_summary)) = '' THEN 'MISSING' ELSE 'OK' END AS ownership_status
    FROM dbo.companies
    ORDER BY english_name;
END
ELSE
BEGIN
    PRINT 'Note: dbo.companies not yet created. Check table list in 02_export_schema_only.sql and adapt table name.';
END

PRINT '=== 6. EVIDENCE & SOURCE INTEGRITY (IF claim_evidence / sources TABLES EXIST) ===';
IF OBJECT_ID(N'dbo.claim_evidence', N'U') IS NOT NULL AND OBJECT_ID(N'dbo.sources', N'U') IS NOT NULL
BEGIN
    SELECT 'claims_without_source_url' AS check_name, COUNT(*) AS issue_count
    FROM dbo.claim_evidence ce
    LEFT JOIN dbo.sources s ON s.id = ce.source_id
    WHERE s.source_url IS NULL OR LTRIM(RTRIM(s.source_url)) = ''
    UNION ALL
    SELECT 'claims_missing_access_date', COUNT(*)
    FROM dbo.claim_evidence ce
    LEFT JOIN dbo.sources s ON s.id = ce.source_id
    WHERE s.accessed_date IS NULL
    UNION ALL
    SELECT 'invalid_verification_status', COUNT(*)
    FROM dbo.claim_evidence
    WHERE verification_status NOT IN ('verified', 'unverified', 'disputed', 'outdated')
    UNION ALL
    SELECT 'future_publication_dates', COUNT(*)
    FROM dbo.sources
    WHERE publication_date_iso IS NOT NULL AND publication_date_iso > CAST(SYSUTCDATETIME() AS DATE)
    UNION ALL
    SELECT 'companies_with_zero_evidence', COUNT(*)
    FROM dbo.companies c
    WHERE NOT EXISTS (SELECT 1 FROM dbo.claim_evidence ce WHERE ce.company_id = c.id);

    SELECT verification_status, COUNT(*) AS claim_count
    FROM dbo.claim_evidence
    GROUP BY verification_status
    ORDER BY verification_status;
END
ELSE
BEGIN
    PRINT 'Note: dbo.claim_evidence / dbo.sources not yet created. Run db/migrations/001_initial_schema.sql after confirming legacy schema.';
END

PRINT '=== 7. LEGACY EVIDENCE URL HEURISTIC CHECK (TABLES WITH url/source COLUMNS) ===';
SELECT
    s.name + '.' + t.name AS table_name,
    c.name AS column_name
FROM sys.columns c
INNER JOIN sys.tables t ON t.object_id = c.object_id
INNER JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE t.is_ms_shipped = 0
  AND (
      LOWER(c.name) LIKE '%source%'
      OR LOWER(c.name) LIKE '%url%'
      OR LOWER(c.name) LIKE '%evidence%'
      OR LOWER(c.name) LIKE '%verif%'
      OR LOWER(c.name) LIKE '%status%'
  )
ORDER BY table_name, c.name;
GO
