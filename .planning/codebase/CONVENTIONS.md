# Coding Conventions

**Analysis Date:** 2026-01-16

## Naming Patterns

**Files:**
- Components: PascalCase with descriptive names (e.g., `PlannerForm.tsx`, `ExploreClient.tsx`, `EventCard.tsx`)
- Pages: lowercase with descriptive names (e.g., `page.tsx`, `layout.tsx`)
- Actions: kebab-case with verb prefixes (e.g., `get-places.ts`, `plan-trip.ts`, `seed-places.ts`)
- Library files: kebab-case (e.g., `firebase.ts`, `gemini.ts`, `auth-context.tsx`)
- Types: singular lowercase (e.g., `types.ts`, `utils.ts`)

**Functions:**
- Async server actions: camelCase with descriptive verbs (e.g., `generateItinerary`, `fetchPlacesFromSerpApi`, `getPlaces`)
- React components: PascalCase (e.g., `Hero`, `Navbar`, `PlannerForm`)
- Utility functions: camelCase (e.g., `cn`, `inferCategory`, `sanitizeQuery`)
- Event handlers: camelCase with `handle` prefix (e.g., `handleSubmit`, `handleScroll`)

**Variables:**
- camelCase for local variables (e.g., `selectedVibe`, `isTransparent`, `statusMessage`)
- UPPER_SNAKE_CASE for constants (e.g., `API_KEY`, `FALLBACK_DATA`, `KEYWORD_CATEGORY_MAP`, `PLACE_CATEGORIES`)
- Destructured props use camelCase (e.g., `mapboxToken`, `selectedStopIndex`)

**Types:**
- PascalCase for interfaces and types (e.g., `Place`, `Itinerary`, `ItineraryStop`, `AuthContextType`)
- Type unions use PascalCase (e.g., `PlaceCategory`)
- Props interfaces follow pattern: `ComponentNameProps` (e.g., `PlannerFormProps`)

## Code Style

**Formatting:**
- No Prettier config detected - formatting appears manual
- Indentation: 4 spaces (visible in source files)
- Line length: No strict limit enforced, but typically under 120 characters
- Trailing commas: Not consistently used
- Semicolons: Required and used throughout

**Linting:**
- Tool: ESLint 9 with flat config format
- Config file: `eslint.config.mjs`
- Extends: `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`
- Run command: `npm run lint` (scans `.ts`, `.tsx`, `.js`, `.jsx` in `app/`)
- Fix command: `npm run lint:fix`
- Ignored directories: `.next/`, `out/`, `build/`, `next-env.d.ts`

## TypeScript Configuration

**Strict Mode:** Enabled (`"strict": true`)

**Compiler Options:**
- Target: ES2017
- Module: esnext with bundler resolution
- JSX: react-jsx (React 19 automatic runtime)
- Path aliases: `@/*` maps to project root
- No emit mode (Next.js handles compilation)

## Import Organization

**Order:**
1. Next.js framework imports (`next/...`)
2. React imports (`react`, `react-dom`)
3. Third-party libraries (`firebase`, `lucide-react`, `framer-motion`, `mapbox-gl`)
4. Local imports with `@/` alias (`@/app/...`)
5. Relative imports (`./ ...`)
6. CSS imports (e.g., `import "mapbox-gl/dist/mapbox-gl.css"`)

**Path Aliases:**
- `@/*` - Project root (configured in `tsconfig.json`)
- Used consistently: `@/app/lib/firebase`, `@/app/actions/get-places`, `@/app/components/ui/Navbar`

**ES Module Syntax:**
- All imports use ES6 `import` syntax
- Named imports preferred over default for utilities (e.g., `import { cn } from "@/app/lib/utils"`)
- Default exports for React components and pages

## Error Handling

**Patterns:**
- Try-catch blocks with error logging to console
- Server actions return `{ data?, error? }` objects for graceful degradation
- Example from `app/actions/get-places.ts`:
  ```typescript
  try {
      // ... logic
      return { data: places };
  } catch (error) {
      console.error("Firestore Fetch Error", error);
      return { error: "Failed to load places." };
  }
  ```
- Fallback data provided for external API failures (e.g., `FALLBACK_DATA` in `app/actions/seed-places.ts`)
- Client-side: `alert()` for user-facing errors (e.g., `app/components/features/PlannerForm.tsx`)
- Empty catch blocks avoid re-throwing: `catch { }` (e.g., JSON parsing in `app/actions/plan-trip.ts`)

**Validation:**
- Input sanitization functions for security (e.g., `sanitizeQuery` in `app/actions/classify-category.ts`)
- Type guards for AI responses (e.g., checking `Array.isArray(data?.stops)` before rendering)
- Early returns for missing required data (e.g., `if (!prompt) return { error: "..." }`)

## Logging

**Framework:** Console methods (standard)

