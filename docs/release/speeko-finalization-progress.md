# Speeko — Finalization checkpoint

**Start time:** 2026-11-24 15:37:00 +05:30
**Scope:** `SPEEKO_FINALIZATION_MASTER_EXECUTION_PROMPT.md` (Phases 0–13). This file is the single resumable checkpoint for this run. Prior history is preserved in `docs/design/speeko-all-phases-progress.md`, `docs/design/ui-rescue-audit.md` and `docs/design/implementation-notes.md`.

## Live baseline (Phase 0 — inspected, not assumed)

| Item | Live result |
|---|---|
| Repository root | `C:\duo` |
| Branch / tracking | `main...origin/main`, no ahead/behind marker |
| HEAD | `cf9f126 feat(mascot): free animated vector fox across web and mobile` |
| Staged | none (`git diff --cached --stat` empty) |
| Changed paths | 48 total = 42 modified tracked + 6 untracked (`git status --short --branch`) |
| Modified tracked (42) | README.md; api `account.ts`, `social.ts`; mobile `__tests__/fox.test.tsx`, `app/{account,habits,learn,practice,shop}.tsx`, `app/lesson/[courseId]/[lessonId].tsx`, `app/path/[courseId].tsx`, `components/{AppNav,ExerciseBody,Fox,Tactile}.tsx`, `lib/theme.ts`; web `app/globals.css`, `app/layout.tsx`, `app/learn/LearnClient.tsx`, `app/learn/[courseId]/page.tsx`, `components/{AppHeader,AuthForm,Fox}.tsx`, `components/lesson/{AudioPrompt,ExerciseBody,LessonPlayer}.tsx`, `lib/speech.ts`, `tailwind.config.ts`; 12 QA PNGs under `docs/qa/{desktop-1280x800,mobile-390x844}`; `docs/release/release-checklist.md`; `tests/e2e/habits.spec.ts` |
| Untracked (6) | `apps/mobile/components/Icons.tsx`, `design/reference/`, `docs/content/`, `docs/design/`, `docs/qa/native-device-checklist.md`, `tests/e2e/account-deletion.spec.ts` |
| `git diff --stat` | 42 files changed, 1376 insertions(+), 1355 deletions(-) |
| Scripts (root) | `build`, `dev`, `lint`, `typecheck`, `test`, `e2e`, `check:secrets`, `check:licenses`, `verify`, `sync:content` (exact strings in `package.json`) |

### Versions detected (no secret values)

Node v26.13.0 · pnpm 11.22.0 · Expo 58.0.26 · React Native 0.88.1 · React 19.3.0 · react-native-svg 15.16.0 · Reanimated 4.7.1 · Next 15.1.3 · Fastify 5.12.8 · Drizzle 0.45.4 · Better Auth 1.7.25 · TypeScript 6.0.3 · Playwright 1.65.1.
Java 17.0.12 LTS · Android SDK `C:\Users\rahul\AppData\Local\Android\Sdk` with platforms 35/36/37 and build-tools 35.0.0/36.0.0 · Gradle wrapper 8.13 (generated, gitignored `apps/mobile/android/`) · AGP resolves to a version requiring Gradle 9.4.1 (observed from real build failure) · `adb` present, no device attached.

### Route/feature inventory (live filesystem)

