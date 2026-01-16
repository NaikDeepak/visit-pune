# Research Summary: AI-Curated Content Engine

**Project:** VisitPune
**Domain:** Local Content Hub / City Guide Aggregator
**Researched:** 2026-01-16
**Overall Confidence:** HIGH

## Executive Summary

The transition from a static, manually updated directory to a dynamic AI-curated hub is the core evolution for VisitPune. This research confirms that a **"Human-in-the-Loop" (HITL)** architecture is the industry standard for maintaining high quality while scaling content volume.

The system utilizes an ingestion pipeline that feeds into a "Shadow" state (Review Queue), where AI performs heavy lifting (categorization, summarization, and scoring) and humans provide the final quality gate. This approach prioritizes **"Fresh and Curated"** value over simple data dumping, ensuring the platform remains Pune's most trusted source for what's happening now.

## Key Findings

### Recommended Stack
- **Ingestion:** Cheerio for static sites, Playwright for JS-heavy sources.
- **Intelligence:** OpenAI (Structured Outputs) for P0 extraction; Gemini Flash for cost-effective P1 summarization.
- **Backend:** Firebase (Firestore + Cloud Functions Gen 2 + Cloud Tasks) for event-driven, idempotent processing.
- **Frontend:** Next.js (Admin Dashboard for Review; ISR/Server Components for Public Feed).

### Expected Features
- **Table Stakes:** Review Queue Dashboard, One-click Approve/Reject, Manual Editor, Ingestion Pipeline.
- **Differentiators:** AI "Why it fits" rationale, Semantic Deduplication (clustering similar posts), Hybrid Ranking (Quality × Freshness).
- **Anti-Features:** Full auto-publish (risks brand trust), Infinite content aggregation (creates noise).

### Architecture Approach
A three-tier pipeline:
1. **Raw Ingestion:** Deterministic IDs ensure idempotency.
2. **AI Processor:** Triggered via Cloud Tasks to handle LLM latency and retries.
3. **Review Queue:** Real-time Firestore listeners allow admins to process 5-10 items per minute using AI confidence scores and rationales.

### Critical Pitfalls
1. **Scraper Rot:** Mitigate with health-check alerts and fallback AI extraction.
2. **AI Hallucinations:** Use strict Zod schema enforcement and source-grounding prompts.
3. **Reviewer Fatigue:** Use AI Triage to bubble up high-confidence "Signal" and auto-archive "Noise."

## Implications for Roadmap

### Phase 1: Foundation & Manual Guardrails
- **Goal:** Get data flowing into a private queue.
- **Delivers:** Basic scrapers, Admin Review UI, and "shadow" storage pattern.
- **Avoids:** Starting with public-facing automated feeds before the moderation UI is battle-tested.

### Phase 2: Intelligence & Curation
- **Goal:** Reduce admin effort via AI.
- **Delivers:** AI summarization, auto-categorization, and confidence scoring.
- **Implements:** The Cloud Tasks processing pipeline.

### Phase 3: Public Experience & Scale
- **Goal:** Launch the "Fresh" feed to users.
- **Delivers:** Hybrid Sorting (Q*F), Semantic Deduplication, and Daily Automated Sync.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Uses existing project technologies (Next.js/Firebase) + SOTA AI patterns. |
| Features | HIGH | Directly maps to "Curated" core value. |
| Architecture | HIGH | Standard HITL pattern; leverages robust Cloud Tasks for reliability. |
| Pitfalls | MEDIUM | Scraper maintenance is a persistent "Low Level" risk that requires operational discipline. |

## Gaps to Address
- **Source Selection:** Which specific Pune sources (Instagram handles, News sites) to target first? (Needs a content strategy pass).
- **Legal/Copyright:** Handling of scraped images and text summaries for external sources.

## Sources
- [FEATURES.md](/Users/deepaknaik/Downloads/1. AI Live/visit-pune/.planning/research/FEATURES.md)
- [STACK.md](/Users/deepaknaik/Downloads/1. AI Live/visit-pune/.planning/research/STACK.md)
- [ARCHITECTURE.md](/Users/deepaknaik/Downloads/1. AI Live/visit-pune/.planning/research/ARCHITECTURE.md)
- [PITFALLS.md](/Users/deepaknaik/Downloads/1. AI Live/visit-pune/.planning/research/PITFALLS.md)

---
*Research completed: 2026-01-16*
*Ready for roadmap: Yes*
