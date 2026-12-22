# Maintaining Allergy Check

## Where to start

| Change | Entry point | Regression to check |
| --- | --- | --- |
| Add a term | GROUPS, termsFor and findTerm in app.js | A true match, a similar word and a precautionary phrase |
| Change report text | renderReport and hitPills in app.js | Compare the screen and shared text, including an empty profile |
| Change storage | load, save and dayData in app.js | Read an older entry, reload offline and check retention |
| Change the app shell | sw.js and manifest.webmanifest | Update SHELL for new files and increment the CACHE version on every shell change |

The service worker caches a fixed list of app files. It leaves lookup requests, URLs with queries and third-party scripts alone. An upgrade removes older versioned caches for this scope. Legacy unscoped caches are left untouched to avoid deleting another installation’s data.

## Reproduce the checks

From the repository root, use Node.js 22 or newer for the dependency-free suite.

```sh
node --test tests/allergy.test.cjs
```

For a separate browser check, use a temporary Python environment. The test starts a loopback server and a fresh Chromium profile. It overwrites the two example screenshots in docs using fictional entries.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright
python -m playwright install chromium
python tests/mobile.py
```

Set CHROMIUM_PATH to use a compatible local executable. The test covers settings, three meals, an itch score, a negative vomiting entry, a report and offline reload at 390 × 844. It does not exercise a physical iPhone, the camera, external databases, real OCR or native sharing.

## Contributing

Open an issue with the browser version, steps, expected and actual output, and a made-up ingredient string. For example, use “Rice. May contain sesame.” with Sesame selected. Include the relevant screen and whether the browser was offline. Omit real records and photos. For a sensitive issue, use private vulnerability reporting if available. Do not post private details publicly.

For a pull request, add a failing example first. Keep word-list changes separate from layout changes. Include the test command and result. For a UI change include a synthetic screenshot. Before merging, review data handling, check the diff for personal content, update the cache version and run both checks. After deployment, open the app online, reopen offline and recheck a saved entry.

## Change record

- [Initial diary and label input](https://github.com/zahidkhalfey-source/Code/pull/2) introduced typed, barcode and photo entry.
- [Itch tracking](https://github.com/zahidkhalfey-source/Code/pull/3) added a six-point scale and weekly history.
- [Vomiting entries](https://github.com/zahidkhalfey-source/Code/pull/4) added meal context and an explicit negative entry.
- Current changes distinguish missing settings from unmatched text, preserve trace warnings in shared reports, ask before sharing and limit offline cache cleanup. Tests and synthetic screenshots accompany these changes.

## Roadmap

| Priority | Work | Acceptance check |
| --- | --- | --- |
| 1 | Improve handling of storage quota failures | Simulate a failed write and show an unsaved state until a successful retry |
| 2 | Test on iPhone Safari and Home Screen | Record iOS version, permission denial, offline reopen and share cancellation using sample data |
| 3 | Expand ambiguous label examples | Document both false positives and missed matches, with a regression case for each accepted change |
| 4 | Improve accessibility | Verify focus return from sheets, text enlargement and spoken announcements with VoiceOver |
| 5 | Collect independent feedback | Invite voluntary testing with made-up entries and publish only consented, anonymised findings |

These are proposed checks and features. No clinical validation or external adoption is claimed.
