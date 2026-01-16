# Codebase Structure

**Analysis Date:** 2026-01-16

## Directory Layout

```
visit-pune/
├── app/                    # Next.js App Router - all application code
│   ├── actions/           # Server Actions (RPC endpoints)
│   ├── admin/             # Admin dashboard pages and tools
│   ├── api/               # API route handlers
│   ├── components/        # React components (UI, features, events)
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Services, utilities, types, configs
│   ├── planner/           # AI itinerary planner page
│   ├── explore/           # Place discovery page
│   ├── events/            # Events listing page
│   ├── community/         # Community page
│   ├── layout.tsx         # Root layout with AuthProvider
│   ├── page.tsx           # Home page
│   ├── globals.css        # Global styles (Tailwind)
│   └── shared-metadata.ts # SEO metadata config
├── public/                # Static assets (images, icons)
│   └── vibes/            # Category vibe images
├── .planning/             # Planning and documentation
│   └── codebase/         # Architecture documentation
├── .qodo/                 # Qodo AI configuration
├── node_modules/          # Dependencies (not committed)
├── .next/                 # Next.js build output (not committed)
├── package.json           # NPM dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── next.config.ts         # Next.js configuration
├── tailwind.config.ts     # Tailwind CSS configuration (auto-generated)
├── postcss.config.mjs     # PostCSS configuration
├── firebase.json          # Firebase hosting/emulator config
├── firestore.rules        # Firestore security rules
├── firestore.indexes.json # Firestore composite indexes
├── apphosting.yaml        # Firebase App Hosting deployment config
├── .env                   # Environment variables (not committed)
├── .env.example           # Environment variable template
└── README.md              # Project documentation
```

## Directory Purposes

