# Testing Patterns

**Analysis Date:** 2026-01-16

## Test Framework

**Runner:**
- Not configured - no test framework detected
- No `jest.config.*`, `vitest.config.*`, or `playwright.config.*` files found
- No test files (`*.test.*`, `*.spec.*`) present in codebase

**Assertion Library:**
- Not applicable

**Run Commands:**
```bash
# No test commands defined in package.json
npm run dev              # Development server
npm run build            # Production build
npm run start            # Start production server
npm run lint             # ESLint check
npm run typecheck        # TypeScript type checking
npm run check            # Combined typecheck + lint
```

## Test File Organization

**Location:**
- No tests present

**Naming:**
- Not applicable

**Structure:**
- Not applicable

## Quality Assurance Approach

**Current Strategy:**
This codebase uses **type checking and linting** as the primary quality assurance mechanism instead of automated tests:

1. **TypeScript Strict Mode** (`tsconfig.json`):
   - `"strict": true` enforces type safety
   - Catches type errors at compile time
   - Command: `npm run typecheck`

2. **ESLint** (`eslint.config.mjs`):
   - Next.js recommended rules
   - TypeScript integration
   - Command: `npm run lint`

3. **Pre-build Validation** (`package.json`):
   - `prebuild` script runs `npm run check` before builds
   - Combines typecheck + lint for CI/CD safety

**Manual Testing:**
- Development workflow relies on manual browser testing
- Next.js dev server provides hot reload for rapid iteration
- No automated test coverage

## Test Structure

**Not applicable** - No test framework configured.

## Mocking

**Not applicable** - No test framework configured.

## Fixtures and Factories

**Fallback Data Pattern:**

While not test fixtures, the codebase uses **fallback data** for development and resilience:

```typescript
// app/actions/seed-places.ts
const FALLBACK_DATA = [
    {
        id: "shaniwar-wada",
        name: "Shaniwar Wada",
        description: "18th-century fortification...",
        location: { lat: 18.5204, lng: 73.8567, address: "Shaniwar Peth, Pune" },
        rating: 4.4,
        reviews: 25000,
        estimated_time: "1.5 hours"
    },
    // ... more places
];
```

**Location:**
- Inline within server action files (e.g., `app/actions/seed-places.ts`)
- Used when external API keys are missing or API calls fail

## Coverage

**Requirements:** None enforced

**Current Coverage:** 0% (no tests)

**View Coverage:**
```bash
# Not applicable
```

## Test Types

**Unit Tests:**
- Not implemented

**Integration Tests:**
- Not implemented

**E2E Tests:**
- Not implemented

## Recommendations for Future Testing

**If tests are added in the future, consider:**

1. **Vitest** for unit/integration tests (fast, ESM-native, works well with Next.js)
2. **Playwright** for E2E tests (official Next.js recommendation)
3. **React Testing Library** for component tests

**High-value test targets:**

- **Server Actions** (`app/actions/`):
  - Test `generateItinerary` with various prompts
  - Test `getPlaces` with different filters
  - Test `classifyQuery` sanitization logic
  - Mock Firebase and external APIs

- **Utility Functions** (`app/lib/utils.ts`):
  - Test `inferCategory` keyword matching
  - Test `cn` class merging
  - Test `sanitizeQuery` security filtering

- **Components** (`app/components/`):
  - Test form submissions in `PlannerForm`
  - Test navigation state in `Navbar`
  - Test event filtering in `ExploreClient`

**Example test structure** (if implemented):

```typescript
// app/lib/__tests__/utils.test.ts
import { describe, it, expect } from 'vitest';
import { inferCategory } from '../utils';

describe('inferCategory', () => {
  it('should classify food-related queries', () => {
    expect(inferCategory('best restaurants in pune')).toBe('food');
    expect(inferCategory('misal pav places')).toBe('food');
  });

  it('should classify history-related queries', () => {
    expect(inferCategory('forts near pune')).toBe('history');
    expect(inferCategory('shaniwar wada')).toBe('history');
  });

  it('should return general for unknown queries', () => {
    expect(inferCategory('random search')).toBe('general');
  });
});
```

## Current Validation Methods

**Instead of automated tests, the codebase uses:**

1. **TypeScript Type Safety:**
   - Interfaces enforce data structure (e.g., `Place`, `Itinerary`)
   - Compile-time error detection

2. **Runtime Validation:**
   - Input sanitization (`sanitizeQuery` function)
   - Array checks before mapping (e.g., `if (!Array.isArray(data?.stops))`)
   - Type guards for AI responses

3. **Error Boundaries:**
   - Try-catch blocks in all server actions
   - Fallback data for external API failures
   - User-facing error messages

4. **Development Tools:**
   - Console logging for debugging
   - Next.js dev server error overlays
   - Browser DevTools for manual inspection

---

*Testing analysis: 2026-01-16*
