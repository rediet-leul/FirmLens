# FirmLens — One-Page Project Description

**Team Saturn · Challenge 03 · Evidence-Backed Ethiopian Company Intelligence**

## Problem
Banks, suppliers, importers, and investors evaluating traditional Ethiopian businesses struggle with fragmented corporate records, undated company websites, conflicting workforce claims, and missing ownership filings. Generic AI tools worsen this by inventing registration numbers, merging similarly named firms, and hiding missing evidence.

## Solution
**FirmLens** is a React + Vite, Express + TypeScript, and Microsoft SQL Server platform with **Google Search-grounded Gemini research**. Every factual claim displays its **source name**, **clickable HTTPS link**, **publication date** (`Not found` when absent), **access date**, **verification status** (`Verified`, `Unverified`, `Disputed`, `Outdated`), and explicit **open data gaps** (`Not found`).

## Focused Directory (10 Traditional Businesses)
We prioritized **10 traditional Ethiopian businesses** focused on manufacturing, agro-processing, and construction:
**Kadisco Paint & Adhesive Industry S.C.**, **Alema Farms PLC**, **Sunshine Construction PLC**, **Kangaroo Shoe Factory PLC**, **Bal Ethiopia PLC** *(unconfirmed identity — kept separate from BGI Ethiopia)*, **MOHA Soft Drinks Industry S.C.**, **ASER Construction PLC** *(conflicting headcount flagged Disputed)*, **Kerchanshe Group** *(63 vs. 67 washing stations flagged Disputed)*, **JERR PLC** *(self-reported capital flagged Unverified)*, and **Buluko Textile S.C.** *(formerly Ayka Addis)*.  
The 27 earlier directory records remain archived separately as **Legacy Archive — Unverified** and are not presented as verified.

## Use of AI & One Mistake Caught (25% Criterion)
We use **Gemini (`gemini-helium`) via the server-side `@google/genai` Interactions API** with mandatory Google Search grounding (`tools: [{ type: 'google_search' }]`) to research companies not yet in the database and structure aliases, locations, ownership, and open gaps into typed JSON.

- **Mistake 1 — Entity conflation risk (`Bal Ethiopia PLC` vs. `BGI Ethiopia PLC`):** AI research drafts can conflate unfamiliar names with major brands. Independent verification found **no** public corporate record matching `"Bal Ethiopia PLC"` and zero link to BGI Ethiopia. We kept it strictly as an **Unconfirmed Entity (`Unverified`)** with a warning banner and an automated regression test blocking any BGI alias or link.
- **Mistake 2 — Silent ungrounded fallback (caught in code audit):** Our initial backend retried Gemini *without* Google Search on quota errors (`429`) and reused today's date as `publicationDate`. We removed the fallback: FirmLens now blocks uncited output (`429` / `422`), stores `publicationDate` as `Not found` unless documented, and marks AI-synthesized claims `Unverified` pending human review.
- **Source conflict caught:** ASER Construction's own website reports both `"4,900+ employees"` and `"1,800 permanent + 8,000 temporary"` (`9,800`), so FirmLens flags it **Disputed** rather than guessing.

## Business Model & Commercialization
FirmLens uses a **freemium model**:
- **Free:** Public discovery, industry context, and basic company details.
- **Premium:** Deeper evidence-backed intelligence — ownership research, leadership, relationships, source documentation, verification reviews, historical records, regularly updated reports, and **job-seeker role matching & employer comparison** (e.g., comparing chemical-regulation employers across evidenced work environment, pay disclosures, and financial signals).
- **Enterprise:** Custom research services, bulk intelligence, API integrations, and tailored due-diligence reports.

Revenue comes from subscriptions, paid reports, and enterprise services. We **never** charge companies to alter profiles or verification outcomes.