**app/**
- Purpose: All application source code
- Contains: Pages, components, actions, API routes, utilities
- Key files: `layout.tsx` (root layout), `page.tsx` (home page)

**app/actions/**
- Purpose: Server Actions for data fetching and mutations
- Contains: TypeScript files with "use server" directive
- Key files:
  - `plan-trip.ts`: AI itinerary generation
  - `get-places.ts`: Fetch places from Firestore
  - `get-events.ts`: Fetch events from SerpAPI
  - `get-firestore-events.ts`: Fetch events from Firestore
  - `admin-sync.ts`: Manually trigger event sync
  - `admin-manage-events.ts`: CRUD operations for events
  - `seed-places.ts`: Seed database with initial places
  - `import-tripadvisor.ts`: Import places from TripAdvisor

**app/admin/**
- Purpose: Protected admin dashboard pages
- Contains: Server and client components for database management
- Key files:
  - `page.tsx`: Admin dashboard home
  - `login/page.tsx`: Admin login page
  - `seed/page.tsx`: Database seeding UI
  - `migrate/page.tsx`: Schema migration tools
  - `events/page.tsx`: Event management interface
  - `import/page.tsx`: Data import tools

**app/api/**
- Purpose: HTTP API endpoints (REST-style route handlers)
- Contains: route.ts files for each endpoint
- Key files:
  - `auth/login/route.ts`: Create session cookie from Firebase ID token
  - `auth/logout/route.ts`: Clear session cookie
  - `cron/sync-events/route.ts`: Scheduled event synchronization

**app/components/**
- Purpose: Reusable React components
- Contains: UI, feature, and event components organized by category

**app/components/ui/**
- Purpose: Generic reusable UI components
- Contains: Navbar, Footer
- Key files:
  - `Navbar.tsx`: Site navigation with auth state
  - `Footer.tsx`: Site footer

**app/components/features/**
- Purpose: Feature-specific complex components
- Contains: Hero, VibeGrid, PlannerForm, ExploreClient, ItineraryMap
- Key files:
  - `Hero.tsx`: Home page hero section
  - `VibeGrid.tsx`: Category grid with vibe cards
  - `PlannerForm.tsx`: AI planner input form with result display
  - `ExploreClient.tsx`: Interactive place grid with filtering
  - `ItineraryMap.tsx`: Mapbox map with itinerary markers

**app/components/events/**
- Purpose: Event-specific components
- Contains: EventCard, EventsGrid
- Key files:
  - `EventCard.tsx`: Individual event card with bookmark functionality
  - `EventsGrid.tsx`: Grid of events with client-side search

**app/hooks/**
- Purpose: Custom React hooks for reusable logic
- Contains: Client-side hooks
- Key files:
  - `useSavedEvent.ts`: Local storage hook for saving events

**app/lib/**
- Purpose: Core business logic, services, utilities, type definitions
- Contains: Firebase clients, AI clients, services, types, utilities
- Key files:
  - `firebase.ts`: Client-side Firebase SDK initialization
  - `firebase-admin.ts`: Server-side Firebase Admin SDK initialization (server-only)
  - `gemini.ts`: Google Gemini AI client
  - `sync-service.ts`: Event synchronization business logic (server-only)
  - `auth-context.tsx`: React Context for authentication state
  - `types.ts`: TypeScript type definitions (Place, Itinerary, etc.)
  - `utils.ts`: Utility functions (cn for className merging)
  - `admin-config.ts`: Admin authorization configuration
  - `image-util.ts`: Image scraping and processing utilities

**app/planner/**
- Purpose: AI-powered trip planner page
- Contains: Page component that renders PlannerForm
- Key files: `page.tsx`

**app/explore/**
- Purpose: Browse places by category/vibe
- Contains: Server component with client-side interactivity
- Key files: `page.tsx`

**app/events/**
- Purpose: Upcoming events listing
- Contains: Server component that fetches and displays events
- Key files: `page.tsx`

**app/community/**
- Purpose: Community page (placeholder)
- Contains: Static page component
- Key files: `page.tsx`

**public/**
- Purpose: Static assets served at root path
- Contains: Images, icons, SVGs
- Key files:
  - `logo.png`: Site logo
  - `hero-bg.png`: Hero background image
  - `cubes.png`: Texture overlay pattern
  - `vibes/*`: Category vibe images (food.jpg, history.jpg, etc.)

**.planning/**
- Purpose: Project planning and architecture documentation
- Contains: Codebase analysis documents
- Key files: `codebase/ARCHITECTURE.md`, `codebase/STRUCTURE.md`

## Key File Locations

**Entry Points:**
- `app/layout.tsx`: Root layout, wraps all pages
- `app/page.tsx`: Home page at `/`
- `app/planner/page.tsx`: Planner page at `/planner`
- `app/explore/page.tsx`: Explore page at `/explore`

**Configuration:**
- `next.config.ts`: Next.js configuration (image domains)
- `tsconfig.json`: TypeScript configuration (path aliases)
- `package.json`: Dependencies and scripts
- `.env`: Environment variables (secrets, API keys)
- `firebase.json`: Firebase project configuration
- `firestore.rules`: Firestore security rules
- `apphosting.yaml`: Firebase App Hosting deployment config

**Core Logic:**
- `app/lib/firebase.ts`: Client Firebase initialization
- `app/lib/firebase-admin.ts`: Server Firebase initialization
- `app/lib/gemini.ts`: AI client
- `app/lib/sync-service.ts`: Event sync business logic
- `app/lib/types.ts`: Type definitions

**Testing:**
- No test files detected (testing framework not configured)

## Naming Conventions

**Files:**
- Page routes: `page.tsx` (Next.js convention)
- API routes: `route.ts` (Next.js convention)
- Components: PascalCase.tsx (e.g., `Hero.tsx`, `VibeGrid.tsx`)
- Actions: kebab-case.ts (e.g., `plan-trip.ts`, `get-places.ts`)
- Utilities: kebab-case.ts (e.g., `firebase-admin.ts`, `auth-context.tsx`)
- Types: `types.ts`

**Directories:**
- Route segments: kebab-case (e.g., `sync-events/`, `admin/`)
- Component folders: kebab-case or category name (e.g., `ui/`, `features/`)
- Special folders: Next.js conventions (e.g., `api/`, `app/`)

**Variables:**
- Components: PascalCase (e.g., `Hero`, `Navbar`)
- Functions: camelCase (e.g., `generateItinerary`, `getPlaces`)
- Constants: SCREAMING_SNAKE_CASE (e.g., `API_KEY`, `PLACE_CATEGORIES`)
- Types/Interfaces: PascalCase (e.g., `Place`, `Itinerary`)

**Path Aliases:**
- `@/*` maps to project root (e.g., `@/app/lib/firebase`)

## Where to Add New Code

**New Feature Page:**
- Primary code: `app/[feature-name]/page.tsx`
- Tests: No testing infrastructure currently exists

**New Component:**
- UI component: `app/components/ui/ComponentName.tsx`
- Feature component: `app/components/features/ComponentName.tsx`
- Domain component: `app/components/[domain]/ComponentName.tsx`

**New Server Action:**
- Implementation: `app/actions/action-name.ts`
- Mark with "use server" directive
- Return type: `Promise<{ data?: T; error?: string }>`

**New API Endpoint:**
- Implementation: `app/api/[route]/route.ts`
- Export named functions: GET, POST, PUT, DELETE
- Use NextRequest/NextResponse types

**New Utility Function:**
- Shared helpers: `app/lib/utils.ts`
- Service logic: `app/lib/[service-name].ts`
- Mark server-only utilities with `import "server-only"` at top

**New Type:**
- Core types: `app/lib/types.ts`
- Domain-specific types: Co-locate in action or component file

**New Hook:**
- Implementation: `app/hooks/useHookName.ts`
- Follow React hook naming (prefix with "use")

**New Admin Tool:**
- Page: `app/admin/[tool-name]/page.tsx`
- Supporting actions: `app/actions/admin-[tool-name].ts`

## Special Directories

**node_modules/**
- Purpose: NPM package dependencies
- Generated: Yes (by npm install)
- Committed: No (.gitignore)

**.next/**
- Purpose: Next.js build output and cache
- Generated: Yes (by next build / next dev)
- Committed: No (.gitignore)

**public/**
- Purpose: Static assets served from root
- Generated: No (manually managed)
- Committed: Yes
- Note: Files accessible at `https://domain.com/[filename]`

**.planning/**
- Purpose: Documentation and planning artifacts
- Generated: No (manually created by developers)
- Committed: Yes
- Note: Used by GSD commands for context

**.qodo/**
- Purpose: Qodo AI configuration and workflows
- Generated: Partially (by Qodo AI tools)
- Committed: Yes

**.env**
- Purpose: Environment variables and secrets
- Generated: No (manually created from .env.example)
- Committed: No (.gitignore)
- Note: Required for local development

**public/vibes/**
- Purpose: Category vibe images for VibeGrid
- Generated: No (manually uploaded)
- Committed: Yes
- Note: Referenced by VibeGrid component

---

*Structure analysis: 2026-01-16*