Web App Router: `/`, `/learn`, `/learn/[courseId]`, `/learn/[courseId]/guidebook/[unitIndex]`, `/lesson/[courseId]/[lessonId]`, `/practice`, `/habits`, `/shop`, `/account`, `/leagues`, `/people`, `/conversation`, `/stories`, `/studio`, `/studio/[id]`, `/profile/[username]`, `/licenses`, `/sign-in`, `/sign-up`, `/onboarding` + 5 steps, plus `error`, `global-error`, `not-found`.
Mobile Expo Router: `/`, `/learn`, `/path/[courseId]`, `/lesson/[courseId]/[lessonId]`, `/practice`, `/practice/[courseId]`, `/habits`, `/shop`, `/account`, `/leagues`, `/people`, `/licenses`, `/sign-in`, `/sign-up`, `/guidebook/[courseId]/[unitIndex]`, `/onboarding` + 5 steps.
API (Fastify): 21 routes across health/locales, auth, courses, progress, lesson-completions, habits, account, shop/gems, social/leagues, AI status/conversation.
Features: onboarding, email+password sessions, course selection, locked path, graded lessons (chooseMeaning/typeTranslation/matchPairs/listenChoose), SRS, XP/hearts/streaks/goals, shop ownership/gems/freezes, account/settings/sync, habits, leagues/follow, stories/studio, licenses, owner-gated voice conversation.

No owner work was discarded. No git state was mutated. Phase 0 **PASS**.

## Phase status

| Phase | Status | Evidence / next action |
|---|---|---|
| 0 Baseline | PASS | Live snapshot above; owner work preserved, nothing staged. |
| 1 Re-verify prior work | PASS | Fixes present; screenshots newer than source; Expo static console has 0 transform-origin/invalid-DOM warnings. |
| 2 Local quality work | PASS | Secrets scanner + duplicate-purchase narrowing fixed; lint now zero warnings; axe found 14 real violations which were fixed; 20 automated audits clean. |
| 3 Native build investigation | PASS (diagnosis, no artifact) | Stale gitignored project confirmed; fresh prebuild generates Gradle 9.4.1 and compiled 501 tasks in disposable copy; no APK produced. Permissions config plugin added and unit-tested. |
| 4 Native device QA | BLOCKED (no device/emulator) | Runbook updated with exact build/prebuild steps, pass/fail fields and evidence rules. |
| 5 Responsive/screenshots | PASS | 48 browser audits at six viewports: 0 overflow/errors; final screenshots regenerated from final source; 132-entry manifest. |
| 6 Content/review process | PASS (structure) / BLOCKED (human review) | 321 unique exercises, 10 locales, 0 structural problems; operational review packet with reviewer guide; no human approval. |
| 7 Voice provider | PASS (unconfigured) / BLOCKED (provider) | Exact env names `AI_API_KEY`/`AI_API_URL`; honest 503 confirmed and E2E-tested; no provider client implemented. |
| 8 Security/privacy | PASS (source) / BLOCKED (deployed) | 20 explicit routes + Better Auth mount; account deletion/search/shop fixes tested; deployed config not accessible. |
| 9 Reliability/performance | PARTIAL | Mobile audio cleanup fixed + tested; local web/API performance pass measured with baseline vs after below; error/backup checklists prepared; native device performance measurement and restore drill remain owner gates. |
| 10 Production config | PASS (source) / BLOCKED (deployed) | Env names/placeholders validated, production startup guard tested; owner-run smoke checklist written. |
| 11 Release/store inventory | PASS (prepared) / BLOCKED (submission) | Grounded identity/assets/permissions/deletion inventory; legal/store/signing actions remain. |
| 12 Final verification | PASS | Full verify green after performance pass: 167 core + 18 content + 18 API + 97 mobile tests; 192 E2E; see final results table. |
| 13 Final audit/decision | PASS | Checkpoint, release checklist, native checklist, content packet, manifest and smoke checklist saved. |

## Work log

### Phase 1 — PASS (re-verification, no churn)

