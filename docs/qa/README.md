# Speeko — Visual QA

Committed images are the curated visual record for every phase; a phase is
not done until these have been looked at, not just generated. The Playwright
suites in `tests/e2e/` regenerate fresh screenshots on every run — they write
to the gitignored `test-results/screenshots/<project>/` so `pnpm verify` never
dirties the working tree. The committed PNGs in `desktop-1280x800/` and
`mobile-390x844/` are refreshed **deliberately**, not automatically.

## Generate

```bash
pnpm build      # Playwright serves the production Next build + compiled API
pnpm e2e        # writes fresh screenshots to test-results/screenshots/<project>/
```

To refresh the curated record (when the UI is intentionally changed), review
the fresh captures and copy the ones you want to keep over the committed PNGs,
then commit them in the same change.

The suite uses the installed Google Chrome (`channel: 'chrome'`), so no
browser download is needed. Outside CI it reuses an already-running web/API
server; stop stale servers if screenshots look like an older build.

## Coverage

Two projects: `desktop-1280x800` and `mobile-390x844`. Both capture the same
routes at viewport size (not full-page).

| File | Route | Ready condition |
| --- | --- | --- |
| `home.png` | `/` | "Start learning" link |
| `learn.png` | `/learn` | Hindi course link rendered |
| `course-hi-starter.png` | `/learn/hi-starter` | first lesson link rendered |
| `lesson-hi-starter-u1-l1.png` | `/lesson/hi-starter/hi-starter-u1-l1` | Check button visible |
| `practice.png` | `/practice` | "Make it stick." heading (fresh guest) |
| `practice-hub.png` | `/practice` | seeded due/trouble/long-term cards and a started unit |
| `practice-trouble-complete.png` | trouble practice | summary with "Trouble words done!" |
| `practice-unit-complete.png` | unit practice | summary with "Unit practice complete!" |
| `sign-in.png` | `/sign-in` | heading |
| `sign-up.png` | `/sign-up` | heading |
| `account.png` | `/account` | guest heading |
| `studio.png` | `/studio` | course link rendered |
| `studio-hi-starter.png` | `/studio/hi-starter` | "Valid course" |
| `lesson-feedback.png` | lesson | after answering the first exercise |
| `lesson-complete-signed-in.png` | lesson | signed-in summary, `Reward saved to your account.` |
| `lesson-complete-error.png` | lesson | failed save, `Reward not saved` + Retry |
| `onboarding-language.png` | `/onboarding/language` | language step heading |
| `guidebook-hi-starter-unit-1.png` | `/learn/hi-starter/guidebook/1` | "Words and phrases in this unit" rendered |
| `habits.png` | `/habits` | "One day at a time." heading |
| `habits-guest.png` | `/habits` | seeded device history, calendar, achievements, freeze card |
| `habits-signed-in.png` | `/habits` | signed-in summary after a verified lesson |
| `habits-goal.png` | `/habits` | goal picker with 80 XP selected |
| `shop.png` | `/shop` | guest sign-in prompt |
| `leagues.png` | `/leagues` | guest sign-in prompt |
| `people.png` | `/people` | guest sign-in prompt |
Every capture also asserts the HTTP status is below 400, no uncaught page
errors occur, and no console errors are emitted. Fonts are awaited before the
shot so text does not render in a fallback face.

`contact-desktop.png` and `contact-mobile.png` are convenience composites of
the individual files (23 images each). The per-route PNGs are the source of truth.

## Mascot animation demos

`docs/qa/mascot-demo/` holds real screen recordings of the mascot animation polish
(web crossfades, full-duration tap reactions, mobile-viewport spring accents): desktop
and mobile-viewport MP4s/GIFs plus a key-states contact sheet. These are **web**
captures in Chrome (390x844 uses mobile viewport/touch emulation), not native app or
device footage. See `docs/qa/mascot-demo/README.md` for the capture method and
contents.

## Inspection log

- **2026-11-17 — P17 — Replay summary inspected at both viewports.** `lesson-complete-practice.png`
  shows “Practice complete!”, “No new XP”, “Practice only”, and “Lesson saved — practice only,
  no new completion XP.” The first-completion summary remains “Lesson complete!” with the saved XP;
  P17 generated these two screenshots through the real signed-in API flow with reduced motion.
- **2026-11-16 — P13 — AccountPanel changed, not re-shot.** The signed-in account panel now reads
  verified event-derived stats (`/api/habits`) and shows a device fallback warning when the sync
  fetch fails. Route screenshots are guest state and do not exercise this path; layout logic is
  unchanged (same `StatPill`/`ProgressBar`, same grid). The 2026-11-15 baselines remain accurate for
  guests; note on first sign-in release QA: verify the panel at both viewports with a real account.
- **2026-11-16 — P6:** habit screenshots generated at both viewports: empty guest
  habits, seeded guest history, signed-in verified history, and goal-picker state.
  Automated ready conditions, HTTP status, and console/page-error checks passed.
  Manual image inspection was not available in this run; layout was checked against
  the source for overflow at the 390 px viewport.
  inspected at desktop and mobile. Found the summary count-up captured mid-frame
  (94% instead of 100%); the practice tests now emulate reduced motion before
  the summary, matching the reward suite. Also caught and fixed the feedback bar
  claiming "+XP" during practice; it now says "Review scheduled". No overflow or
  clipped controls; mobile header keeps Learn/Practice/Sign in and hides Studio.
- **2026-11-15 — P4:** Studio list now shows Draft/Reviewed badges from the manifest; no new screenshots were needed. Existing route screenshots remain valid.
- **2026-11-15 — P2:** signed-in success and failed-save Retry screens
  inspected at both viewports. Layout, save-status copy, and Retry fit without
  overflow. Reward tests emulate reduced motion so XP/accuracy/combo render
  final values instead of a count-up frame.
- **2026-11-15 — P1:** all 20 images inspected. Found and fixed a wrapped
  "Sign in" label in the mobile header. The first mobile `/learn` capture
  showed empty course cards; this was a test-readiness race (skeleton was
  captured), fixed by waiting for the course link. Re-inspection passed.

## Limitations

- **Route screenshots are guest state.** P2 adds signed-in reward screens and
  API checks, but other authenticated pages (`/account` signed in) are still
  not captured.
- **Web only.** The Expo welcome screen and the release APK are not captured.
- **Interaction coverage is still narrow.** Deep lesson flow beyond completion,
  hearts exhaustion, pair reset, sign-out, and cloud sync on a second device
  need more tests. Onboarding, path switching, guidebook, checkpoint gating,
  practice due/trouble/unit flows, and the six-tap guest flow are covered.
- **Static viewport.** Screenshots do not catch overflow below the fold, dark
  mode (not implemented), or reduced-motion variants.
