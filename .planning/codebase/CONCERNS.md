# Codebase Concerns

**Analysis Date:** 2026-01-16

## Tech Debt

**Environment Variable Management:**
- Issue: Inconsistent approach to missing environment variables - some throw errors, some use fallback values, some use dummy values
- Files:
  - `app/lib/gemini.ts` - uses 'dummy-key' fallback when GEMINI_API_KEY missing
  - `app/lib/firebase-admin.ts` - throws error for missing FB_PRIVATE_KEY
  - `app/actions/plan-trip.ts` - uses debug logging for Gemini responses (lines 62-64)
  - `app/actions/import-tripadvisor.ts` - uses wrong env var name (process.env.API_KEY instead of GEMINI_API_KEY on line 8)
- Impact: Production deployments may partially work with missing keys, leading to silent failures and confusing error messages for AI features
- Fix approach: Implement consistent env validation at startup, throw early if critical keys are missing, remove dummy fallbacks

**Admin Authorization Duplicated:**
- Issue: Admin email hardcoded in two separate locations with different implementations
- Files:
  - `app/lib/admin-config.ts` - defines ADMIN_EMAILS array with "deep.naik@gmail.com"
  - `app/lib/auth-context.tsx` - hardcodes same email on line 74: `const isAdmin = user?.email === "deep.naik@gmail.com"`
- Impact: Authorization logic is inconsistent between client and server, changes require updating multiple files
- Fix approach: Centralize admin check to use ADMIN_CONFIG.isAuthorizedAdmin() everywhere, remove hardcoded email from auth-context.tsx