- Inspected live source: `AudioPrompt.tsx` calls `void audio.play()` and `play()` from the autoplay path, routes all state through `setPlayingState`, calls `cancelSpeech()` and `emitMascotListening(false)` on unmount. `account.ts` deletes legacy dependents inside `db.transaction(...)`. `social.ts` escapes `[\\%_]` and uses `ilike ... escape '\'`. Mobile `Fox.tsx` uses `rotate(deg cx cy)` strings with no `originX`/`originY` animated props; both Foxes import mood semantics from `@speeko/core`. `LearnClient.tsx` counts distinct locales (10).
- Screenshot freshness: `apps/web/app/learn/LearnClient.tsx` 15:22:06, `docs/design/screenshots/learn-390x844.png` 15:23:57, `report.json` 15:24:26 — captures are newer than every relevant source edit. `fox-reference-vs-render.png` 09:36:28 is newer than web `Fox.tsx` 09:35:24; later mobile Fox edits were accessibility props only (no artwork change).
- Expo-web console: `pnpm --filter @speeko/mobile build` (static export) then served `apps/mobile/dist` locally; Playwright loaded `/`, `/learn`, `/lesson/hi-starter/hi-starter-u1-l1` in Chrome. **0** console messages matching `transform-origin|originX|originY|Invalid DOM property`. No globally suppressed warnings were added.
- Note: `expo start --web` dev server cannot resolve `./node_modules/expo-router/entry` under pnpm's isolated layout (`UnableToResolveError`, HTTP 404 JSON for `entry.bundle`); the supported static-export renderer was used instead. The CORS messages in that ad-hoc run came from the temporary origin `localhost:19007` not being in `CLIENT_ORIGINS`, not from the app. An earlier React #418 hydration error was traced to the temporary server falling back to `index.html` for dynamic routes; after fixing the route mapping it disappeared. Neither is an application defect.
- Commands: `pnpm --filter @speeko/mobile build` (exit 0), `node <temp>/serve-static.cjs`, `node <temp>/expo-console-check.cjs` (exit 0).

### Phase 2 — PASS

- `scripts/check-secrets.mjs`: now loads env values from root/API/web/mobile `.env` files (names only) **and** always runs the fallback patterns. `pnpm check:secrets` → 187 files, 0 hits.
- `apps/api/src/routes/shop.ts`: duplicate-purchase replay narrowed to `unique constraint|duplicate key` **and** `gem_ledger_user_source_idx`. `pnpm e2e -- tests/e2e/shop.spec.ts` → 12/12 passed.
- `<img>` lint warning fixed with `next/image` (`unoptimized`, explicit dimensions) in `ExerciseBody.tsx`. `pnpm lint` → **no ESLint warnings or errors**.
- Real axe-core audit injected from the existing dependency found **14 routes with serious violations**: low-contrast `bark-400` (never actually darkened in the prior pass), `bark-300`, `opacity-70` text, `ice-700` at 4.49:1, `cream-300` numbers, and `label-content-name-mismatch`. Fixed by darkening web tokens (`bark-300 #806b5a`, `bark-400 #7a5f4c`, `ice-700 #2a6b99`), removing text `opacity-70`/card `opacity-80`, using accessible heart/number colours, and removing/correcting mismatched `aria-label`s. Added `tests/e2e/a11y.spec.ts` (10 routes × 2 projects) → 20/20 passed; `docs/qa/axe-report.json` → 0 violations across 20 audits.

### Phase 3 — PASS (diagnosis; no artifact)

Native dirs are fully gitignored; only app.json, eas.json and plugins are tracked. Official Expo CNG docs consulted: prebuild is source of truth, `--clean` required for fresh sync, manual `android/` edits do not survive. `npx --no-install expo install --check` → "Dependencies are up to date". Fresh prebuild in a disposable copy (owner `android/` untouched) generated Gradle 9.4.1 vs owner's 8.13 and different autolinking/Kotlin files. `assembleDebug` in that copy: 501 tasks executed, all Java/Kotlin compiled, failed at CMake ninja with a deep-temp-path `mkdir(...C_/Users/rahul/AppData/Local/Temp/opencode/...)` error. No APK/AAB produced. Added tracked `apps/mobile/plugins/withMinimalAndroidPermissions.js` + `app.json` registration + `__tests__/permissions-plugin.test.ts` (1/1 passed).

