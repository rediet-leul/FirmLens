-- ============================================================================
-- FirmLens SQL Server Migration: 001_initial_schema.sql
-- Safe, additive, idempotent migration. NEVER drops tables or deletes rows.
-- Preserves any pre-existing FirmLens tables untouched.
--
-- Target DB: Microsoft SQL Server (2017+)
-- Confirmation needed after local schema export (02_export_schema_only.sql):
--   If an existing table already exists with different column names, review
--   before running and create an additive adapter view/migration.
-- ============================================================================
SET XACT_ABORT ON;
GO

-- 1. Migration ledger
IF OBJECT_ID(N'dbo.schema_migrations', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.schema_migrations (
        version        NVARCHAR(64)   NOT NULL CONSTRAINT PK_schema_migrations PRIMARY KEY,
        description    NVARCHAR(255)  NOT NULL,
        applied_at     DATETIME2(3)   NOT NULL CONSTRAINT DF_schema_migrations_applied_at DEFAULT SYSUTCDATETIME()
    );
END
GO

-- 2. Sources registry (canonical source URLs, publishers, dates)
IF OBJECT_ID(N'dbo.sources', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.sources (
        id                   INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_sources PRIMARY KEY,
        source_name          NVARCHAR(255)     NOT NULL,
        source_url           NVARCHAR(1000)    NOT NULL,
        source_type          NVARCHAR(40)      NOT NULL CONSTRAINT DF_sources_type DEFAULT N'web',
        publication_date     NVARCHAR(50)      NULL,
        publication_date_iso DATE              NULL,
        accessed_date        DATE              NOT NULL,
        http_status          INT               NULL,
        notes                NVARCHAR(1000)    NULL,
        created_at           DATETIME2(3)      NOT NULL CONSTRAINT DF_sources_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_sources_type CHECK (source_type IN (N'official_site', N'registry', N'regulator', N'news', N'multilateral', N'directory', N'ai_search', N'web')),
        CONSTRAINT CK_sources_url_scheme CHECK (source_url LIKE N'https://%' OR source_url LIKE N'http://%')
    );
END
GO

-- 3. Core companies table
IF OBJECT_ID(N'dbo.companies', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.companies (
        id                      NVARCHAR(80)    NOT NULL CONSTRAINT PK_companies PRIMARY KEY,
        english_name            NVARCHAR(255)   NOT NULL,
        amharic_name            NVARCHAR(255)   NULL,
        year_established        INT             NULL,
        registration_info       NVARCHAR(1000)  NULL,
        entity_type             NVARCHAR(100)   NOT NULL,
        presence_scope          NVARCHAR(60)    NOT NULL CONSTRAINT DF_companies_scope DEFAULT N'ethiopia_only',
        dataset_tier            NVARCHAR(32)    NOT NULL CONSTRAINT DF_companies_tier DEFAULT N'legacy_directory',
        identity_status         NVARCHAR(20)    NOT NULL CONSTRAINT DF_companies_identity_status DEFAULT N'unverified',
        monogram                NVARCHAR(8)     NOT NULL,
        accent_color            NVARCHAR(16)    NOT NULL,
        secondary_color         NVARCHAR(16)    NOT NULL,
        logo_style              NVARCHAR(20)    NOT NULL CONSTRAINT DF_companies_logo_style DEFAULT N'solid',
        short_description       NVARCHAR(600)   NOT NULL,
        business_description    NVARCHAR(MAX)   NOT NULL,
        main_sector             NVARCHAR(120)   NOT NULL,
        industry_classification NVARCHAR(200)   NOT NULL,
        headquarters            NVARCHAR(255)   NULL,
        operating_region        NVARCHAR(200)   NULL,
        employee_count          NVARCHAR(120)   NULL,
        ownership_summary       NVARCHAR(MAX)   NULL,
        keywords_json           NVARCHAR(MAX)   NULL,
        ethiopia_regions_json   NVARCHAR(MAX)   NULL,
        intl_regions_json       NVARCHAR(MAX)   NULL,
        data_gaps_json          NVARCHAR(MAX)   NULL,
        is_ethiopian_entity     BIT             NOT NULL CONSTRAINT DF_companies_is_et DEFAULT 1,
        origin_tag              NVARCHAR(24)    NOT NULL CONSTRAINT DF_companies_origin DEFAULT N'directory',
        created_at              DATETIME2(3)    NOT NULL CONSTRAINT DF_companies_created_at DEFAULT SYSUTCDATETIME(),
        updated_at              DATETIME2(3)    NOT NULL CONSTRAINT DF_companies_updated_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_companies_year CHECK (year_established IS NULL OR (year_established >= 1800 AND year_established <= 2030)),
        CONSTRAINT CK_companies_tier CHECK (dataset_tier IN (N'curated_traditional', N'legacy_directory', N'live_research')),
        CONSTRAINT CK_companies_identity_status CHECK (identity_status IN (N'verified', N'unverified', N'disputed', N'outdated')),
        CONSTRAINT CK_companies_scope CHECK (presence_scope IN (N'ethiopia_only', N'ethiopia_headquartered_international', N'foreign_parent_ethiopian_subsidiary')),
        CONSTRAINT CK_companies_origin CHECK (origin_tag IN (N'directory', N'live_research'))
    );
END
GO

-- 4. Aliases (previous names, alternative names, abbreviations)
IF OBJECT_ID(N'dbo.company_aliases', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.company_aliases (
        id          INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_company_aliases PRIMARY KEY,
        company_id  NVARCHAR(80)      NOT NULL CONSTRAINT FK_aliases_company REFERENCES dbo.companies(id),
        alias_name  NVARCHAR(255)     NOT NULL,
        alias_type  NVARCHAR(32)      NOT NULL,
        created_at  DATETIME2(3)      NOT NULL CONSTRAINT DF_aliases_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_aliases_type CHECK (alias_type IN (N'previous', N'alternative', N'abbreviation', N'amharic'))
    );
END
GO

-- 5. People & company_people roles
IF OBJECT_ID(N'dbo.people', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.people (
        id          INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_people PRIMARY KEY,
        full_name   NVARCHAR(255)     NOT NULL,
        notes       NVARCHAR(500)     NULL,
        created_at  DATETIME2(3)      NOT NULL CONSTRAINT DF_people_created_at DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.company_people', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.company_people (
        id                  INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_company_people PRIMARY KEY,
        company_id          NVARCHAR(80)      NOT NULL CONSTRAINT FK_cp_company REFERENCES dbo.companies(id),
        person_id           INT               NOT NULL CONSTRAINT FK_cp_person REFERENCES dbo.people(id),
        role_title          NVARCHAR(200)     NOT NULL,
        category            NVARCHAR(20)      NOT NULL,
        verification_status NVARCHAR(20)      NOT NULL CONSTRAINT DF_cp_status DEFAULT N'unverified',
        as_of_date          NVARCHAR(50)      NULL,
        created_at          DATETIME2(3)      NOT NULL CONSTRAINT DF_cp_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_cp_category CHECK (category IN (N'founder', N'executive', N'director', N'owner')),
        CONSTRAINT CK_cp_status CHECK (verification_status IN (N'verified', N'unverified', N'disputed', N'outdated'))
    );
END
GO

-- 6. Ownership / Shareholders
IF OBJECT_ID(N'dbo.ownership_shareholders', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ownership_shareholders (
        id                  INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_ownership_shareholders PRIMARY KEY,
        company_id          NVARCHAR(80)      NOT NULL CONSTRAINT FK_own_company REFERENCES dbo.companies(id),
        shareholder_name    NVARCHAR(300)     NOT NULL,
        stake_text          NVARCHAR(120)     NULL,
        notes               NVARCHAR(500)     NULL,
        verification_status NVARCHAR(20)      NOT NULL CONSTRAINT DF_own_status DEFAULT N'unverified',
        created_at          DATETIME2(3)      NOT NULL CONSTRAINT DF_own_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_own_status CHECK (verification_status IN (N'verified', N'unverified', N'disputed', N'outdated'))
    );
END
GO

-- 7. Locations
IF OBJECT_ID(N'dbo.locations', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.locations (
        id            INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_locations PRIMARY KEY,
        company_id    NVARCHAR(80)      NOT NULL CONSTRAINT FK_loc_company REFERENCES dbo.companies(id),
        location_name NVARCHAR(255)     NOT NULL,
        city          NVARCHAR(120)     NOT NULL,
        country       NVARCHAR(120)     NOT NULL,
        location_type NVARCHAR(32)      NOT NULL,
        notes         NVARCHAR(500)     NULL,
        created_at    DATETIME2(3)      NOT NULL CONSTRAINT DF_loc_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_loc_type CHECK (location_type IN (N'headquarters', N'factory', N'branch', N'office', N'campus', N'hub', N'farm', N'station'))
    );
END
GO

-- 8. Products & Services / Business Activities
IF OBJECT_ID(N'dbo.products_services', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.products_services (
        id          INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_products_services PRIMARY KEY,
        company_id  NVARCHAR(80)      NOT NULL CONSTRAINT FK_ps_company REFERENCES dbo.companies(id),
        item_name   NVARCHAR(300)     NOT NULL,
        item_kind   NVARCHAR(24)      NOT NULL,
        created_at  DATETIME2(3)      NOT NULL CONSTRAINT DF_ps_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_ps_kind CHECK (item_kind IN (N'product_service', N'business_activity'))
    );
END
GO

-- 9. Relationships (parent, subsidiary, joint venture, affiliate)
IF OBJECT_ID(N'dbo.company_relationships', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.company_relationships (
        id                  INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_company_relationships PRIMARY KEY,
        company_id          NVARCHAR(80)      NOT NULL CONSTRAINT FK_rel_company REFERENCES dbo.companies(id),
        related_company_id  NVARCHAR(80)      NULL CONSTRAINT FK_rel_related_company REFERENCES dbo.companies(id),
        related_name        NVARCHAR(255)     NOT NULL,
        related_amharic     NVARCHAR(255)     NULL,
        related_country     NVARCHAR(120)     NULL,
        related_sector      NVARCHAR(120)     NULL,
        related_description NVARCHAR(600)     NULL,
        relationship_kind   NVARCHAR(32)      NOT NULL,
        relationship_label  NVARCHAR(200)     NOT NULL,
        operating_in_et     BIT               NOT NULL CONSTRAINT DF_rel_in_et DEFAULT 1,
        verification_status NVARCHAR(20)      NOT NULL CONSTRAINT DF_rel_status DEFAULT N'unverified',
        created_at          DATETIME2(3)      NOT NULL CONSTRAINT DF_rel_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_rel_kind CHECK (relationship_kind IN (N'parent', N'subsidiary', N'joint_venture', N'affiliate')),
        CONSTRAINT CK_rel_status CHECK (verification_status IN (N'verified', N'unverified', N'disputed', N'outdated'))
    );
END
GO

-- 10. Company Events / Recent Activities
IF OBJECT_ID(N'dbo.company_events', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.company_events (
        id                  INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_company_events PRIMARY KEY,
        company_id          NVARCHAR(80)      NOT NULL CONSTRAINT FK_evt_company REFERENCES dbo.companies(id),
        title               NVARCHAR(300)     NOT NULL,
        event_date          NVARCHAR(60)      NULL,
        category            NVARCHAR(40)      NOT NULL,
        summary             NVARCHAR(1000)    NOT NULL,
        verification_status NVARCHAR(20)      NOT NULL CONSTRAINT DF_evt_status DEFAULT N'unverified',
        created_at          DATETIME2(3)      NOT NULL CONSTRAINT DF_evt_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_evt_category CHECK (category IN (N'Expansion', N'Partnership', N'Product', N'Investment', N'Corporate', N'Hiring', N'Project', N'Ownership')),
        CONSTRAINT CK_evt_status CHECK (verification_status IN (N'verified', N'unverified', N'disputed', N'outdated'))
    );
END
GO

-- 11. Claim-level Evidence (every factual claim links to source + status + dates)
IF OBJECT_ID(N'dbo.claim_evidence', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.claim_evidence (
        id                  INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_claim_evidence PRIMARY KEY,
        company_id          NVARCHAR(80)      NOT NULL CONSTRAINT FK_ce_company REFERENCES dbo.companies(id),
        source_id           INT               NULL CONSTRAINT FK_ce_source REFERENCES dbo.sources(id),
        field_key           NVARCHAR(80)      NOT NULL,
        claim_text          NVARCHAR(1000)    NOT NULL,
        verification_status NVARCHAR(20)      NOT NULL,
        evidence_notes      NVARCHAR(1000)    NULL,
        created_at          DATETIME2(3)      NOT NULL CONSTRAINT DF_ce_created_at DEFAULT SYSUTCDATETIME(),
        updated_at          DATETIME2(3)      NOT NULL CONSTRAINT DF_ce_updated_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_ce_status CHECK (verification_status IN (N'verified', N'unverified', N'disputed', N'outdated'))
    );
END
GO

-- 12. AI Research Runs audit log (tracks grounded vs blocked/quota failures)
IF OBJECT_ID(N'dbo.research_runs', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.research_runs (
        id              INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_research_runs PRIMARY KEY,
        query_text      NVARCHAR(255)     NOT NULL,
        company_id      NVARCHAR(80)      NULL CONSTRAINT FK_rr_company REFERENCES dbo.companies(id),
        outcome         NVARCHAR(32)      NOT NULL,
        model_name      NVARCHAR(80)      NOT NULL,
        grounding_used  BIT               NOT NULL CONSTRAINT DF_rr_grounding DEFAULT 0,
        citation_count  INT               NOT NULL CONSTRAINT DF_rr_citations DEFAULT 0,
        error_summary   NVARCHAR(500)     NULL,
        created_at      DATETIME2(3)      NOT NULL CONSTRAINT DF_rr_created_at DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_rr_outcome CHECK (outcome IN (N'found_saved', N'not_found', N'disqualified_foreign', N'quota_blocked', N'grounding_failed', N'error'))
    );
END
GO

-- Record migration version safely
IF NOT EXISTS (SELECT 1 FROM dbo.schema_migrations WHERE version = N'001_initial_schema')
BEGIN
    INSERT INTO dbo.schema_migrations (version, description)
    VALUES (N'001_initial_schema', N'Normalized FirmLens schema with claim-level evidence and verification statuses');
END
GO
