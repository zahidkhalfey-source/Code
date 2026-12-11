# Tabs (iPhone lists + reminders) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An Expo (React Native) iPhone app in `tabs-app/` with side-tab lists, sections, inline add with suggestions, swipe-delete, drag-reorder, full reminder features and Supabase-backed shared lists, buildable without a Mac.

**Architecture:** All domain logic lives in pure TypeScript modules under `src/model`, `src/reminders`, `src/sync` and is unit-tested with Jest. A Zustand store applies the same pure reducer locally (persisted to AsyncStorage) and queues ops for sync. UI (expo-router screens + components) is thin over the store. Supabase is optional: with no env config the app runs fully local.

**Tech Stack:** Expo SDK 58, TypeScript, expo-router, react-native-reanimated 4, react-native-gesture-handler, react-native-reorderable-list, zustand 5, @react-native-async-storage/async-storage, @supabase/supabase-js 2, expo-notifications, expo-location, expo-task-manager, fractional-indexing, jest-expo.

**Spec:** `docs/superpowers/specs/2026-12-11-tabs-lists-app-design.md`

## Global Constraints

- Expo managed workflow only; no `ios/` folder committed; native config via `app.json` plugins.
- Install deps with `npx expo install` so versions match SDK 58.
- App name "Tabs", bundle id `com.zahidk.tabs` (renameable), iOS only targeted.
- Runs with no Supabase env vars (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`) in local-only mode.
- Minimal typographic look: rows are `– text`, no checkboxes; light + dark.
- Soft deletes (`deletedAt`), last-write-wins per row by `updatedAt`.

## Review Focus

1. Completing a repeating item must advance its due date, not mark it done (test in Task 3 + Task 5).
2. Monthly repeat from Jan 31 → Feb 28/29, not Mar 3 (Task 3).
3. iOS allows max 20 monitored regions: geofence planner keeps the 20 nearest-due, never throws (Task 6).
4. Deleting a section must not orphan items invisibly: its items move to the list's unsectioned area (Task 5).
5. Offline edits then a stale remote row arriving: newer local `updatedAt` wins; remote delete of a row edited locally later keeps the local edit (Task 7).

---

### Task 1: Scaffold the Expo app

**Files:** Create `tabs-app/` via `npx create-expo-app@latest tabs-app --template blank-typescript`; Modify `tabs-app/app.json`, `tabs-app/package.json`; Create `tabs-app/jest.config.js`, `tabs-app/src/__tests__/smoke.test.ts`, `tabs-app/eas.json`.

- [ ] Scaffold; set `main: "expo-router/entry"`, add expo-router + all Tech Stack deps via `npx expo install`; dev deps `jest-expo jest @types/jest`.
- [ ] `app.json`: name Tabs, slug tabs, scheme tabs, ios.bundleIdentifier, userInterfaceStyle automatic, plugins expo-router, expo-notifications, expo-location (with `isIosBackgroundLocationEnabled: true` and usage strings), `ios.infoPlist.UIBackgroundModes: ["location"]`.
- [ ] `eas.json` with `development`, `preview`, `production` profiles; production `autoIncrement: true`.
- [ ] Scripts: `test: jest`, `typecheck: tsc --noEmit`. Smoke test `expect(1+1).toBe(2)`.
- [ ] Run `npm test && npm run typecheck && npx expo-doctor` → pass. Commit.

### Task 2: Domain types and ordering

**Files:** Create `src/model/types.ts`, `src/model/order.ts`, `src/model/__tests__/order.test.ts`.

**Interfaces — Produces:**
- Types `List`, `Section`, `Item`, `Repeat`, `LocationTrigger`, `Member`, `Priority` exactly as the spec's data model; ids are strings (`newId(): string`, uuid v4 via `expo-crypto` `randomUUID`).
- `Repeat = { freq: 'daily'|'weekly'|'monthly'|'yearly'; interval: number }`
- `keyAfter(prev: string|null): string`, `keyBetween(a: string|null, b: string|null): string`, `bySort<T extends {sort:string}>(a: T, b: T): number`, `moveKey(sortedKeys: string[], from: number, to: number): string` (new key for the moved element).

- [ ] Tests: `keyBetween(null,null)` sorts; 100 successive `keyAfter` keys are strictly increasing; `moveKey(['a0','a1','a2'],0,2)` > `'a2'`; `moveKey(...,2,0)` < `'a0'`.
- [ ] Implement with `fractional-indexing`. Run tests → pass. Commit.

### Task 3: Repeat rules and smart views

**Files:** Create `src/reminders/repeat.ts`, `src/model/smartViews.ts`, tests beside them.

**Interfaces — Produces:**
- `nextOccurrence(dueAt: number, rule: Repeat, now: number): number` — next occurrence strictly after both `dueAt` and `now`, local time, clamping day-of-month.
- `smartView(items: Item[], view: 'today'|'scheduled'|'flagged'|'completed', now: number): Item[]` — excludes deleted; today = not done and due ≤ end of local today (includes overdue); scheduled = not done with dueAt, sorted by dueAt; flagged = not done & flagged; completed = done sorted by doneAt desc.

- [ ] Tests: daily interval 2 from 9:00 Mon → Wed 9:00; monthly Jan 31 → Feb 28 (2027) and Feb 29 (2028); yearly Feb 29 → Feb 28; overdue weekly item 3 weeks old → first future week; local wall-clock hour preserved across DST (set `TZ=Europe/London` in jest config).
- [ ] Tests for smartView each view incl. overdue in today, deleted excluded.
- [ ] Implement; run → pass. Commit.

### Task 4: Suggestions

**Files:** Create `src/model/suggestions.ts`, test.

**Interfaces — Produces:** `type History = Record<string /*lowercased text*/, { text: string; count: number; lastUsed: number }>`; `recordUse(h: History, text: string, now: number): History`; `suggest(h: History, prefix: string, exclude: string[], limit = 5): string[]`.

- [ ] Tests: case-insensitive prefix ("a" → "Avocados","Apple"); ordered by count desc then lastUsed desc; empty/whitespace prefix → []; exact match of prefix excluded; texts in `exclude` (already in section) excluded; trims whitespace in recordUse.
- [ ] Implement; run → pass. Commit.

### Task 5: Reducer and store

**Files:** Create `src/store/ops.ts`, `src/store/reducer.ts`, `src/store/store.ts`, `src/store/__tests__/reducer.test.ts`.

**Interfaces — Produces:**
- `type Op` discriminated union: `upsertList`, `upsertSection`, `upsertItem` (each carries full row), `deleteRow {table, id, at}`.
- `type DB = { lists: Record<string,List>; sections: Record<string,Section>; items: Record<string,Item> }`
- `applyOp(db: DB, op: Op): DB` (pure, LWW by updatedAt).
- Action creators (pure, return `Op[]`): `addList(db,title,now)`, `addSection(db,listId,title,now)`, `addItem(db,{listId,sectionId,text,afterId?},now,userId)`, `updateItem(db,id,patch,now)`, `toggleDone(db,id,now)`, `deleteItem(db,id,now)` (also deletes subtasks), `deleteSection(db,id,now)`, `deleteList`, `moveItem(db,id,toSectionId,toIndex,now)`, `moveSection(db,id,toIndex,now)`, `moveList`.
- Store `useStore` (zustand + persist AsyncStorage key `tabs-db-v1`): `{ db, history, pending: Op[], userId, dispatch(ops: Op[]) }`; `dispatch` applies, appends to `pending`, records item text in `history`. Selectors `listsSorted`, `sectionsOf(listId)`, `itemsOf(listId, sectionId|null)` (excluding deleted & subtasks).
- First launch seeds a "Shopping" list (Fresh Produce / Pantry / Bakery & Dairy) and "Private".

- [ ] Tests: toggleDone on repeating item advances dueAt and stays undone; on plain item sets done+doneAt; toggling back clears doneAt; deleteSection moves items to sectionId null; deleteItem soft-deletes subtasks; moveItem across sections updates sectionId and sort ordering; applyOp ignores older updatedAt.
- [ ] Implement; run → pass. Commit.

### Task 6: Notifications and geofences

**Files:** Create `src/reminders/plan.ts` (pure), `src/reminders/notifications.ts`, `src/reminders/geofence.ts`, tests for plan.

**Interfaces — Produces:**
- `planNotifications(items: Item[], now: number, max = 60): {id: string; itemId: string; at: number; title: string; body: string}[]` — one per not-done, not-deleted item with dueAt > now, soonest first, capped (iOS cap 64).
- `planGeofences(items: Item[], max = 20): {identifier: string; latitude; longitude; radius; notifyOnEnter; notifyOnExit}[]` — items with location, not done; flagged first then nearest dueAt; capped.
- `syncNotifications(items)` — cancel all scheduled, schedule plan (expo-notifications date trigger). `syncGeofences(items)` — `Location.startGeofencingAsync(TASK, regions)`; task defined at module scope in `geofence.ts` posts an immediate local notification with the item text. Both no-op if permission not granted.
- `requestReminderPermissions(): Promise<{notifications: boolean; location: boolean}>`.

- [ ] Tests: done/deleted/past excluded; 25 geofence items → 20, flagged kept; cap respected; arrive vs leave flags map correctly.
- [ ] Implement; subscribe in root layout to store changes (debounced 1s) to call both syncs. Commit.

### Task 7: Supabase sync and sharing

**Files:** Create `supabase/schema.sql`, `src/sync/merge.ts`, `src/sync/client.ts`, `src/sync/sync.ts`, `src/sync/share.ts`, merge tests.

**Interfaces — Produces:**
- `schema.sql`: tables `lists, list_members(list_id,user_id,role,display_name), sections, items, invites(code,list_id,created_by,expires_at)` with snake_case columns mirroring types; RLS: member of list can select/insert/update rows of that list; owner can manage members; RPC `accept_invite(code text)` security definer inserts membership; RPC `invite_by_email(list_id, email)` creates invite and returns code; Realtime publication on lists/sections/items/list_members.
- `mergeRemote(db: DB, rows: {table, row}[]): DB` — via `applyOp`, LWW.
- `toRow/fromRow` camel↔snake mappers.
- `supabase` client or `null` when env missing (`isCloudEnabled()`).
- `startSync(store)`: on online+signed-in: push `pending` in order (upsert), clear on success; pull rows `updated_at > lastPulled`; subscribe Realtime → `mergeRemote`. Retries with backoff; offline leaves queue intact.
- `createShareLink(listId): Promise<string>` → `tabs://join/<code>`; `joinWithCode(code)`; `app/join/[code].tsx` route calls it.
- Auth: `signInWithApple()` (expo-apple-authentication → `signInWithIdToken`), `signInWithEmail(email)` magic link with redirect `tabs://auth`.

- [ ] Tests: remote older than local ignored; remote newer applied; remote delete older than local edit ignored; unknown table ignored; mapper round-trip.
- [ ] Implement; run → pass; typecheck. Commit.

### Task 8: Main screen UI

**Files:** Create `app/_layout.tsx`, `app/index.tsx`, `src/ui/theme.ts`, `src/ui/SideTabs.tsx`, `src/ui/ListPage.tsx`, `src/ui/SectionBlock.tsx`, `src/ui/ItemRow.tsx`, `src/ui/AddItemInput.tsx`, `src/ui/SuggestionPopup.tsx`, `src/ui/SmartViewPage.tsx`.

- [ ] `SideTabs`: vertical rail on left, rotated labels, smart views (Today/Scheduled/Flagged) then lists; active tab has accent mark; `+` at bottom prompts new list name; long-press tab → rename/delete/share menu.
- [ ] `ListPage`: wordmark "TABS · LIST", large title, `…` menu (Add section, Show completed, Reorder sections, Share, Rename), sections rendered with `SectionBlock`, unsectioned items first.
- [ ] `ItemRow`: `– text`, tap toggles done (fade + strike, layout animation removes), swipe-left delete (Gesture Handler `Swipeable`) with `LayoutAnimation`/Reanimated `Layout` closing gap; small due/flag/repeat/location/assignee indicators; tap on chevron area opens detail.
- [ ] Reorder: items via `react-native-reorderable-list` per section (long-press drag); "Reorder sections" mode shows headers only in a reorderable list.
- [ ] `AddItemInput` + `SuggestionPopup`: dark pill popup above keyboard listing `suggest()` results, `×` to dismiss; return key adds and keeps focus for next item.
- [ ] Verify: `npm run typecheck`; `npx expo export --platform ios` builds bundle without errors. Commit.

### Task 9: Item detail, account and sharing screens

**Files:** Create `app/item/[id].tsx` (form sheet), `app/settings.tsx`, `app/share/[listId].tsx`, `app/join/[code].tsx`, `src/ui/DatePickerRow.tsx`, `src/ui/LocationPicker.tsx`.

- [ ] Item sheet: text, notes, flag, priority segmented, due date/time (`@react-native-community/datetimepicker`), all-day, repeat picker (Never/Daily/Weekly/Monthly/Yearly/Every N…), location (use current location or search via `Location.geocodeAsync`, arrive/leave, radius 100/200/500 m), subtasks (add/toggle/delete), assignee (members of shared list), delete.
- [ ] Settings: sign in (Apple / email), signed-in state, cloud status, notification/location permission buttons.
- [ ] Share: list members, invite by email, copy/share link via `Share.share`.
- [ ] Verify typecheck + `expo export`. Commit.

### Task 10: Docs and handoff

**Files:** Create `tabs-app/README.md`.

- [ ] Write step-by-step: try in Expo Go (`npx expo start --tunnel`), create Supabase project + run `schema.sql` + set env, enable Apple sign-in, `eas build -p ios --profile production` + `eas submit` to TestFlight. Note which features need a dev/TestFlight build (background geofencing, Apple sign-in) vs work in Expo Go.
- [ ] Full run: `npm test && npm run typecheck && npx expo export --platform ios`. Commit and push.
