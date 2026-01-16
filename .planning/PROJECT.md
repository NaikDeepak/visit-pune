# VisitPune

## What This Is

The definitive **tourist companion** for Pune. A modern, AI-powered alternative to government tourism sites, designed specifically for out-of-towners. It answers "How do I spend my 2 days in Pune?" with perfect itineraries, curated stays, and iconic food spots.

## Core Value

**"The Perfect Trip, Zero Stress."**
- **Opinionated:** Don't list 50 hotels; list the 3 best for a family.
- **AI-Personalized:** "I have 6 hours and kids" -> Here is your exact plan.
- **Modern:** Fast, mobile-first, visual (unlike clunky govt sites).

## Requirements

### Validated

- ✓ AI-powered trip planner using Gemini — existing (The Hero Feature)
- ✓ Place exploration by category/vibes — existing
- ✓ Event listings (Major cultural events only) — existing
- ✓ Interactive maps with Mapbox — existing
- ✓ Firebase authentication for admin — existing
- ✓ Admin dashboard for content management — existing
- ✓ Firestore database — existing

### Active

- [ ] **"Stay" Directory** — Curated list of hotels/homestays (Luxury, Heritage, Budget)
- [ ] **"Must Eat" Database** — Iconic Pune food (Misal, Bakery) vs just "Restaurants"
- [ ] **Itinerary Saver** — Save generated plans to user profile/local storage
- [ ] **Smart Content Pipeline** — Ingest data for tourist spots (timings, ticket prices)
- [ ] **Admin Curation** — Review queue for "Tourist Worthy" certification
- [ ] **Homepage Redesign** — Focus on "Plan your Trip" CTA

### Out of Scope

- **Local News Aggregation** — Tourists don't care about civic issues.
- **Daily "Gig" Events** — Small local bands/parties are for locals.
- **Real-time Traffic/Transit** — Use Google Maps for that.
- **Booking Engine** — We refer to partners/direct links, don't take money.
- **Mobile app** — web-first, responsive design covers mobile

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
