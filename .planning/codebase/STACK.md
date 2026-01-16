# Technology Stack

**Analysis Date:** 2026-01-16

## Languages

**Primary:**
- TypeScript 5.x - All application code, components, actions, API routes
- JavaScript (ES2017+) - Configuration files (`.mjs` configs)

**Secondary:**
- JSON - Configuration and data exchange format

## Runtime

**Environment:**
- Node.js 22.16.0

**Package Manager:**
- npm 11.7.0
- Lockfile: present (`package-lock.json`)

## Frameworks

**Core:**
- Next.js 16.1.1 - Full-stack React framework with App Router
- React 19.2.3 - UI library
- React DOM 19.2.3 - React renderer for web

**Testing:**
- Not detected - No test framework configured

**Build/Dev:**
- TypeScript 5.x - Type checking and compilation
- ESLint 9.x - Code linting with Next.js config
- PostCSS - CSS processing via `@tailwindcss/postcss`
- Tailwind CSS 4.x - Utility-first CSS framework

## Key Dependencies

**Critical:**
- `firebase` 12.7.0 - Client-side Firebase SDK (auth, firestore, storage)
- `firebase-admin` 13.6.0 - Server-side Firebase Admin SDK
- `@google/genai` 1.34.0 - Google Gemini AI SDK for content generation
- `next` 16.1.1 - Framework providing routing, SSR, API routes

**Infrastructure:**
- `server-only` 0.0.1 - Ensures server-only code isn't bundled for client
- `dotenv` 17.2.3 - Environment variable management

**Mapping & Location:**
- `mapbox-gl` 3.17.0 - Mapbox GL JS library for interactive maps
- `maplibre-gl` 5.15.0 - Open-source map rendering library
- `react-map-gl` 8.1.0 - React wrapper for Mapbox GL

**External Data:**
- `serpapi` 2.2.1 - SerpAPI client for Google Events search
- `chrono-node` 2.9.0 - Natural language date parsing

**UI & Utilities:**
- `framer-motion` 12.23.26 - Animation library
- `lucide-react` 0.562.0 - Icon library
- `clsx` 2.1.1 - Conditional className utility
- `tailwind-merge` 3.4.0 - Merges Tailwind classes intelligently

## Configuration

**Environment:**
- Configured via `.env` file (see `.env.example` for template)
- Required client vars (prefixed with `NEXT_PUBLIC_`):
  - `NEXT_PUBLIC_FIREBASE_API_KEY`
  - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
  - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
  - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
  - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
  - `NEXT_PUBLIC_FIREBASE_APP_ID`
  - `NEXT_PUBLIC_MAPBOX_TOKEN`
- Required server vars:
  - `GEMINI_API_KEY`
  - `SERPAPI_KEY`
  - `FB_PRIVATE_KEY`
  - `FB_CLIENT_EMAIL`
  - `CRON_SECRET`
  - `ELEVENLABS_API_KEY` (referenced but not actively used)

**Build:**
- `tsconfig.json` - TypeScript configuration (ES2017 target, ESNext modules, bundler resolution)
- `next.config.ts` - Next.js configuration for image optimization and remote patterns
- `eslint.config.mjs` - ESLint configuration using Next.js presets
- `postcss.config.mjs` - PostCSS configuration for Tailwind CSS
- `firebase.json` - Firebase project configuration for Firestore rules and indexes
- `firestore.indexes.json` - Firestore index definitions (currently empty)

## Platform Requirements

**Development:**
- Node.js 22.x or compatible
- npm 11.x
- Environment variables configured in `.env`

**Production:**
- Firebase Hosting or compatible Node.js hosting (Next.js SSR/SSG)
- Firestore database instance
- Firebase Storage bucket
- Firebase Authentication enabled
- External API keys configured (Gemini, SerpAPI, Mapbox)

---

*Stack analysis: 2026-01-16*
