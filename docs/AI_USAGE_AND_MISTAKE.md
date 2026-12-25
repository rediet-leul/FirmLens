# AI Usage, Detected Mistakes & Safeguards in FirmLens

## How We Used AI
1. **Live Company Research (`/api/research`):** Uses the `@google/genai` Interactions API (`gemini-helium`) strictly on the server with mandatory Google Search grounding (`tools: [{ type: 'google_search' }]`) to draft profiles for Ethiopian companies not yet in the database.
2. **Claim-Level Structuring & Disambiguation:** Structured JSON output enforces separate fields for aliases, ownership, leadership, locations, events, and explicit `dataGaps` so missing items render as `Not found`.

## Concrete AI Mistakes Detected & How We Caught Them

### Mistake 1 — Entity Conflation Risk (`Bal Ethiopia PLC` vs. `BGI Ethiopia PLC`)
- **What went wrong:** When an unfamiliar name like **"Bal Ethiopia PLC"** appears in a prompt or draft dataset, LLMs frequently try to be "helpful" by matching it to the closest famous Ethiopian brand — **"BGI Ethiopia PLC"** — merging an unconfirmed entity with a major brewery.
- **How we detected it:** Independent web search auditing against Ethiopian business directories returned **no** confirmed public corporate record for `"Bal Ethiopia PLC"` and zero evidence connecting it to BGI Ethiopia.
- **Fix shipped:**
  - `Bal Ethiopia PLC` is stored as a separate `Unconfirmed Entity` record with `identityStatus: 'unverified'`, empty parent/subsidiary links, and an explicit red warning banner in `CompanyProfileView`.
  - Automated regression test in `tests/firmlens.test.ts` asserts `Bal Ethiopia PLC` never lists `"BGI"` as an alias or parent.

### Mistake 2 — Silent Ungrounded Fallback & Misleading Publication Dates (Found in Original `server.ts`)
- **What went wrong:** The original `server.ts` silently retried Gemini **without** Google Search grounding when hitting a `429` quota error, and assigned `publicationDate = today` (confusing access date with publication date) while hiding citations inside an in-memory map (`internalEvidenceVault`).
- **How we detected it:** Line-by-line code audit of `server.ts` and `src/data/internalEvidence.ts`.
- **Fix shipped:**
  - Removed silent ungrounded fallback; quota errors now return HTTP `429` explaining that FirmLens refuses to generate uncited claims.
  - Added a hard citation guardrail: responses with zero `url_citation` annotations return HTTP `422` and are **not** saved or displayed.
  - `publicationDate` is strictly `null` (`Not found`) unless genuinely extracted from the source; `accessDate` is tracked separately.
  - AI-synthesized claims are saved as `unverified` (never falsely stamped `verified`).

### Bonus Real Data Conflict Caught — `ASER Construction PLC` Headcount
- **Finding:** ASER's official website (`aserplc.com`) simultaneously reports `"4,900+ construction employees"` and `"1,800 permanent and 8,000 temporary"` (`1,800 + 8,000 = 9,800 ≠ 4,900`).
- **Action:** Flagged explicitly as **`disputed`** with an evidence note instead of picking one figure.
