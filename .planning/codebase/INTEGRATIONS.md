# External Integrations

**Analysis Date:** 2026-01-16

## APIs & External Services

**AI/ML Services:**
- Google Gemini AI - AI content generation and classification
  - SDK/Client: `@google/genai` (1.34.0)
  - Auth: `GEMINI_API_KEY`
  - Usage: Event description enrichment (`app/actions/import-tripadvisor.ts`), place categorization, content generation
  - Model: `gemini-2.0-flash` with JSON response mode
  - Implementation: `app/lib/gemini.ts`

**Search & Events Data:**
- SerpAPI - Google Events search API
  - SDK/Client: `serpapi` (2.2.1) and direct fetch to `https://serpapi.com/search.json`
  - Auth: `SERPAPI_KEY`
  - Usage: Event discovery for Pune (`app/lib/sync-service.ts`, `app/actions/get-events.ts`, `app/actions/seed-places.ts`)
  - Endpoint: Google Events engine with pagination support
  - Implementation: Fetches up to 100 events with batch processing and image optimization

**Mapping & Geolocation:**
- Mapbox - Interactive map rendering
  - SDK/Client: `mapbox-gl` (3.17.0), `react-map-gl` (8.1.0)
  - Auth: `NEXT_PUBLIC_MAPBOX_TOKEN`
  - Usage: Itinerary map visualization (`app/components/features/ItineraryMap.tsx`)
  - Fallback: `maplibre-gl` (5.15.0) available as open-source alternative

**Legacy/Unused:**
- ElevenLabs - Audio/TTS service
  - Auth: `ELEVENLABS_API_KEY` (configured but no implementation found)
  - Status: API key referenced in `.env.example` but not actively used

## Data Storage

**Databases:**
- Google Cloud Firestore - NoSQL document database
  - Connection: Configured via Firebase SDK environment variables
  - Client: `firebase/firestore` (client-side), `firebase-admin/firestore` (server-side)
  - Collections: `events`, `places`, `sync_logs`
  - Implementation:
    - Client: `app/lib/firebase.ts` - Exports `db` instance
    - Admin: `app/lib/firebase-admin.ts` - Exports `getAdminDb()` lazy getter
  - Credentials: Service account via `FB_PRIVATE_KEY` and `FB_CLIENT_EMAIL`

**File Storage:**
- Firebase Storage (Google Cloud Storage)
  - Connection: `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
  - Client: `firebase/storage` (client), `firebase-admin/storage` (server)
  - Usage: Event images uploaded to `event-images/{docId}.jpg` with public read access
  - Implementation:
    - Client: `app/lib/firebase.ts` - Exports `storage` instance
    - Admin: `app/lib/firebase-admin.ts` - Exports `getAdminStorage()`
  - Access: Public URLs via `https://storage.googleapis.com/{bucket}/event-images/{id}.jpg`

**Caching:**
- None - No dedicated caching layer detected

## Authentication & Identity

**Auth Provider:**
- Firebase Authentication
  - Implementation: Google OAuth 2.0 provider via `signInWithPopup`
  - Flow:
    1. Client-side popup authentication (`app/lib/auth-context.tsx`)
    2. ID token sent to `/api/auth/login` (`app/api/auth/login/route.ts`)
    3. Server verifies token and creates session cookie (5-day expiry)
    4. Authorization check against admin email whitelist (`deep.naik@gmail.com`)
  - Session: httpOnly cookies (`__session`) with secure flag in production
  - Logout: `/api/auth/logout` (`app/api/auth/logout/route.ts`) clears session cookie

## Monitoring & Observability

**Error Tracking:**
- None - No external error tracking service integrated

**Logs:**
- Console-based logging
- Firestore `sync_logs` collection tracks sync operations with status, stats, timestamps
- Implementation: `app/lib/sync-service.ts` logs all sync events
- Admin log viewer: `app/actions/get-logs.ts`

## CI/CD & Deployment

**Hosting:**
- Firebase Hosting (implied by `firebase.json` configuration)

**CI Pipeline:**
- None - No CI/CD configuration files detected

## Environment Configuration

**Required env vars:**

*Client-side (NEXT_PUBLIC_):*
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_MAPBOX_TOKEN`

*Server-side:*
- `GEMINI_API_KEY` - Google Gemini AI API key
- `SERPAPI_KEY` - SerpAPI search key
- `FB_PRIVATE_KEY` - Firebase Admin service account private key
- `FB_CLIENT_EMAIL` - Firebase Admin service account email
- `CRON_SECRET` - Bearer token for authenticated cron endpoint
- `ELEVENLABS_API_KEY` - (Optional) ElevenLabs API key

**Secrets location:**
- `.env` file in project root (not committed)
- `.env.example` provides template with all required keys

## Webhooks & Callbacks

**Incoming:**
- `/api/cron/sync-events` - Scheduled webhook for event synchronization
  - Auth: Bearer token via `Authorization` header (`CRON_SECRET`)
  - Method: GET
  - Response: JSON with sync stats
  - Implementation: `app/api/cron/sync-events/route.ts`
  - Trigger: External cron service (Firebase scheduled functions or similar)

**Outgoing:**
- None - Application does not send webhooks to external services

## Image Processing

**External Image Sources:**
- Google User Content (`lh3.googleusercontent.com`, `encrypted-tbn*.gstatic.com`)
- Firebase Storage (`firebasestorage.googleapis.com`, `storage.googleapis.com`)
- Next.js Image Optimization configured for these domains in `next.config.ts`

**Processing Pipeline:**
1. Scrape high-resolution `og:image` from event source URLs (`app/lib/image-util.ts` implied)
2. Fallback to SerpAPI `image` or `thumbnail` fields
3. Optimize Google image URLs with `=w1080-h1080` size parameters
4. Upload to Firebase Storage with public read access
5. Serve via `https://storage.googleapis.com/` direct URLs

---

*Integration audit: 2026-01-16*
