# Pitfalls Research

**Domain:** Local Content Hub / City Guide Aggregator
**Researched:** 2026-01-16
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Scraper Rot & Selector Fragility

**What goes wrong:**
Ingestion pipelines stop working without warning as target websites (Zomato, local news, blogs) change their HTML structure or DOM. Data becomes empty or, worse, contains misaligned information (e.g., price becomes the title).

**Why it happens:**
Developers often rely on brittle CSS selectors (e.g., `.class-name`) that change during site updates or A/B tests.

**How to avoid:**
- Use **Headless Browsers (Playwright/Puppeteer)** for sites requiring JS.
- Implement **LLM-based structured extraction** (Gemini) as a fallback when hardcoded selectors fail.
- Use **Visual/Semantic Selectors** or ID-based patterns where possible.
- Implement **Health Check Alerts**: Notify admins if a source returns 0 items for 2 consecutive runs.

**Warning signs:**
- Sudden drop in ingestion volume from a specific source.
- "Unknown" or empty fields appearing in the review queue.
- Increase in 403 Forbidden errors (indicates IP blocking).

**Phase to address:**
Phase 1 (Restaurant/Eatery Pipeline) & Phase 3 (News Pipeline).

---

### Pitfall 2: AI Hallucination in Critical Metadata

**What goes wrong:**
Gemini generates plausible-sounding but incorrect event dates, restaurant hours, or pricing. In a city guide, telling a user an event is on "Saturday" when it was "Friday" destroys brand trust.

**Why it happens:**
LLMs prioritize flow and "helpfulness" over strict accuracy when summarizing messy scraped text. They may "fill in the blanks" if data is missing.

**How to avoid:**
- **Strict Schema Enforcement**: Use JSON mode with Zod-like validation.
- **Source Grounding**: Pass specific "Do Not Hallucinate" instructions and require the AI to quote the source for dates/times.
- **Reference Extraction**: Separate metadata extraction (regex/pattern matching) from summarization (LLM).
- **Human-in-the-loop (HITL)**: Mandatory admin review for all critical fields (Date, Price, Location).

**Warning signs:**
- Reviewers find dates that don't match the source URL.
- Summaries mention features (e.g., "valet parking") not mentioned in the original text.

**Phase to address:**
Phase 2 (AI Content Curation) & Phase 4 (Admin Review Queue).

---

### Pitfall 3: Semantic Duplicate Explosion

**What goes wrong:**
The same restaurant or event appears 5 times because it was scraped from Instagram, Zomato, Google Places, and a local blog. This creates a "Data Dump" feeling.

**Why it happens:**
Basic string matching (e.g., `name === name`) fails due to variations (e.g., "Blue Nile" vs. "The Blue Nile Restaurant").

**How to avoid:**
- **Normalized Keys**: Store a normalized version of the name and address.
- **Vector Embeddings**: Use embeddings (Gemini/OpenAI) to compare the "meaning" of listings and group them if similarity is > 0.95.
- **Coordinate Matching**: Use a 50m radius check for businesses with similar names.

**Warning signs:**
- Review queue contains multiple identical or near-identical items.
- Public search results show "ghost" duplicates.

**Phase to address:**
Phase 2 (AI Content Curation).

---

### Pitfall 4: Reviewer Fatigue (Signal vs. Noise)

**What goes wrong:**
The ingestion pipeline brings in 500 items daily, but only 10 are "worth knowing." The human reviewer gets overwhelmed, starts skimming, and misses quality items or approves bad ones.

**Why it happens:**
"More is better" mentality leads to wide-net scraping without pre-filtering.

**How to avoid:**
- **AI Triage (Tiering)**: AI scores items (0-100) based on relevance to Pune tourists/locals.
- **Batching**: Group items by "vibe" or category for faster context-switching during review.
- **Automated Rejection**: AI auto-archives low-confidence items (e.g., ads, generic national news).

**Warning signs:**
- Review queue backlog grows beyond 48 hours.
- Admin "Approve" rate drops below 10% (indicates too much junk).

**Phase to address:**
Phase 4 (Admin Review Queue).

---

### Pitfall 5: Stale Data ("The Ghost Town Effect")

**What goes wrong:**
The app shows "Upcoming Events" that happened last week or restaurants that are "Permanently Closed."

**Why it happens:**
One-time ingestion without a "Life-cycle Management" strategy.