### Phase 4 — BLOCKED

`adb devices` → no devices; no emulator binary; Windows host without Xcode. `docs/qa/native-device-checklist.md` updated with exact prebuild/build/install commands, backup-before-prebuild warning, pass/fail field table, evidence rules and 17 manual checks. All are marked NOT RUN.

### Phase 5 — PASS

Final browser captures: 15 screens (7 primary routes at 390×844 and 360×800, Learn at 1280×800), 0 overflow, 0 console/page errors. Responsive audit: 48 checks at 320×568, 360×800, 390×844, 768×1024, 1024×768, 1280×800 → 0 issues after fixing a real 320px Habits calendar overflow with `min-w-0 flex-1 overflow-x-auto`. `docs/design/screenshot-manifest.md` regenerated: 132 indexed captures. Axe re-run: 20 audits, 0 violations.

### Phase 6 — PASS structure / BLOCKED human review

Structural validator: 11 course entries, 107 lessons, **321 unique exercise IDs**, 10 locales, 0 problems. `docs/content/native-speaker-review.md` regenerated with one row per exercise and columns for locale, script/meaning/naturalness/cultural/audio checks, reviewer alias/qualification, date, severity, suggested correction, disposition and status; reviewer guide covers regional variation, severity examples, abstain/escalate and approval recording. No reviewer, signature or approval was fabricated.

### Phase 7 — PASS unconfigured / BLOCKED provider

`apps/api/src/routes/ai.ts` requires `AI_API_KEY` **and** `AI_API_URL`, requires a session, and returns honest 503 both when unconfigured and even when configured (no provider client exists). Web `/conversation` states both cases accurately. Added `tests/e2e/ai-gate.spec.ts` → 4/4 passed. `.env.example` now documents the two optional names/placeholders and no longer references unused Rive. No credential was read or used.

### Phase 8 — PASS source / BLOCKED deployed

20 explicit routes counted from source plus the Better Auth mount (= 21). Every user-owned query is scoped by `session.user.id`; account deletion transaction, LIKE escaping and narrowed purchase-replay handling verified with real E2E against a disposable local PGlite DB. `pnpm check:secrets` 0 hits. Deployed configuration, DB roles and secret rotation require owner access.

### Phase 9 — PARTIAL (local performance pass measured; restore drill blocked)

Mobile audio cleanup fixed: `lib/audio.ts` and `lib/mascot.ts` now store/remove playback-status subscriptions and lesson/practice screens call the stop helpers on unmount. Added `__tests__/audio-cleanup.test.ts` → 4/4 passed. Backup/restore procedure exists in `docs/monitoring.md` and `docs/deploy-runbook.md`; no isolated restore drill performed.

#### Local performance pass (2027-01-01)

All numbers below are local single-machine observations, not field data or guarantees.

- **Web method:** production build served by `next start -p 3000` on Windows; system Chrome driven by Playwright at 1280×800; one page load per route (`load` + 3.5 s settle), no CPU/network throttling, no Lighthouse. LCP is a single local sample and is noisy.
- **API method:** built Fastify app on `127.0.0.1:3101` over loopback, started with `RATE_LIMIT_DISABLED=1` for measurement only; warm sequential requests (no network latency). Course content is read from the local `content/dist` files.
- **Mobile:** only typecheck/Jest coverage; no device measurement was performed (native device QA remains an owner gate).

**Web route load (baseline → after):**

| Route | Total transfer | Requests | Mascot transfer | JS transfer | LCP (local) |
|---|---|---|---|---|---|
| `/` | 4542.1 → 815.4 KB (-82.0%) | 40 → 28 | 4117.4 → 402.9 KB (12 → 1 clip) | 187.7 → 175.3 KB | 2460 → 1984 ms |
| `/learn/te-starter` | 4293.2 → 1109.0 KB (-74.2%) | 36 → 26 | 4021.7 → 850.0 KB (11 → 2 clips) | 181.3 → 168.7 KB | 808 → 780 ms |
| `/lesson/hi-starter/hi-starter-u1-l1` | 4567.6 → 1156.5 KB (-74.7%) | 54 → 45 | 4087.2 → 656.1 KB (18 → 9 files) | 188.5 → 175.8 KB | 180 → 292 ms |

