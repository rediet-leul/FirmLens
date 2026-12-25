-- ============================================================================
-- FirmLens SQL Server — Sanitized Read-Only Data Export Script
-- Does NOT modify data or schema.
-- Automatically masks potentially sensitive columns (password, secret, token,
-- key, hash, salt, email, phone, mobile, ssn, passport, bank_account) and caps
-- each table at @MaxRowsPerTable rows so outputs stay safe to share.
-- ============================================================================
USE [FirmLens];
GO

SET NOCOUNT ON;

DECLARE @MaxRowsPerTable INT = 250;
DECLARE @Schema SYSNAME, @Table SYSNAME;
DECLARE @SelectList NVARCHAR(MAX);
DECLARE @Sql NVARCHAR(MAX);

DECLARE table_cursor CURSOR LOCAL FAST_FORWARD FOR
    SELECT s.name, t.name
    FROM sys.tables t
    INNER JOIN sys.schemas s ON s.schema_id = t.schema_id
    WHERE t.is_ms_shipped = 0
    ORDER BY s.name, t.name;

OPEN table_cursor;
FETCH NEXT FROM table_cursor INTO @Schema, @Table;

WHILE @@FETCH_STATUS = 0
BEGIN
    SELECT @SelectList = STRING_AGG(
        CASE
            WHEN LOWER(c.name) LIKE '%password%'
              OR LOWER(c.name) LIKE '%passwd%'
              OR LOWER(c.name) LIKE '%secret%'
              OR LOWER(c.name) LIKE '%token%'
              OR LOWER(c.name) LIKE '%api_key%'
              OR LOWER(c.name) LIKE '%apikey%'
              OR LOWER(c.name) LIKE '%conn%str%'
              OR LOWER(c.name) LIKE '%hash%'
              OR LOWER(c.name) LIKE '%salt%'
              OR LOWER(c.name) LIKE '%ssn%'
              OR LOWER(c.name) LIKE '%passport%'
              OR LOWER(c.name) LIKE '%bank_account%'
            THEN N'CASE WHEN ' + QUOTENAME(c.name) + N' IS NULL THEN NULL ELSE ''[REDACTED]'' END AS ' + QUOTENAME(c.name)
            WHEN LOWER(c.name) LIKE '%email%'
              OR LOWER(c.name) LIKE '%phone%'
              OR LOWER(c.name) LIKE '%mobile%'
            THEN N'CASE WHEN ' + QUOTENAME(c.name) + N' IS NULL THEN NULL ELSE CONCAT(LEFT(CAST(' + QUOTENAME(c.name) + N' AS NVARCHAR(200)), 2), ''***'') END AS ' + QUOTENAME(c.name)
            WHEN ty.name IN ('varbinary', 'binary', 'image')
            THEN N'CASE WHEN ' + QUOTENAME(c.name) + N' IS NULL THEN NULL ELSE ''[BINARY_OMITTED]'' END AS ' + QUOTENAME(c.name)
            ELSE QUOTENAME(c.name)
        END,
        N', '
    ) WITHIN GROUP (ORDER BY c.column_id)
    FROM sys.columns c
    INNER JOIN sys.types ty ON ty.user_type_id = c.user_type_id
    WHERE c.object_id = OBJECT_ID(QUOTENAME(@Schema) + N'.' + QUOTENAME(@Table));

    PRINT N'';
    PRINT N'=== TABLE: ' + @Schema + N'.' + @Table + N' (TOP ' + CAST(@MaxRowsPerTable AS NVARCHAR(20)) + N') ===';

    SET @Sql = N'SELECT TOP (' + CAST(@MaxRowsPerTable AS NVARCHAR(20)) + N') '
             + @SelectList
             + N' FROM ' + QUOTENAME(@Schema) + N'.' + QUOTENAME(@Table)
             + N' FOR JSON PATH, INCLUDE_NULL_VALUES;';

    EXEC sp_executesql @Sql;

    FETCH NEXT FROM table_cursor INTO @Schema, @Table;
END

CLOSE table_cursor;
DEALLOCATE table_cursor;
GO
