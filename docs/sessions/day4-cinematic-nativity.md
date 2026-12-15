# Day 4 | Cinematic Nativity
16 December 2026 · The Greatest Gift · `codex/day4-cinematic-nativity`

## Starting point
Branched from main with the uncommitted Antigravity work intact. It includes 16 SVGs, a manifest and preview, 17 layers, a four-beat camera, CSS motion, scene exports and props, player preloading and rendering, Day 3 and 4 tests, milestone docs and the master diagram. The original audio was six seconds and the fallback eight. The earlier baseline passed 43 tests after a production rebuild.

## Approved direction
Keep the artwork and static preview intact. Use the player for review. Give the manger the longest hold and protect the side groups from cropping. Divide these times by 12 to scale motion with the voice track.

| Seconds | Focus | Camera and reveal |
| --- | --- | --- |
| 0–2 | Star | Sky alone, star brightens as zoom relaxes from 1.55× to 1.10× |
| 2–4 | Shepherds | Landscape, left angels, shepherds and sheep, settle left at 1.08× by 3.2 |
| 4–8 | Jesus | Warm glow, child, Mary, Joseph. Center at 1.15× by 5.5, hold 1.40× from 6.5 |
| 8–10 | Wise Men | Reveal visitors, camels and right angels, settle right at 1.08× by 9.2 |
| 10–12 | Panorama | Return to 1× by 11 and hold the full tableau |

## Changes
- `nativityChoreography.ts` now interpolates both axes and zoom. Centered transforms respect available overscan. `nativityAssets.ts` sets reveal windows and matches the family depth in `manifest.json`. The SVGs and `preview.html` are unchanged.
- `Scene3Birth.tsx` uses the same clock for copy, camera and entrances. `globals.css` reduces angel travel to 3 px. `StoryPlayer.tsx` reserves space for two caption lines in this scene.
- `generate-placeholder-audio.mjs` accepts one optional filename and still accounts for the rest of the bundle. Ran `node scripts/generate-placeholder-audio.mjs vo-03-birth.mp3`. FFprobe measured 12.022 s including MP3 overhead, 48,429 bytes. Total audio is 260,181 bytes. `storyConfig.ts` provides the 12,000 ms fallback and `transcripts.json` advances at 0, 4 and 8 seconds.
- `day4.test.mjs` checks shot positions, holds, continuity, coverage, close-up visibility, reduced motion and audio alignment. The tests caught an incorrect 14-second caption endpoint and subpixel rounding at a keyframe. Both were corrected.
- Updated the README, roadmap, agent guide, architecture, recording script and the existing master diagram to describe the new sequence.

## First review
At 360 × 640 and 390 × 844 the left angel feet remained at the upper edge of the close-up. The left group now recedes as the family appears and returns during the wide pull-back. The star fades as it leaves the frame. A fixed minimum caption area prevents a shift between one and two lines.

## Final verification

| Command or check | Result |
| --- | --- |
| `npx.cmd tsc --noEmit` | Passed |
| `npm.cmd run lint` | Zero errors. Four existing unused-variable warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs` |
| `npm.cmd run build` | Production build passed. Next.js reported slow filesystem access |
| `node --experimental-strip-types --test tests/day1.test.mjs` | 11 passed after the fresh build |
| `node --experimental-strip-types --test tests/day2.test.mjs` | 10 passed |
| `node --experimental-strip-types --test tests/day3.test.mjs` | 12 passed |
| `node --experimental-strip-types --test tests/day4.test.mjs` | 14 passed |
| Master diagram | XML parsed. Five tab names preserved, unique cell IDs within each page and all parent and edge references resolved. Roadmap and five-shot storyboard updated |

The production player was reviewed in a browser at 360 × 640, 390 × 844, 412 × 915, 430 × 932 and 1050 × 800 (480 px centered stage). Five representative frames were captured in the browser review at 12%, 31%, 58%, 81% and 94% on the 412 px screen. The close-up now shows the family without stray angel fragments. Captions and titles stayed outside the art. Muted playback continued, pause held at 62%, resume reached the visitors, the panorama advanced to Scene 4 and tapping back restarted the star. Captures are in the session review, not committed image files.

## Handoff

Run `npm.cmd run dev` and open the gift on `/` or `/?demoSender=Andrey`. Without a sender, the Nativity is the second active segment. The static layer reference remains at `/scenes/nativity/preview.html`. Review the final recording against the five visual holds and import actual cue timings on Day 6. Keep the existing 12-second fallback in sync with the replacement recording.

Browser viewport checks do not measure physical device frame rate or iOS audio unlock. Reduced motion was verified in the math and component tests. Hidden-tab suspension, forced audio failure and network throttling still need real-device or browser-condition testing. The local branch retains all uncommitted work. No commit or push was made.
