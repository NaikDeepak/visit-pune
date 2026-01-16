# Phase 2: Curation Engine - Research

**Researched:** 2026-01-16
**Domain:** Admin Dashboards / HITL (Human-In-The-Loop) / Drag-and-Drop
**Confidence:** HIGH

## Summary

Phase 2 focuses on turning raw scraped data into high-quality curated content. The standard approach for this in 2026 is a **Kanban-to-Modal workflow**. The board provides the "macro" view of the pipeline volume, while the modal provides the "micro" focus for high-fidelity editing.

**Primary recommendation:** Use `@dnd-kit` for the board logic and `shadcn/ui` (Radix) for the editing modals. Do not attempt to build a custom drag-and-drop implementation, as cross-column movement with keyboard accessibility is notoriously difficult to get right.

## Standard Stack

The established libraries for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@dnd-kit/core` | ^6.0.0 | Drag & Drop | Modular, lightweight, and handles multiple containers natively. |
| `@dnd-kit/sortable`| ^8.0.0 | Sortable Lists | Specifically built for the "Card in Column" pattern. |
| `react-hook-form` | ^7.50+ | Form State | Performance-optimized for large modals with many fields. |
| `zod` | ^3.24+ | Schema Validation| Type-safe validation that integrates with both forms and Firestore. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `shadcn/ui` | 2026-stable| Component Library| For Dialog (Modals), Badges (AI Score), and Cards. |
| `lucide-react` | ^0.400+ | Icons | Standard visual language for admin actions. |

**Installation:**
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities react-hook-form @hookform/resolvers zod
```

## Architecture Patterns

### Recommended Project Structure
```
app/admin/curation/
├── _components/
│   ├── board-column.tsx   # Droppable container
│   ├── board-card.tsx     # Draggable item + AI metadata
│   ├── curation-modal.tsx # The high-fidelity editor
│   └── kanban-board.tsx   # Orchestrator
├── _actions/
│   └── curate.ts          # Server actions for status/edits
└── page.tsx               # Data fetching (Firestore)
```

### Pattern 1: Multiple Sortable Lists (The Kanban)
**What:** Using `DndContext` with `onDragOver` and `onDragEnd` to move items between state-based arrays (Pending, Approved, Rejected).
**When to use:** When moving items between logical states (CUR-02).
**Example:**
```typescript
// Use the 'move' helper from dnd-kit for clean state transitions
const handleDragOver = (event: DragOverEvent) => {
  const { active, over } = event;
  const overId = over?.id;

  if (!overId || active.id === overId) return;

  // Move between columns logic here
};
```

### Anti-Patterns to Avoid
- **Real-time card jumping:** Avoid auto-sorting the board while an admin is looking at it. If new items arrive, show a "New items available" toast instead of injecting them into the current view.
- **Global Form State:** Don't lift the modal's form state to the board level. Keep the `CurationModal` self-contained with its own `useForm` instance to avoid board-wide re-renders during typing.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Drag Physics | Custom mouse events | `@dnd-kit` | Handles sensors (touch/mouse/keyboard) and collision detection. |
| Form Validation | Manual if/else | `zod` | Provides single source of truth for both Client and Server types. |
| Modal Transitions| CSS animations | `shadcn/ui` (Radix) | Handles focus trapping and ARIA roles for accessibility. |

## Common Pitfalls

### Pitfall 1: Ghost Cards
**What goes wrong:** After moving a card, it disappears or flickers.
**How to avoid:** Use `useTransition` from React 19 to wrap the state update in the Server Action. Ensure the `id` used by dnd-kit matches the Firestore document ID exactly.

### Pitfall 2: Stale AI Rationale
**What goes wrong:** Editing the description makes the AI "Why it fits" rationale look outdated or incorrect.
**How to avoid:** Clear the rationale or mark it as "Stale" if the user makes significant edits to the original text.

## Code Examples

### AI Confidence Badge (CUR-04)
```tsx
const ConfidenceBadge = ({ score }: { score: number }) => {
  const color = score > 80 ? "bg-green-100 text-green-800" :
                score > 50 ? "bg-yellow-100 text-yellow-800" :
                "bg-red-100 text-red-800";

  return (
    <Badge className={cn("font-mono", color)}>
      {score}% Match
    </Badge>
  );
};
```

## State of the Art (2026)

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `react-beautiful-dnd` | `dnd-kit` | 2023-2024 | Better performance, standard for Next.js 14+ |
| Manual Refresh | Server Actions | Next.js 14 | Eliminates client-side `useEffect` for data fetching. |
| Client Validation | Cross-boundary Zod | 2025 | Share the same schema for UI, API, and Database. |

## Open Questions

1. **Collaborative Locking**: If two admins open the same modal, who wins?
   - *Recommendation:* For this phase, assume single-admin or "last write wins". If needed later, add a `lockedBy` field in Firestore.
2. **Bulk Actions**: Does the admin need to approve 50 items at once?
   - *Recommendation:* Start with single-card moves (CUR-02) as requested. Add bulk checkboxes in Phase 3 if volume is high.

## Sources

### Primary (HIGH confidence)
- [@dnd-kit documentation](https://dndkit.com) - Multi-container sortable guides.
- [Shadcn/UI Patterns](https://ui.shadcn.com) - Data table and form integration.
- [React 19 Server Actions](https://react.dev) - Optimistic UI updates.

### Secondary (MEDIUM confidence)
- [Firebase Firestore Best Practices 2025] - Indexing for filtered curation queues.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH
- Architecture: HIGH
- Pitfalls: MEDIUM (Specific to Firestore latency)

**Research date:** 2026-01-16
**Valid until:** 2026-04-16
