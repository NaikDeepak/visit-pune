# Architecture: Local Content Hub ETL Pipeline

**Researched:** 2026-01-16
**Domain:** Firebase / Next.js / AI (Gemini)
**Confidence:** HIGH

## Summary

The VisitPune ETL pipeline is designed to ingest local data (places, events, news), process it using Gemini AI for structured extraction and enrichment, and provide a human-in-the-loop review process before publication. The architecture leverages Firebase Cloud Functions (Gen 2) for background processing and Cloud Tasks for reliable, long-running AI operations.

**Primary recommendation:** Use a "Collection-per-State" pattern in Firestore with Cloud Tasks to manage the async AI processing flow, ensuring idempotency through deterministic document IDs.

---

## Component Boundaries

### 1. Scrapers (Ingestion)
- **Tooling:** Firebase Cloud Functions (Gen 2) + `serpapi` / `chrono-node`.
- **Function:** Fetches raw data from external sources (Google Maps, Event listings).
- **Output:** Writes to `raw_imports` collection.
- **Scheduling:** Cloud Scheduler (via `onSchedule`) triggers these once daily or weekly.

### 2. Processors (AI Enrichment)
- **Tooling:** Firebase Cloud Functions (Task Queue Trigger) + `@google/genai`.
- **Function:** Listens to Cloud Task queue, calls Gemini with raw data + schema prompt, performs geocoding (if needed).
- **Why Task Queue?** AI calls can be slow/unreliable. Task Queues provide automatic retries, rate limiting, and up to 30-minute timeouts (vs 60s default for standard triggers).

### 3. Review System (Moderation)
- **Tooling:** Next.js (App Router) Admin Dashboard.
- **Function:** Surfaces items from `review_queue`. Allows admins to edit, approve, or discard.
- **Security:** Protected via Firebase Auth + Admin custom claims.

### 4. Public API / Data
- **Tooling:** Firestore `places` and `events` collections.
- **Function:** Read-only for public users. Updated only by the Review System.

---

## Data Flow

```mermaid
graph LR
    S[Cloud Scheduler] --> F1[Scraper Function]
    F1 --> C1[(raw_imports)]
    C1 -- Trigger --> TQ[Cloud Task Queue]
    TQ --> F2[AI Processor]
    F2 --> C2[(review_queue)]
    C2 -- Admin App --> C3[(public_data)]
```

### State Management (Firestore Structure)
| Collection | Role | Data Lifecycle |
|------------|------|----------------|
| `raw_imports` | **Raw** | Snapshot of external data. Keyed by `source_hash`. |
| `review_queue` | **Processed** | Structured JSON from AI. Status: `pending`, `flagged`. |
| `places` / `events` | **Published** | Clean, optimized for frontend. Publicly readable. |

---

## Robustness Patterns

### 1. Idempotency (Preventing Duplicates)
- **Strategy:** Use a deterministic Document ID for `raw_imports`.
- **Implementation:** `docId = crypto.createHash('md5').update(source_url + original_id).digest('hex')`.
- **Benefit:** If the scraper runs twice, the second write simply overwrites the first (or is ignored), preventing duplicate AI processing.

### 2. AI Integration (Gemini)
- **Placement:** Gemini sits inside a **Task Queue Function**.
- **Context:** The prompt should include the raw JSON and a Zod-like schema definition for the response.
- **Error Handling:** If Gemini fails or hallucinations are detected (invalid JSON), the task is retried with exponential backoff.

### 3. Execution Limits & Costs
- **Batching:** Scrapers should write in batches of 500 (Firestore limit).
- **Filtering:** Only trigger AI processing if the `source_hash` has changed or the item is new.
- **Cost Control:** Cache Gemini responses in `raw_imports` if the input hasn't changed to avoid redundant API spend.

---

## Suggested Build Order

1.  **Phase 1: Foundation (Data & Schema)**
    - Define Firestore security rules for `raw_imports` and `review_queue`.
    - Implement the `source_hash` utility for idempotency.

2.  **Phase 2: Ingestion (The Scraper)**
    - Build a single scraper (e.g., using SerpApi) that populates `raw_imports`.
    - Set up Cloud Scheduler to trigger it.

3.  **Phase 3: Intelligence (The AI Pipeline)**
    - Create the Task Queue function for Gemini.
    - Implement a `onDocumentCreated` trigger on `raw_imports` that enqueues the task.

4.  **Phase 4: Governance (Admin Review)**
    - Build the `/admin/review` interface in Next.js.
    - Add "Approve" logic to move data from `review_queue` to `places`.

5.  **Phase 5: Public Experience**
    - Update the frontend `explore` and `events` pages to consume the new production collections.

---

## Sources

### Primary (HIGH confidence)
- [Firebase Functions Gen 2 Documentation](https://firebase.google.com/docs/functions) - Task Queue patterns.
- [Google Gemini API Docs](https://ai.google.dev/docs) - Integration with Node.js.
- [Firestore Best Practices](https://firebase.google.com/docs/firestore/best-practices) - Idempotency and write optimization.

### Secondary (MEDIUM confidence)
- [Next.js App Hosting Guide](https://firebase.google.com/docs/app-hosting) - For background task limitations.
- Community patterns for "Human-in-the-loop" AI pipelines.
