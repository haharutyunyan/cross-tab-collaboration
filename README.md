# Cross‑Tab Collaboration Dashboard (Next.js + TypeScript)

A real-time collaboration dashboard demonstrating cross-tab synchronization using react-broadcast-sync. Open multiple tabs to see users, a shared counter, chat with typing indicators and expiring messages, theme sync, and an activity feed stay in sync.

## Tech
- Next.js 15 (App Router), React 19, TypeScript
- react-broadcast-sync for cross-tab communication
- Tailwind CSS (Next 15 inline theme tokens)

## Features
- User presence across tabs (join/leave, last active timestamp)
- Shared counter synchronized across all tabs
  - Shows who last updated it and when
- Real-time chat
  - Typing indicators
  - Send messages with optional expiration (10s/30s/1m)
  - Delete your own messages (syncs across tabs)
- Theme sync (light/dark) across tabs
- Activity feed (join, leave, chat, delete, counter, theme, sync)
- Debouncing, cleanup on unload, and error handling
- Rehydration: new tabs request current state from existing ones

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open http://localhost:3000 in your browser. Open another tab with the same URL to see synchronization in action.

## Project Structure
- src/hooks/useCollaborativeSession.ts — core custom hook integrating react-broadcast-sync
- src/components/* — modular UI: UserList, CounterPanel, ChatPanel, ActivityFeed, ThemeToggle, CollabDashboard
- src/types/collab.ts — shared types
- src/utils/* — small helpers (id, time)

## Implementation Notes
- The hook uses a dedicated channel (collab-dashboard) with namespacing.
- Presence: tabs broadcast PRESENCE_HELLO/ BYE on mount/unload.
- Rehydration: new tabs send SYNC_REQUEST; existing tabs respond with SYNC_STATE snapshot.
- Counter: COUNTER_UPDATE includes lastUpdatedBy and lastUpdatedAt for attribution.
- Chat: CHAT_MESSAGE supports expiresAt; local timer prunes expired messages.
- Typing: TYPING events are debounced; indicators auto-expire after 3s of inactivity.
- Theme: THEME_SET broadcasts light/dark; CSS class toggles the variables.
- Activity feed aggregates recent actions (capped to last 50).

## Testing Tips
- Open 2–3 tabs to verify presence and activity.
- Try typing in one tab to see typing indicators in others.
- Send a message with an expiration; watch it disappear across tabs.
- Increment/decrement the counter in different tabs; see last actor attribution update.
- Toggle theme; all tabs should switch.
- Close a tab; remaining tabs should show a leave event.

## Production Considerations
- Validate message payloads more strictly in production.
- Consider permission rules for deletions.
- Persist state to localStorage or server if needed (this demo is in-memory across tabs only).

## License
MIT
