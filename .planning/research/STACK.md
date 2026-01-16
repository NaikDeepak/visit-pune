# Stack Research: Data Ingestion & Ingestion Pipelines

**Domain:** Local Content Hub / City Guide Aggregator (Pune)
**Researched:** 2026-01-16
**Confidence:** HIGH (Core libraries) / MEDIUM (Local API stability)

## Recommended Stack

### Core Technologies (Ingestion Pipeline)

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Cheerio** | ^1.0.0-rc.12 | HTML Scraping | **Primary Choice.** Extremely fast and lightweight. Consumes ~5-10MB RAM, allowing it to run easily on the 256MB/512MB Firebase Functions tier. |
| **rss-parser** | ^3.13.0 | RSS/Atom Parser | Standard library for normalizing news feeds from major Pune outlets (Times of India, Indian Express). Handles edge cases in XML formatting. |
| **Axios** | ^1.7.0 | HTTP Client | Reliable request handling with built-in timeout and proxy support (essential for avoiding IP-based rate limiting on local news sites). |
| **Zod** | ^3.23.0 | Schema Validation | Mandatory for sanitizing scraped data before Firestore ingestion to prevent database pollution. |

### Supporting Libraries (Curation & Processing)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **date-fns** | ^3.6.0 | Date Parsing | Normalizing varying date formats from local sources (e.g., "Jan 16, 2026" vs "16/01/26"). |
| **Puppeteer Core** | ^24.0.0 | JS-Heavy Scraping | **Fallback only.** Use only if target site (e.g., specific event portals) requires JavaScript execution. Pair with `chrome-aws-lambda`. |
| **p-limit** | ^5.0.0 | Concurrency | Managing parallel requests to avoid hitting target site rate limits or Firebase CPU spikes. |

### External APIs (Indian Context)

| API | Purpose | Pricing (2026) | Notes |
|-----|---------|---------------|-------|
| **Google Places API** | Restaurant/POI Data | $200 free credit/mo | Most reliable for Pune address/rating data. Avoid scraping Zomato/Swiggy directly. |
| **NewsAPI.org** | General News | Free tier (100 req/day) | Use `q=Pune` filter. Good for broad coverage, but requires curation to filter out irrelevant hits. |
| **BookMyShow** | Events | N/A (Scraping) | No public API; requires Cheerio-based scraping of the Pune region sub-domain. |

## Installation

```bash
# Core Pipeline
npm install cheerio rss-parser axios zod date-fns p-limit

# If Puppeteer is strictly necessary
npm install puppeteer-core chrome-aws-lambda
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **Cheerio** | **JSDOM** | Use JSDOM only if you need a full DOM implementation for complex selector logic (e.g. `:visible`), but beware 5x-10x higher memory usage. |
| **rss-parser** | **feedparser** | Use feedparser if dealing with multi-gigabyte XML streams (unlikely for city guide news). |
| **Google Places** | **OpenStreetMap** | Use OSM (via Nominatim) if the project requires a 100% free solution, though data density in Pune is lower than Google. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Full Puppeteer** | Bundle size (>200MB) exceeds Firebase Functions default deployment limits and cold start times are abysmal. | `cheerio` (first) or `puppeteer-core` with external binary. |
| **Unofficial Zomato API** | High risk of IP bans and legal notices; extremely unstable selectors make maintenance a nightmare. | Google Places API for data + site-link scraping. |
| **Browser-side scraping** | CORS issues and slow user experience. | Server-side ingestion via Firebase Functions (Scheduled). |

## Stack Patterns by Variant

**For News Aggregation:**
- **Pattern:** `axios` (fetch) -> `rss-parser` (parse) -> `Gemini 1.5 Flash` (summarize & categorize) -> Firestore.
- **Reason:** Fastest path for high-volume text. Flash is 10x cheaper than Pro for simple news summaries.

**For Event Discovery:**
- **Pattern:** `axios` (fetch) -> `cheerio` (extract) -> `Zod` (validate) -> `Gemini` (extract date/venue) -> Firestore.
- **Reason:** Most local event sites (Pune Mirror, Sakal) don't have APIs or valid RSS for events.

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| `next@15.x` | `cheerio@1.0.0` | Full compatibility with Server Actions. |
| `firebase-functions@v4+` | `Node.js 20` | Ensure `memory` is set to `512MB` minimum if using `puppeteer-core`. |

## Sources

- [/cheeriojs/cheerio](https://context7.ai/cheeriojs/cheerio) — Performance and serverless benchmarks.
- [/puppeteer/puppeteer](https://context7.ai/puppeteer/puppeteer) — Running in Google Cloud Functions guides.
- [Indian Express Pune Feed](https://indianexpress.com/section/cities/pune/feed/) — Verified active source.
- [Times of India Pune RSS](https://timesofindia.indiatimes.com/rssfeeds/-2128817995.cms) — Verified active source.

---
*Stack research for: VisitPune Ingestion Engine*
*Researched: 2026-01-16*
