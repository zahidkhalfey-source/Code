# Tabs — iPhone list + reminders app (design)

## Intent

Zahid wants an iPhone app with the calm, text-first look and fluid gestures
of a list app he saw in a short demo video, combined with the reminder and
shared-list features of Apple Reminders. It must be buildable without owning
a Mac: code is written here, compiled in the cloud (Expo EAS), installed via
TestFlight, and tried during development in Expo Go.

## Goals (v1)

- **Lists as vertical side tabs** on the left edge; tap to switch, `+` to add.
  Large list title at top, small app wordmark above it, `…` menu top right.
- **Sections** inside a list (bold headings). Items shown as `– text` rows.
- **Inline add**: tap under a section to type a new item; suggestions popup
  from previously used item texts (prefix match, most-used first).
- **Swipe to delete** an item, with the gap closing smoothly (layout animation).
- **Drag to reorder** sections and items (long-press then drag).
- **Tap to complete** an item; completed items hidden by default, toggle in `…`.
- **Item details**: notes, priority (none/low/med/high), flag, subtasks,
  due date/time, repeat (daily/weekly/monthly/yearly/custom interval),
  location reminder (arrive/leave a place), assignee (shared lists).
- **Smart views**: Today, Scheduled, Flagged, Completed (as fixed top tabs).
- **Notifications** for due reminders (local, rescheduled when repeating).
- **Location reminders** via geofencing (background location permission).
- **Shared lists**: invite by email or share link; live updates; each item
  records who added it; assign items to members.
- **Offline first**: local store is the source of truth for the UI; changes
  queue and sync to the server when online.

## Non-goals (v1)

Widgets, Siri/Shortcuts, Apple Watch, iPad layout, Android polish, import from
Apple Reminders, attachments/images.

## Anti-goals

- Must not feel like a generic to-do template: keep the minimal typographic
  look (no checkboxes cluttering rows, no heavy cards).
- Must not copy the video app's name, branding or exact visual identity —
  same ideas, its own look.
- Must not lose data when offline or on conflict.

## Constraints

- No Mac: Expo managed workflow only, no hand-edited native projects. Any
  native capability must come from Expo modules or config plugins.
- Apple Developer account ($99/yr) needed for TestFlight; free Expo + Supabase
  tiers.
- Lives in `tabs-app/` in this repo, alongside the existing `allergy-checker/`.

## Approaches considered

1. **Expo / React Native + Supabase (chosen).** Cloud builds, Expo Go for fast
   iteration, full control of design; sharing via Supabase instead of iCloud.
2. Native Swift built on GitHub Actions macOS runners: iCloud sharing like
   Apple's, but no simulator and 10–20 min feedback loops.
3. Home-screen web app: no Mac or fee, but weak notifications, no geofencing
   or widgets — fails "everything Reminders does".

## Decided "how"

- Expo SDK (latest), TypeScript, expo-router.
- Reanimated + Gesture Handler for swipe/drag/animations.
- Local store: Zustand state persisted to AsyncStorage, with a pending-ops
  queue for sync. (Builder's call: SQLite later if data volume demands.)
- Supabase: auth (Sign in with Apple + email magic link), Postgres tables
  `lists`, `list_members`, `sections`, `items`, `invites`, row-level security
  so only members see a list; Realtime subscriptions for live updates.
- expo-notifications for due reminders; expo-location + expo-task-manager
  for geofences.
- Working name "Tabs" (renameable).

## Data model (sketch)

- `List { id, title, color, sort, ownerId, updatedAt }`
- `ListMember { listId, userId, role: owner|editor, displayName }`
- `Section { id, listId, title, sort, updatedAt }`
- `Item { id, listId, sectionId|null, parentId|null (subtask), text, notes,
  done, doneAt, priority, flagged, dueAt|null, allDay, repeat|null,
  location { lat, lng, radius, trigger: arrive|leave, label }|null,
  assigneeId|null, createdBy, sort, updatedAt, deletedAt|null }`
- Conflict rule: last-write-wins per row by `updatedAt`; deletes are soft.

## Left to the builder

Exact colours/typography (minimal, light + dark), suggestion ranking details,
sort-key scheme (fractional indexing recommended), repeat-rule edge cases,
how the app runs with no Supabase configured (should work fully local-only).