**How to avoid:**
- **Auto-Archive Cron**: Firebase Function that moves events to an `archived` collection once `endDate` < `now`.
- **Periodic Verification**: Use SerpAPI or Google Places API to re-check status of P0 (highly popular) venues every 30 days.
- **User Feedback Loop**: Simple "Report Incorrect Info" button for users.

**Warning signs:**
- Increase in negative feedback about "closed businesses."
- Search results dominated by past dates.

**Phase to address:**
Phase 5 (Daily Automated Sync).

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| **Client-side scraping** | No server costs/proxy needed. | CORS issues, IP blocking of users, unreliable. | **Never.** Use server-side crons/functions. |
| **No Ingestion Logging** | Faster implementation. | Impossible to debug why a specific source "stopped working." | Only for the first 24 hours of prototyping. |
| **Storing LLM outputs directly** | Simplifies DB schema. | Can't re-summarize if brand voice changes. | **Never.** Always store "Raw Source Content" + "AI Metadata." |
| **Hardcoded API Keys** | Fast setup. | Security risk, rotation is a nightmare. | **Never.** Use Firebase Secrets/Env vars. |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| **SerpAPI / Google Places** | Querying every business on every sync. | Query only for "Missing Data" or "Verification" to save credits. |
| **Gemini AI** | Passing 10,000 words of scraped text. | Truncate/Clean HTML before passing to LLM to reduce token costs and improve focus. |
| **Firebase Firestore** | Using `CollectionGroup` queries without indexes. | Pre-define indexes in `firestore.indexes.json` for all filter combinations. |
| **Mapbox** | Exposing unrestricted public tokens. | Use domain/URL restrictions in Mapbox dashboard. |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| **N+1 Firestore Reads** | High Firebase bills, slow page load. | Denormalize "Category Counts" or use Firebase Data Connect / Aggregations. | > 1,000 items in a category. |
| **Mass Sync on Request** | Page timeouts, 504 Gateway Errors. | Move all sync logic to background Tasks/Functions (PubSub). | > 10 items being synced. |
| **Large Image Blobs** | Slow UI, "Janky" scrolling. | Store URLs only; use a proxy/optimizer like Next.js Image for external source images. | > 20 high-res images on page. |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| **Insecure Admin Endpoint** | Unauthorized users deleting/publishing content. | Firebase Auth `isAdmin` claim + Firestore Security Rules checking the claim. |
| **Unvalidated Scraped URLs** | XSS or Phishing links shown to users. | Sanitize all URLs; use `rel="noopener noreferrer"`; use a link shim if needed. |
| **Exposing Scraping Proxies** | Others using your paid proxy credits. | Keep proxy logic entirely in private Firebase Functions. |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| **The "News Portal" UI** | Overwhelming text, looks like 2005. | Visual "Cards," high-quality imagery, "Vibe" tags (e.g., "Cozy," "Late Night"). |
| **Generic Summaries** | "This is a restaurant in Pune." (Useless). | Opinionated summaries: "Best for: Authentic Misal Pav on a budget." |
| **Broken Image Links** | Gray boxes where images should be. | Fallback "Pune Skyline" placeholders; background check of image availability. |

## "Looks Done But Isn't" Checklist

- [ ] **Ingestion:** Often missing **Rate Limiting** — verify headers like `Retry-After`.
- [ ] **AI Summaries:** Often missing **Source Attribution** — verify the "View Original" link works.
- [ ] **Admin UI:** Often missing **Bulk Actions** — verify "Approve All" or "Reject All" exists.
- [ ] **Maps:** Often missing **Cluster Markers** — verify map isn't a mess of 100 pins.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| **Source Blocked (IP)** | MEDIUM | Rotate proxies; switch to mobile headers; slow down crawl frequency. |
| **Mass Hallucination** | HIGH | Re-run AI processing on "Raw Content" for affected items; update prompts. |
| **Accidental Publish** | LOW | "Unpublish" flag in Firestore; update UI to filter `status: 'published'`. |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| **Scraper Rot** | Phase 1 & 3 | Log success/failure rates per source; alert on 0 results. |
| **AI Hallucinations** | Phase 2 | Compare AI extracted dates vs. regex extracted dates. |
| **Semantic Duplicates** | Phase 2 | Manual spot check of "Similar Items" grouping in Admin UI. |
| **Reviewer Fatigue** | Phase 4 | Track "Time to Review" per item; ensure it's < 10 seconds. |
| **Stale Data** | Phase 5 | Automated check for past-date events in `published` collection. |

---
*Pitfalls research for: VisitPune Local Aggregator*
*Researched: 2026-01-16*
