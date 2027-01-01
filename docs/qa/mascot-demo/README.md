# Speeko mascot animation demos

Real screen recordings of the running web app showing the mascot animation polish
(web clip crossfades, full-duration tap reactions, and mobile spring accents).
These are **web captures**, including the 390x844 recording which uses Chrome's
mobile viewport/touch emulation — **not** an Expo native build or physical device.

## Files

| File | Size | What it shows |
|---|---|---|
| `mascot-demo-desktop.mp4` | 1280x800, ~19s, silent | Returning learner fox resting (`welcome_back`), tap → full wave reaction (no 650ms cut-off), settling back; scroll to Meet Speeko demo buttons (Cheer me on, Pick me up, Celebrate, Surprise me) with clip crossfades; lesson `hi-starter-u1-l1` idle → answer selected (`thinking`) → Check (`correct_answer` feedback). |
| `mascot-demo-desktop.gif` | 680px wide, 10fps | Same capture as a looping GIF preview. |
| `mascot-demo-mobile.mp4` | 390x844, ~11.5s, silent | Mobile-viewport capture: returning fox rest → tap wave → Cheer → Celebrate, showing the spring pop accent. |
| `mascot-demo-mobile.gif` | 340px wide, 10fps | Same mobile-viewport capture as a looping GIF preview. |
| `mascot-states-contact-sheet.png` | 2x2 composite | Real frames: tap wave, cheer, celebrate, lesson correct-answer feedback. |

Recordings are silent screen captures; mascot voice lines and sound effects play in
the app itself. Reduced motion is covered by E2E (`tests/e2e/mascot.spec.ts`), not by
these motion recordings.

## How it was captured

- Production build served locally with `pnpm --filter @speeko/web start`.
- Playwright with installed Google Chrome; desktop context 1280x800, mobile context
  390x844 (`isMobile: true`, `hasTouch: true`).
- Guest progress seeded via `localStorage` (`speeko.progress.v2`, `{ "version": 2, "xp": 50 }`)
  so the hero fox rests in `welcome_back` and tapping demonstrates a real pose change.
- Playwright WebM recordings converted to H.264 MP4 and palette GIFs with `ffmpeg`.
- Captured 2027-01-01; source changes in `e723fab`.
