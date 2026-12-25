-- ============================================================================
-- FirmLens SQL Server Migration: 002_indexes_and_views.sql
-- Safe, additive, idempotent indexes and read-only evidence summary views.
-- ============================================================================
SET XACT_ABORT ON;
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_companies_english_name' AND object_id = OBJECT_ID(N'dbo.companies'))
    CREATE INDEX IX_companies_english_name ON dbo.companies (english_name);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_companies_sector_tier' AND object_id = OBJECT_ID(N'dbo.companies'))
    CREATE INDEX IX_companies_sector_tier ON dbo.companies (main_sector, dataset_tier);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_aliases_company_name' AND object_id = OBJECT_ID(N'dbo.company_aliases'))
    CREATE INDEX IX_aliases_company_name ON dbo.company_aliases (alias_name) INCLUDE (company_id, alias_type);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_sources_url_hash' AND object_id = OBJECT_ID(N'dbo.sources'))
    CREATE INDEX IX_sources_url ON dbo.sources (source_url);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_claim_evidence_company_status' AND object_id = OBJECT_ID(N'dbo.claim_evidence'))
    CREATE INDEX IX_claim_evidence_company_status ON dbo.claim_evidence (company_id, verification_status) INCLUDE (field_key, source_id);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_relationships_company' AND object_id = OBJECT_ID(N'dbo.company_relationships'))
    CREATE INDEX IX_relationships_company ON dbo.company_relationships (company_id, relationship_kind);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_events_company' AND object_id = OBJECT_ID(N'dbo.company_events'))
    CREATE INDEX IX_events_company ON dbo.company_events (company_id);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_research_runs_query' AND object_id = OBJECT_ID(N'dbo.research_runs'))
    CREATE INDEX IX_research_runs_query ON dbo.research_runs (query_text, created_at DESC);
GO

CREATE OR ALTER VIEW dbo.vw_company_evidence_summary AS
SELECT
    c.id AS company_id,
    c.english_name,
    c.dataset_tier,
    c.identity_status,
    COUNT(ce.id) AS total_claims,
    SUM(CASE WHEN ce.verification_status = N'verified' THEN 1 ELSE 0 END) AS verified_claims,
    SUM(CASE WHEN ce.verification_status = N'unverified' THEN 1 ELSE 0 END) AS unverified_claims,
    SUM(CASE WHEN ce.verification_status = N'disputed' THEN 1 ELSE 0 END) AS disputed_claims,
    SUM(CASE WHEN ce.verification_status = N'outdated' THEN 1 ELSE 0 END) AS outdated_claims,
    COUNT(DISTINCT CASE WHEN s.source_url IS NOT NULL THEN s.source_url END) AS distinct_sources
FROM dbo.companies c
LEFT JOIN dbo.claim_evidence ce ON ce.company_id = c.id
LEFT JOIN dbo.sources s ON s.id = ce.source_id
GROUP BY c.id, c.english_name, c.dataset_tier, c.identity_status;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.schema_migrations WHERE version = N'002_indexes_and_views')
BEGIN
    INSERT INTO dbo.schema_migrations (version, description)
    VALUES (N'002_indexes_and_views', N'Search/evidence indexes and company evidence summary view');
END
GO