**Missing Server-Side Middleware:**
- Issue: Admin layout references non-existent 'proxy.ts' middleware as "PRIMARY security layer" (line 17)
- Files: `app/admin/layout.tsx`
- Impact: Admin routes rely solely on client-side auth checks, no actual server-side middleware exists to block unauthorized API calls
- Fix approach: Implement Next.js middleware.ts at project root to validate Firebase auth tokens server-side for /admin/* routes

**Debug Console Logs in Production Code:**
- Issue: Multiple debug console.log statements left in production paths
- Files:
  - `app/actions/plan-trip.ts` - lines 62-64 (always logs raw Gemini response)
  - `app/actions/migrate-categories.ts` - lines 36, 46, 61, 67, 72
  - `app/lib/sync-service.ts` - commented debug logs on lines 221, 289, 295
- Impact: Sensitive AI responses and migration details exposed in production logs, performance overhead
- Fix approach: Remove all debug logs or wrap in NODE_ENV === 'development' checks, implement proper structured logging

**Image Processing Without Error Recovery:**
- Issue: Image upload to Firebase Storage can fail silently, leaving events with broken image URLs
- Files: `app/lib/sync-service.ts` - uploadImageToStorage returns null on failure (lines 98-100)
- Impact: Events may display without images if external image fetch fails or storage upload fails
- Fix approach: Implement retry logic with exponential backoff, maintain fallback URLs, add monitoring for image upload failures

**Client SDK Used in Server Actions:**
- Issue: Firebase client SDK (firebase/firestore) used in server action instead of admin SDK
- Files: `app/actions/migrate-categories.ts` - imports from 'firebase/firestore' (lines 3-4) in a "use server" function
- Impact: Violates security rules, requires exposing Firestore to client, can't use admin privileges
- Fix approach: Refactor to use firebase-admin SDK consistently for all server actions

## Known Bugs

**Infinite Loop Risk in Event Sync:**
- Symptoms: Sync service can reach MAX_LOOPS limit (20 iterations × 500 docs = 10,000 deletions) and still leave past events
- Files: `app/lib/sync-service.ts` - lines 163-179
- Trigger: Large number of past events (>10,000) in database
- Workaround: Warning logged but sync continues, leaving stale data

**HTTP Images Silently Dropped:**
- Symptoms: Events with HTTP (non-HTTPS) thumbnail URLs display generic fallback image
- Files: `app/components/events/EventCard.tsx` - lines 17-21
- Trigger: External sources provide HTTP image URLs
- Workaround: Hardcoded Unsplash fallback used, original image lost

**Wrong Environment Variable Name:**
- Symptoms: TripAdvisor import feature will fail to initialize Gemini AI
- Files: `app/actions/import-tripadvisor.ts` - line 8 uses process.env.API_KEY instead of GEMINI_API_KEY
- Trigger: Attempting to import TripAdvisor JSON data via admin panel
- Workaround: None - feature is broken

**Mapbox Token Missing from Planner:**
- Symptoms: Map component receives wrong environment variable name
- Files: `app/planner/page.tsx` - line 28 passes process.env.MAPBOX_TOKEN (non-public var) instead of NEXT_PUBLIC_MAPBOX_TOKEN
- Trigger: Loading planner page shows "Mapbox Token Missing" error
- Workaround: Component falls back to process.env.NEXT_PUBLIC_MAPBOX_TOKEN internally (line 57 in ItineraryMap.tsx)

## Security Considerations

**Admin Authorization Client-Side Only:**
- Risk: No server-side validation for admin routes and actions
- Files:
  - `app/admin/layout.tsx` - client component with useEffect redirect (lines 14-22)
  - All files in `app/actions/admin-*.ts` - no admin validation before executing
- Current mitigation: Firebase Auth token validation in API routes
- Recommendations: Add server-side middleware to validate admin status before rendering admin pages, verify admin role in all admin server actions

**Firebase Private Key in Environment Variables:**
- Risk: Private key stored as multiline string in .env file with escape sequences
- Files: `app/lib/firebase-admin.ts` - lines 15-17
- Current mitigation: .env files in .gitignore
- Recommendations: Use Google Cloud Secret Manager or similar service, implement key rotation policy

**CRON Endpoint Authentication:**
- Risk: CRON secret checked but error reveals configuration state
- Files: `app/api/cron/sync-events/route.ts` - lines 8-11
- Current mitigation: Bearer token authentication
- Recommendations: Return generic "Unauthorized" for both missing and invalid secrets to avoid leaking configuration state

**Hardcoded Admin Email:**
- Risk: Single point of failure for admin access, no role management
- Files: `app/lib/admin-config.ts`, `app/lib/auth-context.tsx`
- Current mitigation: Google account authentication required
- Recommendations: Implement role-based access control (RBAC) in Firestore, support multiple admin levels

**No Rate Limiting:**
- Risk: AI endpoints (generateItinerary, classifyQuery) can be abused
- Files: `app/actions/plan-trip.ts`, `app/actions/classify-category.ts`
- Current mitigation: None detected
- Recommendations: Implement rate limiting per IP/user for AI endpoints, add request quotas

## Performance Bottlenecks

**Batch Read Without Pagination:**
- Problem: db.getAll() fetches all event snapshots in memory at once
- Files: `app/lib/sync-service.ts` - line 200 (getAll with up to 100 documents)
- Cause: Batch optimization trades memory for speed, but doesn't scale beyond LIMIT
- Improvement path: Use cursor-based pagination for sync process, process in smaller chunks

**Serial Image Scraping:**
- Problem: High-resolution image fetching happens sequentially during sync with 3s timeout each
- Files: `app/lib/sync-service.ts` - CONCURRENCY_LIMIT of 5 (line 206), `app/lib/image-util.ts` - 3s timeout per fetch (line 17)
- Cause: Scraping external websites for og:image tags is slow, especially with timeouts
- Improvement path: Increase concurrency limit beyond 5, implement caching layer for scraped images, make image scraping async/background job

**Firestore Composite Index Missing:**
- Problem: Query requires composite index on (isActive, isSponsored, startDate, documentId)
- Files: `app/actions/get-firestore-events.ts` - lines 62-66
- Cause: Complex ordering for pagination with cursor
- Improvement path: Create composite index in Firebase console, documented in firestore.indexes.json

**Client-Side Firestore SDK in Server Actions:**
- Problem: Using client SDK adds unnecessary bundle size and slower connection initialization
- Files: `app/actions/migrate-categories.ts`
- Cause: Imported firebase/firestore instead of firebase-admin
- Improvement path: Migrate to admin SDK for all server-side operations

## Fragile Areas

**Event Sync Date Parsing:**
- Files: `app/lib/sync-service.ts` - lines 264-283
- Why fragile: Relies on chrono-node to parse ambiguous dates like "Jan 14" without year, defaults to tomorrow if parsing fails
- Safe modification: Always test with various date formats from SerpApi, add explicit year handling
- Test coverage: None detected - no test files in app directory

**Cursor Encoding/Decoding:**
- Files: `app/actions/get-firestore-events.ts` - encodeCursor (lines 22-32), decodeCursor (lines 37-54)
- Why fragile: Base64 encoding of composite cursor with isSponsored boolean, timestamp, and document ID - any schema change breaks pagination
- Safe modification: Version the cursor format, add migration logic for old cursors
- Test coverage: None detected

**Gemini JSON Parsing:**
- Files: `app/actions/plan-trip.ts` - lines 66-79
- Why fragile: Assumes AI returns valid JSON, handles array vs object but not other edge cases
- Safe modification: Add schema validation with Zod, provide better error messages
- Test coverage: None detected

**Firebase Admin Singleton:**
- Files: `app/lib/firebase-admin.ts` - lines 9-34
- Why fragile: Singleton pattern with lazy initialization, throws if FB_PRIVATE_KEY missing on first call
- Safe modification: Initialize during app startup to fail fast, add healthcheck endpoint
- Test coverage: None detected

## Scaling Limits

**SerpApi Pagination Cap:**
- Current capacity: 100 events per sync (hardcoded LIMIT on line 114)
- Limit: SerpApi results exhausted or 150 offset reached (line 147)
- Scaling path: Increase LIMIT and adjust MAX offset, but requires higher SerpApi tier

**Firestore Batch Write Limit:**
- Current capacity: Single batch commit for all events (line 339)
- Limit: Firestore batch write limit is 500 operations
- Scaling path: Chunk batch writes if results exceed 500 events

**Concurrent Image Processing:**
- Current capacity: CONCURRENCY_LIMIT = 5 simultaneous image fetches (line 206)
- Limit: Too high may cause memory issues or rate limiting from external sites
- Scaling path: Move to background job queue (Cloud Tasks, Bull), separate image processing from sync

**Client-Side Event Storage:**
- Current capacity: localStorage used for saved events
- Limit: 5-10MB localStorage limit varies by browser
- Scaling path: Migrate saved events to Firestore user collection, sync across devices

## Dependencies at Risk

**@google/genai package:**
- Risk: Newly released SDK (v1.34.0), frequent breaking changes in early versions
- Impact: AI features (trip planner, category classification, TripAdvisor import) all break
- Migration plan: Pin version strictly, monitor changelog, consider fallback to REST API

**chrono-node:**
- Risk: Last major update 2023, date parsing library with edge cases
- Impact: Event sync may skip or mislabel events with unparseable dates
- Migration plan: Add explicit date validation, consider switching to date-fns/parse with custom formats

**Next.js 16.1.1:**
- Risk: Very recent version (released late 2024), may have undiscovered bugs
- Impact: Build failures, runtime errors, middleware changes
- Migration plan: Stay on current version until 16.x stabilizes, avoid canary features

**React 19.2.3:**
- Risk: React 19 just released, ecosystem catching up
- Impact: Some third-party libraries may not support React 19 yet
- Migration plan: Already on React 19, monitor compatibility issues with framer-motion, mapbox-gl

## Missing Critical Features

**No Test Suite:**
- Problem: Zero test files in app directory, only dependencies have tests
- Blocks: Safe refactoring, confidence in deployments, catching regressions
- Priority: High - especially for fragile areas like date parsing, cursor pagination, AI JSON parsing

**No Error Monitoring:**
- Problem: Console.error calls but no external error tracking (Sentry, etc.)
- Blocks: Detecting production issues, understanding user impact
- Priority: High - blind to production failures

**No Database Migrations:**
- Problem: Manual migration scripts (migrate-categories.ts) run through admin UI
- Blocks: Reproducible deployments, rollback capability, migration history
- Priority: Medium - current scale is small but will become critical

**No API Response Validation:**
- Problem: SerpApi and Gemini responses used without schema validation
- Blocks: Reliable error handling, API contract enforcement
- Priority: Medium - silent failures when APIs change response format

**No Caching Layer:**
- Problem: Every request hits Firestore or external APIs directly
- Blocks: Reducing costs, improving response times, handling traffic spikes
- Priority: Medium - acceptable for current scale

## Test Coverage Gaps

**Untested: Event Sync Service:**
- What's not tested: Date parsing logic, image scraping, batch write operations, cleanup pagination
- Files: `app/lib/sync-service.ts`
- Risk: Most complex business logic in codebase with multiple failure modes
- Priority: High

**Untested: Cursor Pagination:**
- What's not tested: Encoding/decoding, edge cases (empty results, invalid cursors)
- Files: `app/actions/get-firestore-events.ts`
- Risk: Breaking changes to cursor format brick all event pagination
- Priority: High

**Untested: AI Response Parsing:**
- What's not tested: Invalid JSON handling, array vs object responses, missing fields
- Files: `app/actions/plan-trip.ts`, `app/actions/classify-category.ts`, `app/actions/import-tripadvisor.ts`
- Risk: User-facing features fail with cryptic errors
- Priority: High

**Untested: Admin Authorization:**
- What's not tested: Email validation, role checking, server-side enforcement
- Files: `app/lib/admin-config.ts`, `app/lib/auth-context.tsx`
- Risk: Security vulnerabilities, unauthorized access
- Priority: Critical

**Untested: Image Upload and Fallback Logic:**
- What's not tested: Storage upload failures, HTTP image handling, scraping timeouts
- Files: `app/lib/image-util.ts`, `app/lib/sync-service.ts`, `app/components/events/EventCard.tsx`
- Risk: Events display without images, silent failures
- Priority: Medium

---

*Concerns audit: 2026-01-16*