On the Hindi lesson, the mascot category is one `idle.webp` clip (522 KB) plus 8 small MP3 mascot sounds (125 KB), not 18 clips/stills. Fonts on that route moved 151.2 KB / 2 files → 183.9 KB / 3 files because `baloo2-latin.woff2` (33 KB) is preloaded and is used by Latin `.font-display` UI labels on that page (`Skip to content`, `Exercise 1 of 3`, etc.); Devanagari remains demand-loaded via `unicode-range`. The lesson LCP moved 180 → 292 ms in this single sample while DCL improved 158 → 118 ms and load 298 → 275 ms; the LCP delta is not claimed as a win. E2E asserts motion users never requested `/mascot/stills/*` and reduced-motion users never requested `/mascot/clips/*`.

**Build output (First Load JS, baseline → after):** shared First Load JS stayed 105 kB, while route payloads dropped by 13 kB:

| Route | Baseline | After | Delta |
|---|---|---|---|
| `/` | 165 kB | 152 kB | -13 kB |
| `/learn/[courseId]` | 166 kB | 153 kB | -13 kB |
| `/lesson/[courseId]/[lessonId]` | 179 kB | 166 kB | -13 kB |
| `/practice` | 160 kB | 147 kB | -13 kB |
| `/studio/[id]` | 156 kB | 143 kB | -13 kB |

The 55.4 kB Zod chunk that previously loaded from the shared layout is now isolated in a lazy chunk loaded only when `/studio/[id]` validates a course file.

**What changed:**

- `apps/web/components/Fox.tsx`: removed background preloading of nine core clips and the hidden still image; fetches only the current state's clip, warms `greeting` on hover/focus/pointerdown when tappable, uses one `<picture>`/`<img>` with a reduced-motion PNG `<source>` (selected before fetch), keeps the outgoing clip mounted for a 150 ms crossfade (2 s fallback if the next clip is slow), and makes the landing hero `priority` while other mascots lazy-load.
- `packages/core/src/schemas.ts` (new `@speeko/core/schemas` export): moved Zod schemas off the root entry point; `progress.ts`/`srs.ts` use lightweight validators for persisted progress/SRS; `packages/content/src/index.ts` parses courses through the schema at build time so generated JSON carries defaults (`acceptTypos`, `softScore`, `xpReward`, `crownLevel`, `sourceLocale`, review-status defaults preserved); `apps/web/lib/courses.ts` caches manifest/course fetches in memory with shape checks and no `cache: 'no-store'`; `/studio/[id]` lazy-imports the schema module for its validator.
- `apps/web/app/layout.tsx`, `apps/web/next.config.mjs`, `apps/web/app/page.tsx`: preload Latin fonts only; 30-day + SWR static caching for `/fonts`, `/mascot`, `/sounds`, `/brand`; 1-hour + SWR for `/courses`; `poweredByHeader: false`.
- API (`apps/api/src/routes/courses.ts`, `apps/api/src/index.ts`, `apps/api/src/cache-headers.ts`): registered `@fastify/compress` with `br`/`gzip`, 1 KB threshold and `Vary: Accept-Encoding`; courses/manifest are parsed once and re-serialized compactly into an in-memory per-plugin cache with SHA-1 weak ETag; conditional 304 responses; shared GETs use `public, max-age=300, stale-while-revalidate=86400`; global `no-store` still applies to every other `/api/*` response and to course route errors. Added `apps/api/src/routes/courses.test.ts` (6 tests).
- Mobile `apps/mobile/components/Fox.tsx`: wrapped in `React.memo` with a value comparator for inline `style`, `lookAt` coordinates and callback/prop identity; no native measurement.

