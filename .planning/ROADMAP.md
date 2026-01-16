# Roadmap: VisitPune

## Overview

Evolution from a static directory to a "Fresh and Curated" tourist companion. The journey builds the data pipeline first (Ingestion), then the review workflow (Curation), adds intelligence (Core Value), and finally exposes it to users (Public Launch).

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: 01-ingestion-foundation** - Get data flowing from scrapers to Firestore
- [ ] **Phase 2: 02-curation-engine** - Admin dashboard for HITL review process
- [ ] **Phase 3: 03-core-value** - AI enrichment (Vibe Tags) and Weekly Briefs
- [ ] **Phase 4: 04-public-launch** - Public feed with freshness sorting

## Phase Details

### Phase 1: 01-ingestion-foundation
**Goal**: Get data flowing from scrapers to Firestore
**Depends on**: Nothing (first phase)
**Requirements**: ING-01, ING-02, ING-03
**Status**: Complete (2026-01-16)
**Success Criteria** (what must be TRUE):
  1. System is scraping 1-2 key sources on a schedule
  2. System is ingesting content from social feeds
  3. Health monitor alerts when sources are broken/closed
  4. Raw data appears in `raw_imports` Firestore collection
**Research**: Likely (Scraper config)
**Research topics**: Cheerio/Puppeteer setup on Firebase Functions, Social API limits
**Plans**: 4 plans (all complete)

Plans:
- [x] 01-01: Foundation & Schema
- [x] 01-02: Blog Scraper (Cheerio)
- [x] 01-03: Social Connector (Stub)
- [x] 01-04: Health Monitor

### Phase 2: 02-curation-engine
**Goal**: Admin dashboard for HITL review process
**Depends on**: Phase 1
**Requirements**: CUR-01, CUR-02, CUR-03, CUR-04, CUR-05
**Success Criteria** (what must be TRUE):
  1. Admin can see "Pending" items in a dashboard list
  2. Admin can "Approve" (publish) or "Reject" (archive) items
  3. Admin can edit content before publishing
  4. Items have AI confidence scores and rationale snippets
**Research**: Unlikely (Standard CRUD + AI prompting)
**Plans**: TBD

### Phase 3: 03-core-value
**Goal**: AI enrichment (Vibe Tags) and Weekly Briefs
**Depends on**: Phase 2
**Requirements**: CORE-01, CORE-02
**Success Criteria** (what must be TRUE):
  1. Published places have AI-generated "Vibe Tags"
  2. System generates a valid Weekly Brief (3 items) automatically
  3. Weekly Brief is stored/ready for distribution
**Research**: Likely (AI prompting)
**Research topics**: Vibe tag taxonomy, Weekly Brief prompt engineering
**Plans**: TBD

### Phase 4: 04-public-launch
**Goal**: Public feed with freshness sorting
**Depends on**: Phase 3
**Requirements**: PUB-01
**Success Criteria** (what must be TRUE):
  1. Users see a "Fresh" feed sorted by date
  2. Feed only shows "Published" (approved) items
  3. Clicking an item shows full details
**Research**: Unlikely (Frontend work)
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. 01-ingestion-foundation | 4/4 | Complete | 2026-01-16 |
| 2. 02-curation-engine | 0/TBD | Not started | - |
| 3. 03-core-value | 0/TBD | Not started | - |
| 4. 04-public-launch | 0/TBD | Not started | - |
