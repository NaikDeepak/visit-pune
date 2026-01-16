---
phase: 01-ingestion-foundation
plan: 02
subsystem: Ingestion
tags: [scrapers, firestore, ingestion, nextjs]
requires: ["01-01"]
provides: ["HTML Scraper", "RSS Scraper", "Ingestion Service", "Trigger API"]
affects: ["01-03", "01-04"]
tech-stack:
  added: ["axios"]
  patterns: ["Deterministic ID for idempotency", "Batch Firestore writes"]
key-files:
  created:
    - "app/lib/ingestion/scrapers/html-scraper.ts"
    - "app/lib/ingestion/scrapers/rss-scraper.ts"
    - "app/lib/ingestion/service.ts"
    - "app/api/ingestion/run/route.ts"
  modified:
    - "package.json"
decisions:
  - date: 2026-01-16
    decision: "Used SHA-256 hash of (sourceId + externalId) as Firestore document ID"
    rationale: "Ensures idempotency and prevents duplicate imports of the same content from the same source."
  - date: 2026-01-16
    decision: "Implemented both HTML and RSS scrapers in one go"
    rationale: "The ingestion service needed a concrete implementation to be useful, and RSS was already in the config."
metrics:
  duration: 11m
  completed: 2026-01-16
---

# Phase 1 Plan 2: Ingestion Logic Summary

## Substantive Overview
Implemented the core data ingestion pipeline, including specialized scrapers for HTML and RSS sources, a centralized orchestration service, and a trigger-able API endpoint. The system now supports idempotent writes to Firestore, ensuring that re-running ingestion does not create duplicate entries.

## Key Changes

### Scrapers
- **HTML Scraper**: Uses `axios` for fetching and `cheerio` for parsing. It includes a generic article extraction logic that can be refined per source.
- **RSS Scraper**: Leverages `rss-parser` to extract standard feed fields (title, content, pubDate, etc.).

### Ingestion Service
- **Orchestration**: `runIngestion` filters active sources from the registry and dispatches to the correct scraper.
- **Idempotency**: Generates a deterministic `importId` using a SHA-256 hash of the `sourceId` and `externalId`.
- **Performance**: Uses Firestore Batched Writes to minimize API calls during bulk ingestion.

### Trigger Endpoint
- **API**: `GET /api/ingestion/run` allows manual or cron-based execution.
- **Security**: Basic secret-based authorization implemented via `INGESTION_CRON_SECRET`.

## Deviations from Plan

### Auto-fixed Issues
**1. [Rule 2 - Missing Critical] Added RSS Scraper**
- **Found during**: Task 2 implementation.
- **Issue**: The `INGESTION_SOURCES` config already had RSS sources, but the plan only explicitly mentioned HTML. Implementing only HTML would leave the service half-broken for existing config.
- **Fix**: Implemented `rss-scraper.ts` using `rss-parser`.
- **Files modified**: `app/lib/ingestion/scrapers/rss-scraper.ts`
- **Commit**: 18cc695

## Next Phase Readiness
The pipeline is now ready to ingest raw data. The next plan (01-03) will focus on the Transformation layer (LLM-based extraction) to turn these `RawImport` documents into structured `Event` and `Place` documents.
