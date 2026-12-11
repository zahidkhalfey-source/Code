# Tabs — lists and reminders for iPhone

A calm, text-first list app with side tabs, sections, suggestions as you type, swipe gestures and drag to reorder, plus
the reminder and sharing features of Apple Reminders.

## What it does

| | |
|---|---|
| **Lists** | Vertical tabs on the left. `+` adds a list. Long-press a tab to rename, share, move or delete it. |
| **Sections** | `•••` → Add section. Tap a heading to rename or delete it. Long-press a heading to reorder sections. |
| **Items** | Tap the faint `–` under a section to type. Suggestions from things you've added before appear underneath. |
| **Gestures** | Swipe right = done (or "next" for repeating items). Swipe left = delete. Long-press and drag to move an item, including into another section. |
| **Details** | Tap an item: notes, flag, priority, date & time, all-day, repeat, location (arrive/leave), subtasks, section, assignee. |
| **Smart views** | Today (includes overdue), Scheduled (grouped by day), Flagged. `•••` → Show completed. |
| **Reminders** | Notification at the due time. Repeats move to the next date when completed. Jan 31 monthly goes Feb 28 → Mar 31. |
| **Location** | Notification when you arrive at or leave a place (up to 20 places at a time, an iOS limit). |
| **Shared lists** | Sign in, then `•••` → Share list → invite by Messages/Mail/WhatsApp. Changes appear live on everyone's phone. |
| **Offline** | Everything works offline; changes upload when you're back online. |

Without the online setup (step 2 below) the app works fully on one phone; only sharing and sync are off.

---

## Getting it onto your iPhone

You need:
- An **Apple Developer account** ($99/year): <https://developer.apple.com/programs/>
- A free **Expo account**: <https://expo.dev/signup>
- A free **Supabase account** (only for shared lists): <https://supabase.com>

### 1. Connect GitHub to Expo (once)

1. On expo.dev, open **Account settings → Access tokens → Create token**. Copy it.
2. On GitHub, in this repository: **Settings → Secrets and variables → Actions → New repository secret**.
   Name: `EXPO_TOKEN`, value: the token.

### 2. Set up shared lists (optional, ~10 minutes)

1. In Supabase, **New project**. Wait for it to start.
2. **SQL Editor → New query**, paste everything from [`supabase/schema.sql`](supabase/schema.sql), press **Run**.
3. **Authentication → Email templates**: in both *Magic link* and *Confirm signup*, add the line `Your code: {{ .Token }}` (the app signs in with this 6-digit code).
4. (For Sign in with Apple) **Authentication → Sign In / Providers → Apple**: turn it on and put `com.zahidk.tabs` in *Client IDs*.
5. **Project settings → API**: copy the *Project URL* and the *anon public* key.
6. On expo.dev, open the **tabs** project (it appears after your first build) → **Environment variables**, add for
   *production*:
   - `EXPO_PUBLIC_SUPABASE_URL` = the Project URL
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = the anon key

   (The anon key is designed to be public; the database rules in `schema.sql` keep each person's lists private.)

### 3. Let the build create Apple certificates without a Mac (once)

In App Store Connect: **Users and Access → Integrations → App Store Connect API → +**, role *Admin*. Download the `.p8`
file. Then add these GitHub secrets:

| Secret | Value |
|---|---|
| `ASC_API_KEY_P8` | the whole contents of the `.p8` file |
| `ASC_KEY_ID` | the Key ID shown next to the key |
| `ASC_ISSUER_ID` | the Issuer ID shown above the keys |
| `APPLE_TEAM_ID` | your Team ID from developer.apple.com → Membership |

Also create the app record: App Store Connect → **Apps → + → New App**, bundle ID `com.zahidk.tabs`.

### 4. Build

GitHub → **Actions → Build Tabs iPhone app → Run workflow**. The build runs on Expo's Macs (about 15–25 minutes) and is
sent to TestFlight. Install **TestFlight** from the App Store on your iPhone and the app appears there.

If the first build stops at Apple credentials, open the build on expo.dev: it says exactly what's missing. Running
`npx eas-cli build -p ios` once from any computer (Windows is fine) will also walk you through it interactively.

---

## Trying changes quickly (needs any computer — Windows, Mac or Linux)

```bash
cd tabs-app
npm install
npx expo start --go --tunnel
```

Scan the QR code with the iPhone camera to open it in the **Expo Go** app. Notifications, swipes and drag work in Expo
Go; background location reminders and Sign in with Apple need the real (TestFlight) build. To test Supabase locally,
put the two `EXPO_PUBLIC_SUPABASE_…` values in a `.env` file in `tabs-app/`.

## For developers

```bash
npm test            # unit tests (repeat rules, smart views, store, sync, drag logic)
npm run typecheck
npm run lint
```

- `src/model` — types, ordering keys, repeat rules, smart views, suggestions (pure, tested)
- `src/store` — actions (pure, tested) + persisted Zustand store with an upload queue
- `src/reminders` — notification & geofence planning (tested) and the iOS calls
- `src/sync` — Supabase client, push/pull/realtime sync, sign-in, invites
- `src/ui`, `src/app` — screens (expo-router)

Sync rule: every row has `updatedAt`; the newest write wins, deletes are soft (`deletedAt`). Clients pull rows by the
server's own change time (`server_at`), so a phone with a wrong clock can't hide its changes.