**API response (baseline → after):**

| Case | Baseline | After |
|---|---|---|
| `/api/courses/hi-starter` wire bytes | 18,799 B identity, no compression | 3,220 B `br` or 3,215 B `gzip` (-82.9%); 18,875 B identity (compact JSON with normalized defaults, +76 B) |
| Cache headers | `Cache-Control: no-store`; no `ETag`; no `Vary` | `Cache-Control: public, max-age=300, stale-while-revalidate=86400`; weak SHA-1 `ETag`; `Vary: Accept-Encoding` |
| Conditional request | n/a | matching `If-None-Match` → 304 with 0-byte body |
| `/api/courses` manifest | 2,101 B identity | 411 B `br` (-80.4%), weak `ETag`, 304 works |
| Warm latency (30 sequential, default) | avg 3.85 ms, p50 3.75 ms, p95 4.72 ms | avg 3.29 ms, p50 3.38 ms, p95 4.54 ms (`br`) |
| Warm latency detail (40 sequential) | — | identity avg 1.29 / p50 1.19 / p95 2.21 ms; gzip 2.71 / 2.72 / 3.44 ms; br 2.92 / 2.83 / 4.03 ms; 304 1.10 / 0.98 / 1.95 ms |

The in-memory file cache is populated on the first request per process (observed ~14.6 ms cold for `hi-starter`) and resets on restart/deploy; invalid ids return 400 and missing courses 404 with `no-store`, uncompressed. Only `br`/`gzip` are advertised; `@fastify/compress` 9.4.3 was added to `apps/api/package.json`.

Still open for Phase 9: backup restore drill (owner gate) and native device measurement/QA (owner gate). No Rust/WASM was introduced because measurements showed the dominant cost was asset transfer (4+ MB of mascot assets), and no CPU-bound hotspot was profiled.

### Phase 10 — PASS source / BLOCKED deployed

All env names inventoried from source; `.env.example` files are placeholders only; production startup guard E2E-tested (4 tests). Added `docs/release/deployment-smoke-checklist.md` with 13 owner gates. No deployment, DNS, domain or secret change was made.

### Phase 11 — PASS prepared / BLOCKED submission

`docs/release/store-readiness-inventory.md` records real identifiers, version, scheme, icons, permissions, privacy/support gaps and the mobile account-deletion gap. No legal URL, support address, store metadata or keystore was invented.

### Phase 12 — PASS (after one investigated failure and fix)

First full `pnpm verify` after all code edits: 182 E2E passed, **2 failed** — `onboarding.spec.ts:90` "checkpoint unlocks and opens a practice-only lesson" in both projects. The failure was `getByRole('link', { name: /Checkpoint:/ })` finding no element. Root cause: my Phase 2 accessibility fix removed a stale `aria-label={`${label}: ${sub}`}` whose colon the test depended on; the accessible name is now the visible link text. I did **not** revert the accessibility fix. Both locators were changed to `/Checkpoint/` (still precise: one checkpoint link), and `pnpm e2e -- tests/e2e/onboarding.spec.ts` → **12/12 passed** as a stable repeat. Final full `pnpm verify` result is recorded below.

### Phase 13 — PASS

This checkpoint, release checklist, native checklist, content packet, screenshot manifest, store inventory and deployment smoke checklist are saved. Prior audit history preserved.

## Final verification results (last full run)

