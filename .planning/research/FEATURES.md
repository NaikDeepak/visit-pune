# Feature Research: AI-Curated + Human-Reviewed Content Feeds

**Domain:** Local Content Hub / City Guide Aggregator
**Researched:** 2026-01-16
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users/Admins Expect These)

Features required for a functional "Human-in-the-loop" (HITL) system.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Ingestion Pipeline** | Need data to curate. | MEDIUM | Connectors for Instagram/X/Local News APIs via basic scrapers or official APIs. |
| **Review Queue Dashboard** | Central place for admins to see pending items. | MEDIUM | List view with pagination, basic filters (Source, Category), and status (Pending/Approved/Rejected). |
| **One-Click Actions** | Speed is critical for manual review. | LOW | "Approve" (publish) and "Reject" (archive) buttons clearly visible on each item. |
| **Basic Content Editor** | AI/Scrapers make mistakes. | MEDIUM | Form to manually fix titles, dates, or descriptions before publishing. |
| **Freshness-First Feed** | Users expect "what's happening now." | LOW | Simple `publishedAt` descending sort for the public view. |

### Differentiators (Competitive Advantage)

Features that fulfill the "Fresh and Curated" promise of VisitPune.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **AI "Why it fits" Snippet** | Helps reviewer decide in < 2 seconds. | MEDIUM | LLM generates a 1-sentence rationale (e.g., "Trending cafe with 50+ mentions this week"). |
| **Confidence Scoring** | Prioritizes the review queue. | MEDIUM | AI assigns 0-100 score based on source reliability and content relevance. |
| **Semantic Deduplication** | Prevents "Data Dump" feeling. | HIGH | AI identifies that 5 news articles are about the same event and groups them. |
| **AI Auto-Summary/Vibe** | Consistent tone across sources. | MEDIUM | LLM rewrites messy scraped text into "VisitPune Brand Voice." |
| **Hybrid Sorting (Q*F)** | Quality * Freshness algorithm. | MEDIUM | Public feed uses a decay function so high-quality "staples" stay visible but "new" items bubble up. |
| **Content Health Monitor** | Keeps data accurate. | HIGH | Periodic AI check if an event is cancelled or a venue is closed (link checking). |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **Full Auto-Publish** | "Scale without staff." | Risks brand reputation with hallucinations or spam. | "Shadow Publish": Visible only via direct link/search until reviewed. |
| **Infinite Content Aggregation** | "More is better." | Dilutes the "Curated" value; becomes a noisy "Data Dump." | Hard cap on daily "Featured" items; aggressive filtering at ingestion. |
| **User-Generated Direct Publish** | Community engagement. | Pune-specific spam/promotions are common. | Community submissions go to the same AI-Reviewer queue. |

## Feature Dependencies

```
[Ingestion Pipeline]
    └──requires──> [Review Queue Dashboard]
                       └──requires──> [One-Click Actions]

[AI "Why it fits"] ──enhances──> [Review Queue Dashboard]

[Confidence Scoring] ──enables──> [High-Confidence Auto-Queueing]

[Hybrid Sorting] ──requires──> [Quality Scoring]
```

### Dependency Notes

- **Ingestion requires Review Queue:** Without a queue, ingested data has nowhere to go but a raw database.
- **AI Rationale enhances Review Dashboard:** It moves the reviewer from "Reading" to "Scanning," increasing throughput by 3-5x.
- **Hybrid Sorting requires Quality Scoring:** You cannot balance freshness against quality if you don't have a numerical representation of "quality" (AI score + Reviewer "Star" rating).

## MVP Definition (v1)

### Launch With (v1) - "Manual Guardrails"
*Focus on the workflow foundation.*

- [ ] **Basic Scraper (1-2 sources)** — Prove ingestion works.
- [ ] **Admin Review Queue** — Basic list of "Incoming" items.
- [ ] **Approve/Reject Workflow** — Move items from "Incoming" to "Public" Firestore collection.
- [ ] **Manual Editor** — Allow fixing typos before publish.
- [ ] **Simple Public Feed** — Sorted by date.

### Add After Validation (v1.x) - "AI Efficiency"
*Focus on reducing admin effort.*

- [ ] **AI Categorization** — Auto-tag items (Cafe, Event, Trek).
- [ ] **Confidence-Based Sorting in Admin UI** — Show "Best" matches at the top of the queue.
- [ ] **AI-Generated Rationale** — "Why this item was picked."
- [ ] **Quality Markers** — Reviewers can mark items as "Featured."

### Future Consideration (v2+) - "Proactive Curation"
*Focus on scale and intelligence.*

- [ ] **Semantic Deduplication** — Cluster similar news/posts.
- [ ] **Trend Detection** — Alert admins when a specific keyword is spiking in Pune.
- [ ] **Auto-Archive** — Remove expired events automatically.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Review Queue Dashboard | HIGH | MEDIUM | P1 |
| Basic Scrapers | HIGH | MEDIUM | P1 |
| AI Categorization | MEDIUM | LOW (Prompting) | P1 |
| Confidence Scoring | MEDIUM | MEDIUM | P2 |
| AI "Why it fits" | HIGH | LOW (Prompting) | P2 |
| Hybrid Sorting (Q*F) | HIGH | HIGH | P2 |
| Semantic Deduplication | MEDIUM | HIGH | P3 |

## Sources

### Industry Patterns (HIGH Confidence)
- **Content Moderation UI Best Practices:** Verified via patterns used by platforms like Buffer and Hootsuite for social curation.
- **Human-in-the-loop (HITL):** Standard AI architectural pattern for high-accuracy domains (Medical, Local News, Legal).
- **Algorithmic Feeds:** Concepts from Hacker News (gravity decay) and Reddit (hot sort) adapted for quality.

### Web Discovery (MEDIUM Confidence)
- [Content Moderation 101](https://www.moderationapi.com/blog/content-moderation-ui-ux-best-practices) - UI patterns for review queues.
- [AI in Curation](https://www.contentgrip.com/ai-content-curation-tools/) - Ecosystem survey of AI curation tools 2025.

---
*Feature research for: VisitPune Content Engine*
*Researched: 2026-01-16*
