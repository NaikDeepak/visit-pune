# Requirements: VisitPune

**Defined:** 2026-01-16
**Core Value:** "The Perfect Trip, Zero Stress." (Tourist Companion)

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Ingestion

- [ ] **ING-01**: System scrapes 1-2 key local sources (e.g. Pune events blog)
- [ ] **ING-02**: System connects to social feeds (Instagram/X) via scrapers
- [ ] **ING-03**: System periodically checks if events are cancelled or venues closed (Health Monitor)

### Curation

- [ ] **CUR-01**: Admin can view review queue with pagination, filters, and status
- [ ] **CUR-02**: Admin can approve (publish) or reject (archive) items with one click
- [ ] **CUR-03**: Admin can manually edit titles, dates, and descriptions before publishing
- [ ] **CUR-04**: AI assigns confidence score (0-100) to incoming items
- [ ] **CUR-05**: AI generates 1-sentence rationale ("Why it fits") for each item

### Core Value

- [ ] **CORE-01**: AI analyzes reviews to assign "Vibe Tags" (e.g. Quiet, Instagrammable)
- [ ] **CORE-02**: System generates weekly "3 things to do this weekend" brief

### Public

- [ ] **PUB-01**: Users see public feed sorted by freshness (publishedAt descending)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Advanced Curation

- **CUR-06**: AI rewrites messy text into brand voice (Auto-Summary)
- **CUR-07**: System clusters similar posts to prevent duplicates (Semantic Deduplication)

### Advanced Public Features

- **PUB-02**: Hybrid Sorting (Quality * Freshness algorithm)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Local News Aggregation | Tourists don't care about civic issues |
| Daily "Gig" Events | Small local bands are for locals, not tourists |
| Real-time Traffic/Transit | Google Maps handles this better |
| Booking Engine | Focus is discovery, not transaction |
| Mobile App | Web-first covers mobile use cases |
| Full Auto-Publish | Risks brand trust (hallucinations/spam) |
| Infinite Aggregation | Creates noise, dilutes "curated" value |

## Traceability

Which phases cover which requirements. Updated by create-roadmap.

| Requirement | Phase | Status |
|-------------|-------|--------|
| ING-01 | Phase 1 | Complete |
| ING-02 | Phase 1 | Complete |
| ING-03 | Phase 1 | Complete |
| CUR-01 | Phase 2 | Pending |
| CUR-02 | Phase 2 | Pending |
| CUR-03 | Phase 2 | Pending |
| CUR-04 | Phase 2 | Pending |
| CUR-05 | Phase 2 | Pending |
| CORE-01 | Phase 3 | Pending |
| CORE-02 | Phase 3 | Pending |
| PUB-01 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 11 total
- Mapped to phases: 11
- Unmapped: 0 ✓

---
*Requirements defined: 2026-01-16*
*Last updated: 2026-01-16 after definition*