**Patterns:**
- Development warnings: `console.warn()` for missing env vars (e.g., `app/lib/gemini.ts`)
- Error tracking: `console.error()` with descriptive labels (e.g., `"Firestore Fetch Error"`, `"Gemini API Error"`)
- Debug logging: Commented debug sections with delimiters:
  ```typescript
  console.log("--- DEBUG: Gemini Raw Response ---");
  console.log(responseText);
  console.log("----------------------------------");
  ```
- No production log filtering detected

## Comments

**When to Comment:**
- Complex business logic (e.g., keyword mapping in `app/lib/utils.ts`)
- Security-critical code (e.g., sanitization in `app/actions/classify-category.ts`)
- Temporary workarounds or known limitations (inline comments in code)
- Algorithm complexity notes (e.g., "Performance: O(m)" in `app/lib/utils.ts`)

**JSDoc/TSDoc:**
- Used for exported utility functions
- Example from `app/lib/utils.ts`:
  ```typescript
  /**
   * Infers a broad category from a search query using keyword matching.
   * Useful for tagging generic places data from external APIs.
   *
   * Performance: O(m) where m is the number of words in the query.
   * Uses a keyword map for efficient lookups instead of nested if statements.
   *
   * @param query The search query string
   * @returns A PlaceCategory ("history", "food", etc.)
   */
  ```
- Not consistently used across all functions
- Multi-line comments for rules/specs in AI prompts (e.g., `app/actions/plan-trip.ts`)

## React Patterns

**Component Structure:**
- Use `"use client"` directive for client components (required for hooks, interactivity)
- Use `"use server"` directive for server actions
- Functional components only (no class components)
- Props destructured in function signature when few, or via interface when complex

**State Management:**
- `useState` for local component state
- `useContext` for shared auth state (`app/lib/auth-context.tsx`)
- `useRef` for DOM references and interval IDs
- `useSyncExternalStore` for custom hooks (e.g., `app/hooks/useSavedEvent.ts`)

**Hooks:**
- Custom hooks prefixed with `use` (e.g., `useAuth`, `useSavedEvent`)
- `useEffect` cleanup returns unsubscribe function (e.g., `return unsubscribe;`)
- Dependency arrays always provided

**Styling:**
- Tailwind CSS utility classes (Tailwind v4)
- `cn()` helper from `app/lib/utils.ts` for conditional classes (uses `clsx` + `tailwind-merge`)
- Pattern: `className={cn("base classes", condition && "conditional", variable)}`
- No CSS modules or styled-components

## Function Design

**Size:**
- Server actions: 30-90 lines typical
- React components: 100-300 lines (larger components with complex UI)
- Utility functions: 10-30 lines
- No strict line limit enforced

**Parameters:**
- Server actions use `FormData` for form submissions
- React components receive props via typed interfaces
- Utility functions use typed parameters (e.g., `query: string`)
- Optional parameters marked with `?` (e.g., `vibe?: string`)

**Return Values:**
- Server actions: `Promise<{ data?: T; error?: string }>`
- React components: JSX.Element (implicit)
- Utility functions: Explicit return types (e.g., `string`, `PlaceCategory`)
- Async functions always return `Promise<T>`

## Module Design

**Exports:**
- Pages: default export for Next.js (e.g., `export default function Home()`)
- Components: named export matching filename (e.g., `export function Navbar()`)
- Actions: named export (e.g., `export async function getPlaces()`)
- Utilities: named exports (e.g., `export function cn()`, `export const PLACE_CATEGORIES`)
- Singletons: named exports for initialized instances (e.g., `export const auth`, `export const db`)

**Barrel Files:**
- Not used - direct imports from specific files preferred
- Types centralized in `app/lib/types.ts`

## Environment Variables

**Naming:**
- Public vars: `NEXT_PUBLIC_` prefix (e.g., `NEXT_PUBLIC_FIREBASE_API_KEY`)
- Server-only: No prefix (e.g., `GEMINI_API_KEY`, `SERPAPI_KEY`)

**Access:**
- Via `process.env.VAR_NAME`
- Validated at initialization with fallbacks or warnings

## Security Practices

**Input Sanitization:**
- Custom sanitization functions for user input (e.g., `sanitizeQuery` in `app/actions/classify-category.ts`)
- Removes control characters, escapes quotes, limits length
- Example:
  ```typescript
  function sanitizeQuery(query: string): string {
      const maxLength = 200;
      let sanitized = query.slice(0, maxLength);
      sanitized = sanitized.replace(/[\x00-\x1F\x7F-\x9F]/g, ' ');
      // ... more sanitization
      return sanitized;
  }
  ```

**Server Actions:**
- Marked with `"use server"` directive
- Authentication checks using `isAuthorizedAdmin()` (e.g., `app/actions/admin-cleanup.ts`)
- Firebase Admin SDK for backend operations
- `server-only` package imported where needed

---

*Convention analysis: 2026-01-16*