| Command | Result |
|---|---|
| `pnpm typecheck` | 6/6 Turbo tasks successful |
| `pnpm test` | 5/5 tasks: 167 core + 18 content + 18 API Vitest; 97 Jest tests / 19 mobile suites |
| `pnpm build` | web, API, mobile-web static export and content all succeed; web route First Load JS: `/` 152 kB, `/learn/[courseId]` 153 kB, `/lesson/[courseId]/[lessonId]` 166 kB |
| `pnpm check:secrets` | 196 files (4,645,968 bytes) across 3/4 dirs (1 absent), 0 hits (7 fallback patterns; no env values available) |
| `pnpm check:licenses` | PASS — 4 bundled texts match their sources |
| `pnpm lint` | 2/2 tasks, no warnings or errors (run separately; not part of the `verify` chain) |
| `pnpm e2e` | **192 passed (7.1m)**, 0 failed; desktop-1280x800 and mobile-390x844 |
| `pnpm verify` | **green** (full chain above, 2027-01-01), exit 0 |
| Focused repeats | mascot.spec 8/8 (new no-hidden-asset assertions), course routes 6/6, API package 18/18; earlier phase repeats (shop 12/12, a11y 20/20, ai-gate 4/4, account-deletion 4/4, audio-cleanup 4/4, permissions-plugin 1/1, onboarding 12/12) are covered by the final unit/E2E suites |
| Browser audits | 20 axe audits pass inside E2E; earlier phase: 48 responsive checks / 0 issues; 15 final captures / 0 overflow / 0 console errors; `docs/qa` screenshots refreshed by E2E on this build |

## Final git status / decision

- **Post-run owner authorization:** the owner explicitly requested GitHub pushes. All work was committed and pushed on 2026-11-24; the commit sequence is listed below. This supersedes the earlier uncommitted/unpushed status recorded during the autonomous run.
- Before that authorized push: branch `main`, HEAD `cf9f126...`, 69 changed paths, nothing staged, `git diff --check` clean (LF→CRLF notices only). No secret, keystore, `.env`, build output or test result was staged.
- 69 changed paths: 54 modified tracked + 15 untracked.
- Untracked: `apps/mobile/__tests__/audio-cleanup.test.ts`, `apps/mobile/__tests__/permissions-plugin.test.ts`, `apps/mobile/components/Icons.tsx`, `apps/mobile/plugins/withMinimalAndroidPermissions.js`, `design/reference/`, `docs/content/`, `docs/design/`, `docs/qa/axe-report.json`, `docs/qa/native-device-checklist.md`, `docs/release/deployment-smoke-checklist.md`, `docs/release/speeko-finalization-progress.md`, `docs/release/store-readiness-inventory.md`, `tests/e2e/a11y.spec.ts`, `tests/e2e/account-deletion.spec.ts`, `tests/e2e/ai-gate.spec.ts`.
- No tag, release, deploy, production mutation, purchase, real-account deletion or secret disclosure occurred. The only commit/push is the owner-authorized one described above.

**Commit history after owner authorization (all on `main`, all pushed):**

| Commit | Summary |
|---|---|
| `ff2f1b2` | Polish Speeko release candidate: accessibility, native config, tests and handoff |
| `2559e7e` | Record authorized push in finalization checkpoint |
| `1b5cf1d` | docs: correct mobile SDK version in README |
| `c3566c7` | docs: refresh README roadmap to current scope |
| `1e00765` | docs: point release checklist at final verification record |
| `5686166` | docs: record post-run disposition in phase log |
| `91139db` | docs: document test-only API env flags |
| `f66372f` | docs: clarify QA-only cleartext prebuild flag |
| `66806b2` | docs: link README to finalization checkpoint |
| `9af3fe4` | docs: add evidence regeneration steps to screenshot manifest |
| `8a17d9e` | perf: cut web mascot/bundle weight and compress cached course API (this pass; docs/QA follow-up commits sit directly on top) |

**Final decision: NOT READY — EXTERNAL GATES OPEN.** Local code, tests, builds, browser UI, accessibility and screenshots are green. The mandatory native build artifact, native device/accessibility QA, human content review, configured voice provider, deployed security validation and backup restore drill are not satisfied, and owner/legal/store readiness is incomplete. Release authorization is not appropriate. The local performance pass does not close any external gate.
