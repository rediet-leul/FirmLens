-- ============================================================================
-- FirmLens SQL Server — Safe Pre-Migration Backup Script (COPY_ONLY)
-- Non-destructive: creates a standalone backup without disrupting backup chains.
-- Adjust @BackupDir to a writable directory on your SQL Server host.
-- ============================================================================
USE [master];
GO

IF DB_ID(N'FirmLens') IS NULL
BEGIN
    RAISERROR(N'Database [FirmLens] does not exist on this SQL Server instance.', 16, 1);
    RETURN;
END
GO

DECLARE @BackupDir NVARCHAR(260) = N'C:\SQLBackups\';
DECLARE @Stamp NVARCHAR(20) = REPLACE(REPLACE(REPLACE(CONVERT(NVARCHAR(19), SYSUTCDATETIME(), 120), N'-', N''), N' ', N'_'), N':', N'');
DECLARE @BackupPath NVARCHAR(400) = @BackupDir + N'FirmLens_PreMigration_' + @Stamp + N'.bak';

PRINT N'Starting COPY_ONLY backup to: ' + @BackupPath;

BACKUP DATABASE [FirmLens]
TO DISK = @BackupPath
WITH
    COPY_ONLY,
    INIT,
    CHECKSUM,
    COMPRESSION,
    NAME = N'FirmLens-PreMigration-CopyOnly',
    STATS = 10;

PRINT N'Verifying backup checksum and readability...';

RESTORE VERIFYONLY
FROM DISK = @BackupPath
WITH CHECKSUM;

PRINT N'Backup completed and verified successfully: ' + @BackupPath;
GO
