# VisitPune

## What This Is

The definitive content hub for Pune — a curated, always-current resource for tourists and locals alike. Aggregates restaurants, events, news, and city updates from multiple sources (APIs, scraping, social feeds), uses AI to filter and rank content, with human review for quality control. Not a data dump, but an opinionated guide that says "here's what's actually worth knowing right now."

## Core Value

**Fresh and curated** — always up-to-date, always worth reading. If it's stale or noise, it doesn't belong here.

## Requirements

### Validated

- ✓ AI-powered trip planner using Gemini — existing
- ✓ Place exploration by category/vibes — existing
- ✓ Event listings synced from SerpAPI — existing
- ✓ Interactive maps with Mapbox — existing
- ✓ Firebase authentication for admin — existing
- ✓ Admin dashboard for content management — existing
- ✓ Firestore database for places and events — existing

### Active

- [ ] Restaurant/eatery data pipeline — import from Zomato, Google Places, comprehensive then filter
- [ ] AI-powered content curation — rank, categorize, summarize incoming content
- [ ] Admin review queue — AI suggests, human approves before publishing
- [ ] Content hub homepage — latest updates, category browsing, search
- [ ] News pipeline — scrape local news sites, blogs, filter and curate
- [ ] Social feed integration — Twitter/X, Instagram for Pune buzz
- [ ] Official sources integration — PMC, government portals for civic updates
- [ ] Daily automated sync — scheduled pipelines with review batches

### Out of Scope

- Conversational AI/chatbot interface — content hub is the core experience, not chat
- User-generated content/reviews — curation is editorial, not crowdsourced
- Booking/reservation features — discovery focus, not transactions
- Mobile app — web-first, responsive design covers mobile

## Context

**Existing codebase:**
- Next.js 16.1.1 with App Router, React 19
- Firebase (Firestore, Auth, Storage)
- Gemini AI for content generation
- SerpAPI for event discovery
- Mapbox for maps
- Tailwind CSS for styling
- Deployed on Firebase Hosting

**Current state:**
- AI trip planner works end-to-end
- Events sync from SerpAPI to Firestore
- Places seeded in database with categories
- Admin dashboard has seed, migrate, import tools
- Cron endpoint for scheduled syncs exists

**Technical debt (from codebase analysis):**
- No test suite
- Debug logs in production code
- Admin authorization client-side only
- Some env var inconsistencies

## Constraints

- **Tech stack**: Next.js + Firebase + Gemini — extend existing, don't replace
- **Data sources**: Must use publicly available APIs or legal scraping (respect robots.txt, rate limits)
- **Curation model**: AI + human review — never fully automated publishing
- **Cost**: Prefer free tiers where possible (Firebase, Gemini API quotas)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Food discovery before news | Restaurants are evergreen content, news pipeline is more complex | — Pending |
| Keep existing planner + events | Working features, build around them | — Pending |
| AI + human curation | Quality control without manual bottleneck | — Pending |
| Daily sync cadence | Balance freshness with review capacity | — Pending |
| Content hub over chatbot | Browsable, scannable experience for discovery | — Pending |

---
*Last updated: 2026-01-16 after initialization*
