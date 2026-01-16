# Architecture

**Analysis Date:** 2026-01-16

## Pattern Overview

**Overall:** Next.js App Router with Server Actions

**Key Characteristics:**
- Server-first architecture with React Server Components
- Server Actions for data mutations
- Client components for interactivity (explicit "use client" directive)
- Firebase Admin SDK for server-side operations
- Firebase Client SDK for client-side authentication
- Clear separation between client and server code using "server-only" package

## Layers

**Presentation Layer:**
- Purpose: UI rendering and user interaction
- Location: `app/components/`
- Contains: React components (Server and Client)
- Depends on: Actions layer, lib utilities, Next.js primitives
- Used by: Page routes
- Structure:
  - `app/components/ui/` - Reusable UI components (Navbar, Footer)
  - `app/components/features/` - Feature-specific components (Hero, VibeGrid, PlannerForm, ExploreClient, ItineraryMap)
  - `app/components/events/` - Event-specific components (EventCard, EventsGrid)

**Routing Layer:**
- Purpose: Define application routes and handle requests
- Location: `app/` (Next.js App Router convention)
- Contains: page.tsx files and API route.ts files
- Depends on: Components, Actions, API handlers
- Used by: Next.js routing system
- Routes:
  - `/` - Home page with hero and vibe grid
  - `/planner` - AI itinerary planner
  - `/explore` - Browse places by category
  - `/events` - Upcoming events listing
  - `/community` - Community page
  - `/admin/*` - Admin dashboard (seed, migrate, events, import)
  - `/api/auth/*` - Authentication endpoints
  - `/api/cron/*` - Scheduled tasks

**Actions Layer:**
- Purpose: Server-side business logic and data operations
- Location: `app/actions/`
- Contains: Server Actions (marked with "use server")
- Depends on: lib layer, Firebase, external APIs
- Used by: Client components, page components
- Key actions:
  - `plan-trip.ts` - Generate AI itineraries via Gemini
  - `get-places.ts` - Fetch places from Firestore
  - `get-events.ts` - Fetch events from SerpAPI
  - `get-firestore-events.ts` - Fetch events from Firestore
  - `admin-*.ts` - Admin operations (cleanup, sync, manage)
  - `seed-places.ts` - Database seeding
  - `import-tripadvisor.ts` - Import external data

**Services Layer:**
- Purpose: Core business logic, integrations, utilities
- Location: `app/lib/`
- Contains: Service modules, type definitions, SDK configurations
- Depends on: External SDKs (Firebase, Gemini, SerpAPI)
- Used by: Actions, API routes, components
- Key modules:
  - `firebase.ts` - Client-side Firebase initialization
  - `firebase-admin.ts` - Server-side Firebase Admin initialization (marked "server-only")
  - `gemini.ts` - Google Gemini AI client
  - `sync-service.ts` - Event synchronization service (marked "server-only")
  - `auth-context.tsx` - Client-side authentication context
  - `types.ts` - TypeScript type definitions
  - `utils.ts` - Utility functions
  - `admin-config.ts` - Admin authorization config

**API Layer:**
- Purpose: HTTP endpoints for external integrations and client interactions
- Location: `app/api/`
- Contains: Next.js Route Handlers
- Depends on: Services, Firebase Admin
- Used by: Client components, external services (cron)
- Endpoints:
  - `POST /api/auth/login` - Create session cookie from Firebase ID token
  - `POST /api/auth/logout` - Clear session cookie
  - `GET /api/cron/sync-events` - Scheduled event sync (protected by Bearer token)

**Data Layer:**
- Purpose: Data persistence and external data sources
- Location: Firebase Firestore, Firebase Storage, External APIs
- Contains: Collections, documents, images
- Depends on: Firebase infrastructure, SerpAPI, Google Maps
- Used by: Services, Actions
- Collections:
  - `places` - Tourist places with location, category, ratings
  - `events` - Upcoming events with dates, venues, images
  - `sync_logs` - Event synchronization audit logs

## Data Flow

**AI Itinerary Generation:**

1. User submits form in `PlannerForm.tsx` (client component)
2. Form data sent to `generateItinerary` server action (`app/actions/plan-trip.ts`)
3. Server action constructs prompt and calls Gemini API (`app/lib/gemini.ts`)
4. Gemini returns JSON itinerary with places and stops
5. Server action validates and returns structured Itinerary object
6. Client component receives data and renders ItineraryMap

**Place Discovery:**

1. User navigates to `/explore?vibe=food`
2. Server component (`app/explore/page.tsx`) extracts vibe from searchParams
3. Calls `getPlaces(vibe)` server action during RSC render
4. Action queries Firestore with category filter
5. Places array returned and passed to `ExploreClient` as props
6. Client component handles filtering and interactive grid

