# Ops Board

Real-time order operations dashboard (TypeScript + React + Redux Toolkit), built
incrementally across a multi-round agentic-coding session. This is the assembled,
working version with every feature wired together and the planted bugs fixed.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts: `npm run build`, `npm run preview`, `npx vitest run` (tests).

## Features included

- Virtualized order list (react-window) over a simulated live WebSocket feed
- Optimistic status mutations with version-guarded server reconciliation
- Filter + debounced search
- Bulk selection and bulk status actions (selection keyed by order id)
- Order detail side panel (async fetch, version-keyed LRU cache, cancel-on-switch,
  live-field reconciliation)
- Undo / redo of status edits (current-version base, status-based safety check)
- Field-level merge for concurrent edits (status / total / assignee), inline base,
  same-field conflict rejection
- Multi-user presence ("who's viewing / editing"), authoritative per-user state
  with a derived per-order index and TTL prune
- Soft edit locks (owner-checked acquire/release, renew-aware sweep, lock badge,
  edit disabled when another user holds the lock)

## Layout

- `src/store` - Redux store + ordersSlice (optimistic core)
- `src/sync` - SyncClient + mock server/feed
- `src/hooks` - orders selectors, sync, visible-id derivation
- `src/components` - list, row, filter bar, bulk bar, undo bar
- `src/selection`, `src/bulk`, `src/detail`, `src/history`, `src/merge`,
  `src/presence`, `src/locks` - feature modules
