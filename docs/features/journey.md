# A journey through Bethlehem

Run `npm.cmd run dev` and open `/?preview=cinema`. Open the envelope, swipe down once to reveal the star. Drag left to bring the caravan across the hills. Then drag down to reveal the angels. Pull back before leaving a shot to retrace it.

The longer development storyboard is at `/?preview=journey&demoSender=Andrey`. Remove demoSender for the default letter. The production build ignores both preview switches. Do not promote this treatment until mobile review and final art approval. Both players end at the same prayer and celebration. The Amen button opens the celebration, which offers Scripture, replay and sharing the public gift link. Gift persistence, social cards and final recordings are scheduled separately.

## How a drag becomes a picture

```mermaid
flowchart TD
 A[Open gift] --> B[Unlock music and play current line]
 B --> C[Input controller]
 C -->|drag| D[Seek one GSAP timeline]
 D -->|cancel| E[Restore previous checkpoint]
 D -->|release| F[Complete or restore pose]
 E --> C
 F -->|within shot| C
 F -->|end| G{Line complete?}
 G -->|no| H[Wait for voice or fallback clock]
 H --> G
 G -->|yes| I{More shots?}
 I -->|yes| B
 I -->|no| J[Stop assistance and enter prayer]
 J -->|explicit Amen| K[Celebrate]
```

The [sequence registry](../../src/lib/journey.ts) builds both orders. A shot specifies its chapter, direction, action, travel distance, checkpoints, caption, narration and timeline IDs. Add a shot there, supply the matching review MP3, then define the end poses in [timeline.ts](../../src/components/story/journey/timeline.ts). The previous pose is the start. The stage stays mounted across cuts. The clock and GSAP objects remain outside React state.

A single 36 px forward swipe completes a shot. While touching the screen you can reverse the motion. Short or diagonal movements return to the start. After narration the controller cues the next shot without another tap. Vertical wheels read down for forward and up for back. Horizontal trackpads map to the specified horizontal direction. Arrow keys follow the gesture. Space, Enter and the visible prompt step forward. Reopen earlier shots through Chapters.

[The controller](../../src/components/story/journey/control.ts) owns pointer capture, pause, wheel bursts, assistance and cleanup. Inactivity of eight seconds or two failed gestures offers optional playback. Reaching prayer disposes that controller. Captions are one sentence per shot. Local Zira rehearsal MP3s are separate from the Day 6 masters. Howler retains current and upcoming review clips, ducks music under speech and ignores obsolete callbacks. On playback error the caption holds for at least three seconds. A watchdog handles stalled loads. The star and scenery render inline even without network art. A skipped angel asset leaves the caption and glow. No analytics or external API receives gift data in this preview.

## Decision register • December 17

| Questions | Decisions and purpose |
| --- | --- |
| 1–4 | Follow the finger, settle gently, author all four directions per shot, reverse within the active shot and complete each movement in one swipe. |
| 5–9 | Use full-screen minimalist cartoon figures, simple faces, ancient Bethlehem with festive light and an emotional palette from midnight through gold, crimson, sunrise and emerald. |
| 10–11 | Use the [art inventory](art-brief.md). Exclude the ox, innkeeper and separate healing recipients. Retain the central angel and combine choir and trumpet roles. |
| 12–14 | Riders approach on camels then dismount. One angel precedes the choir. Omit unrelated tapping games. |
| 15–19 | Expand the Nativity, separate shepherds from the later Magi visit, continue through Redemption and use symbolic Passion imagery. Aim for two to three minutes with flexible reading time. |
| 20–24 | Narrate short moments, wait at sentence boundaries, prioritize music and speech, finish movements on release and give visual direction hints. Extra sound requires documented free usage rights. |
| 25–27 | Remove the segmented HUD in the preview. Offer assistance after difficulty. Support wheel, drag and keys. |
| 28–32 | Use whole figures first, replace artwork as needed, review original designs before final integration, use GSAP and reduce decorative complexity on constrained devices. |
| 33–35 | Protect the Christmas launch, evaluate three connected demonstrations first and preserve the agreed checks below. |
| 36–39 | Defer articulated walking. Show adult Jesus in ministry. Use natural proportions and restrained geometry. Codex owns code and QA, Antigravity owns final artwork. |

## Acceptance and rollback

Run the [verification sequence](../../.ai/verify.sh) with Node 22.16 or newer. Test 360, 375, 390, 412 and 430 px portrait layouts, diagonal gestures, reversal, capture loss, hold and tap, keyboard-only navigation, muted playback, hidden tabs, missing media and reduced motion. Repeat the sequence and check for duplicate sounds or retained timelines. Validate on physical iOS Safari and Android Chrome before rollout. Target 60 fps and a 30 fps floor on slower hardware. Confirm assistance stops at prayer and only Amen celebrates. Return to the default URL to leave the experiment.

## Storyboard order

1. Tap • open the gift
2. ↑ Letter and optional tribute
3. ↓ Follow the star
4. ↓ Bethlehem
5. ← Mary and Joseph
6. ← Stable
7. ↓ Birth of Jesus
8. → Shepherds in the fields
9. ↓ Announcing angel
10. ↓ Heavenly choir
11. → Shepherds approach
12. ↑ Time passes
13. ← Wise Men arrive
14. ↓ Three gifts
15. ↑ God's gift

← Jesus and disciples → ↓ Separation from God → ↑ Why Jesus came → Hold or tap • symbolic Cross → ← Burial and stone → → Roll the stone away → ↑ Eternal life → Tap • receive the gift → Prayer • explicit Amen only.

The demonstration places the caravan before the choir to test changes of direction. The longer storyboard shows shepherds at the manger, a passage of time, then Magi bringing gifts to a child in a house. The caravan exits before the kneeling poses appear. Villagers, fire, soldiers, women at the tomb and reflected light use provisional artwork. The dismount is a transition between poses. Detailed movement awaits final artwork.