**Event Synchronization (Cron):**

1. External cron service sends GET to `/api/cron/sync-events` with Bearer token
2. Route handler validates CRON_SECRET
3. Calls `syncEventsService` from `app/lib/sync-service.ts`
4. Service fetches events from SerpAPI (paginated)
5. Service scrapes high-res images from event URLs
6. Service uploads images to Firebase Storage
7. Service writes event documents to Firestore with batch operations
8. Service deletes past events in batches (500 at a time)
9. Service logs sync stats to `sync_logs` collection
10. Route handler returns success response with stats

**Authentication:**

1. User clicks "Sign in with Google" in client component
2. `signInWithGoogle` from `auth-context.tsx` triggers Firebase popup
3. After successful Firebase auth, client obtains ID token
4. Client sends ID token to `POST /api/auth/login`
5. API route verifies token with Firebase Admin SDK
6. API route checks email against authorized admin list (`admin-config.ts`)
7. API route creates session cookie (5 day expiry)
8. Session cookie stored as httpOnly, secure cookie
9. `onAuthStateChanged` listener updates client-side auth state

**State Management:**
- Server state: React Server Components (automatic)
- Client state: React hooks (useState, useEffect)
- Auth state: Context API (`AuthContext` in `app/lib/auth-context.tsx`)
- Form state: FormData with progressive enhancement

## Key Abstractions

**Server Actions:**
- Purpose: Type-safe RPC between client and server
- Examples: `app/actions/plan-trip.ts`, `app/actions/get-places.ts`, `app/actions/get-events.ts`
- Pattern: Async functions marked with "use server", returning `{ data?, error? }` objects

**TypeScript Interfaces:**
- Purpose: Enforce data contracts across layers
- Examples: `Place`, `Itinerary`, `ItineraryStop`, `EventData`, `FirestoreEventDoc`
- Pattern: Defined in `app/lib/types.ts` and action files, exported for reuse

**Firebase Initialization:**
- Purpose: Singleton pattern for Firebase clients
- Examples: `app/lib/firebase.ts` (client), `app/lib/firebase-admin.ts` (server)
- Pattern: Check if app already initialized with `getApps()` before calling `initializeApp()`

**Admin-only Services:**
- Purpose: Server-side operations that must never run on client
- Examples: `app/lib/firebase-admin.ts`, `app/lib/sync-service.ts`
- Pattern: Import `"server-only"` at top of file, export lazy getter functions

**Context Providers:**
- Purpose: Share global state across client component tree
- Examples: `AuthProvider` in `app/lib/auth-context.tsx`
- Pattern: Create context with createContext, wrap tree in layout, access with useContext hook

## Entry Points

**Client Entry:**
- Location: `app/layout.tsx`
- Triggers: Browser navigation
- Responsibilities: Renders root HTML structure, applies global styles, wraps app in AuthProvider

**Server Entry (Development):**
- Location: `next dev` command
- Triggers: Developer runs npm run dev
- Responsibilities: Starts Next.js development server on port 3000

**Server Entry (Production):**
- Location: `next start` after `next build`
- Triggers: Deployed to Firebase App Hosting
- Responsibilities: Serves optimized production build

**API Entry Points:**
- Location: `app/api/*/route.ts` files
- Triggers: HTTP requests matching route patterns
- Responsibilities: Handle auth, cron, diagnostics

**Admin Dashboard Entry:**
- Location: `app/admin/page.tsx`
- Triggers: User navigates to `/admin/*`
- Responsibilities: Provides UI for seeding, migration, event management

## Error Handling

**Strategy:** Graceful degradation with fallback data

**Patterns:**
- Server Actions return `{ data?, error? }` objects instead of throwing
- Client components check for error property and display error UI
- API routes catch errors and return appropriate HTTP status codes (400, 401, 500)
- Firebase SDK errors logged to console with context
- SerpAPI failures fall back to static FALLBACK_EVENTS array
- Missing environment variables log warnings but allow build to succeed (with degraded functionality)
- Image upload failures fall back to original external URLs

## Cross-Cutting Concerns

**Logging:**
- Console.log/error/warn for development
- Structured logs written to Firestore `sync_logs` collection for cron operations
- Error context includes operation name, relevant IDs, and error messages

**Validation:**
- TypeScript type checking at compile time
- Runtime validation in Server Actions (check for missing required fields)
- Firebase Admin SDK validates ID tokens before creating session cookies
- URL validation before scraping images (try/catch around fetch)

**Authentication:**
- Client-side: Firebase Authentication with Google OAuth provider
- Server-side: Session cookies created from verified ID tokens
- Authorization: Email whitelist check in `isAuthorizedAdmin` function
- Protected routes: Admin pages check auth state, API routes validate Bearer token or session cookie

---

*Architecture analysis: 2026-01-16*
