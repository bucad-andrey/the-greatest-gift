# AGENTS.md — The Greatest Gift (Christmas Gospel Interactive Storytelling)

> Shared onboarding & engineering guide for OpenAI Codex and human/AI collaborators working in `c:\Andrey\The Gospel`.

## 1. Project Mission & Deadline

- **Mission**: Build a responsive, **mobile-first interactive storytelling web app** (*"The Greatest Gift"*) that shares the Gospel through the true meaning of Christmas — the birth of Jesus Christ, the Perfect Gift, who offers us the Gift of Eternal Life — culminating in a voice-guided **Prayer of Salvation** and a **"Send This Gift to Someone You Love"** viral personalization loop.
- **Target Launch / Hard Deadline**: Ship production-ready before **December 25, 2026** (10-day roadmap: **December 15 – December 24, 2026**, soft launch on Christmas Eve).
- **Primary Experience**: Instagram-Stories-style interactive vertical storybook (`Tap to Open Your Gift` wax-sealed envelope → opened letter card(s) with `"Follow the Star ↑"` fly-up → 6-beat interactive Nativity → 4-beat Gospel Redemption Arc → Prayer of Salvation → Celebration & Personalize/Share).

---

## 2. Tech Stack & Packages

### Installed (Day 1)
- **Framework**: **Next.js 15** (`15.5.x`) App Router, **React 19**, **TypeScript** (`strict: true`)
- **Styling**: **Tailwind CSS v4** (`@tailwindcss/postcss`, configured via `@import "tailwindcss";` and `@theme inline` in `src/app/globals.css`)
- **2D Animation**: **Framer Motion** (`framer-motion`) for spring gift reveal, `AnimatePresence` transitions, parallax, Ken Burns motion, and kinetic typography
- **Audio Engine**: **Howler.js** (`howler` + `@types/howler`) for iOS/Android Web Audio unlock, looping background music, voice-over playback, and smooth volume ducking
- **Icons**: **Lucide React** (`lucide-react`)

### Planned (Day 7+)
- **Backend & Storage**: **Supabase** (`@supabase/supabase-js`) — Postgres `gifts` table + public `sender-photos` Storage bucket (free tier, no user login required)
- **Client Image Compression**: `browser-image-compression` (resize/compress sender selfies on-device to ~400×400 WebP/JPEG `< 80 KB` before upload)
- **Hosting & Analytics**: **Vercel** (HTTPS required for mobile Web Share API & dynamic OpenGraph cards in Messenger, WhatsApp, Viber, iMessage)

---

## 3. Design System — *"Starlight Storybook"*

### Color Palette Tokens
Defined in `src/app/globals.css` inside `@theme inline`:

| Token Name | CSS / Tailwind Token | Hex Value | Usage |
| :--- | :--- | :--- | :--- |
| **Bethlehem Midnight** | `--color-midnight` (`bg-midnight`, `from-midnight`) | `#0B1120` | Primary OLED-friendly dark canvas & viewport background |
| **Deep Navy** | `--color-navy` (`bg-navy`, `via-navy`) | `#131E3A` | Mid-stage gradient depth & card surfaces |
| **Starlight Gold** | `--color-starlight` (`text-starlight`, `bg-starlight`) | `#F59E0B` | Primary gold accents, progress bar fill, halos, starlight highlights |
| **Soft Glow (Warm Cream)** | `--color-cream` (`text-cream`) | `#FEF3C7` | Primary readable text, warm storybook glow |
| **Christmas Crimson** | `--color-crimson` (`bg-crimson`, `text-crimson`) | `#DC2626` | Gift ribbon & warm festive heart accents |
| **Salvation Emerald** | `--color-salvation` (`bg-salvation`) | `#10B981` | Scene 8 *"Amen, I Prayed This"* confirmation CTA |

### Typography
Configured in `src/app/layout.tsx` via `next/font/google` and mapped in `src/app/globals.css` (`@theme inline`):
- **Display / Storybook Headings (`font-serif`)**: **Playfair Display** (`--font-playfair`, weights `400`, `600`, `700`) → `--font-serif: var(--font-playfair), Georgia, serif;`
- **Body / UI / Captions (`font-sans`)**: **Plus Jakarta Sans** (`--font-jakarta`, weights `400`, `500`, `600`, `700`) → `--font-sans: var(--font-jakarta), system-ui, sans-serif;`

---

## 4. Mobile-First & Safe-Area Rules

1. **Dynamic Viewport Height (`100dvh`)**:
   - Always lock the story container to **`h-[100dvh]`** (never `100vh`) so mobile browser address bars on iOS Safari and Android Chrome never clip bottom CTAs or safe areas.
2. **Portrait Phone Frame (`360px–430px` Target)**:
   - Design for `360px–430px` portrait phones first.
   - Center the story stage inside **`max-w-[480px] mx-auto`** (`w-full overflow-hidden`) against a deep starry backdrop on tablet/desktop screens.
3. **iOS Notch & Home Indicator Safe Areas**:
   - Export `viewportFit: "cover"` in `src/app/layout.tsx`.
   - Always apply `.safe-top` (`env(safe-area-inset-top)`) on the top progress HUD and `.safe-bottom` (`env(safe-area-inset-bottom)`) on bottom CTAs (`GiftLanding`, Scene 8 prayer actions, `Celebration`, `/create`).
4. **Touch Ergonomics & Click-Through Guards**:
   - Primary buttons must maintain comfortable mobile tap targets (`min-h-[48px]`).
   - Interactive HUD buttons, Scene 8 prayer buttons, and Celebration CTAs must sit above navigation tap zones (`z-30` / `pointer-events-auto`) and call `e.stopPropagation()` so tapping controls never triggers left/right scene skips.

---

## 5. Story & Audio Invariants

These behavioral rules are **non-negotiable** across all milestones:

1. **Zero Audio Autoplay Before User Gesture**:
   - Audio MUST NEVER autoplay on initial page load.
   - The user's tap on **"Tap to Open Your Gift"** (`GiftLanding`) is the explicit Web Audio unlock gesture (`Howler.ctx.resume()` / silent 1-sample `AudioBuffer` unlock for iOS Safari) that starts playback.
   - *(Day 1 note: Day 1 unlocks Web Audio safely without fetching `/audio/*.mp3` files so zero `404` errors occur before Day 2/Day 6 audio wiring.)*
2. **BGM Ducking & Interactive Chime Plan (Day 2+)**:
   - Ambient soundtrack (`public/audio/soundtrack.mp3`) fades in at **35% volume** after opening the gift, smoothly **ducks to 18%** under each scene voice-over (`vo-01..08.mp3`), swells warmly after Scene 8 prayer completion, and respects global Mute/Unmute & Pause/Play state.
   - `audioManager.playChime(path, volume?)` & `stopChimes()` play the one-shot `"Joy to the World!"` chime (`JOY_TO_THE_WORLD_PATH = "/audio/joy-to-the-world.mp3"`) on Scene 3 Beat 5 (`gathering-angels`), strictly respecting `isMuted`, `isPaused`, and `document.visibilityState === "hidden"`, preloaded post-gesture via `preloadScene(3)`/`playScene(3)`, and never stacking or bleeding across scene transitions.
   - **Guided Interactive Pacing**: Scenes 1–7 play their voice-over and highlight captions cleanly, then wait (`sceneProgress = 1`) for the user's tactile gesture (or accessible tap / `"Next →"` fallback) rather than auto-skipping past interactive beats.
3. **Optional Scene 2 Contract (Sender Tribute)**:
   - Scene 2 (`optional: true`) is **skipped cleanly** when no valid sender data is present (`gift` is `null`/`undefined` or `senderName.trim()` is empty) — yielding **7 active scenes** (`[1, 3, 4, 5, 6, 7, 8]`) and **7 progress bar segments**.
   - When valid sender data exists (via `?demoSender=` on Day 1 or `/g/[slug]` on Day 7+), all **8 active scenes** (`[1, 2, 3, 4, 5, 6, 7, 8]`) and **8 segments** render.
   - **Universal Voice-Over Trick**: Scene 2's voice-over uses universal phrasing (*"Someone sent you this gift because you are very special to them."*) while the UI animates the dynamic **sender name, optional profile photo, and optional short note** — requiring only one recorded audio set for every personalized link.
4. **Scene 8 Prayer Gate**:
   - Auto-advance MUST **pause** on Scene 8 (*Prayer of Salvation*).
   - Tapping the right 75% navigation zone or pressing `ArrowRight` MUST NOT advance past Scene 8.
   - Only clicking **"Amen, I Prayed This"** transitions from Scene 8 to the Celebration screen.
5. **Motion & Battery Hygiene**:
   - `SnowfallCanvas` must respect `prefers-reduced-motion: reduce` (single static frame, no RAF loop) and pause `requestAnimationFrame` when `document.visibilityState === "hidden"`.

---

## 6. Repository Folder Map

### Workspace Root & Living Documentation
- **`christmas-gospel-flow.drawio`** — **Living Master Diagram** (5 tabs: `1. User Flow`, `2. System Architecture`, `3. Storyboard (Visual Flow)`, `4. 10-Day Roadmap`, `5. Scene 3 Shot Storyboard`).
  - **Living Diagram Rule**: Every major change to the plan, user flow, architecture, storyboard, or roadmap **MUST** be reflected in `christmas-gospel-flow.drawio`. Always update an existing page or add a new page/tab inside this **same file**; only create a separate `.drawio` file if the new diagram is unrelated to the development flowcharts in `christmas-gospel-flow.drawio`. Never delete existing tabs without explicit user approval.
- `AGENTS.md` — This agent & developer onboarding guide (Day 1).
- `docs/ROADMAP.md` — 10-day Christmas shipping roadmap (`Dec 15 – Dec 24, 2026`) with task checkboxes (Day 1).
- `docs/ARCHITECTURE.md` — 3-tier architecture, Supabase schema, OG strategy, audio/art conventions, and 8-scene + bookends storyboard (Day 1).

### Day 1 Implemented Files
- `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, `next-env.d.ts` — Next.js 15 + Tailwind v4 + TypeScript scaffold.
- `src/app/layout.tsx` — Root layout loading `Playfair_Display` (`--font-playfair`) & `Plus_Jakarta_Sans` (`--font-jakarta`), `viewportFit: "cover"`, dark midnight defaults.
- `src/app/globals.css` — Tailwind v4 `@import "tailwindcss";`, `@theme inline` Starlight Storybook tokens, `.safe-top`, `.safe-bottom`, `.starlight-glow`.
- `src/lib/storyConfig.ts` — `StoryGift`, `StoryScene`, `STORY_SCENES` (Scenes 1–8), `PRAYER_LINES`, and `getActiveScenes(gift)`.
- `src/components/story/SnowfallCanvas.tsx` — GPU-friendly ambient snow & twinkling starlight canvas (`prefers-reduced-motion` + visibility-aware).
- `src/components/story/GiftLanding.tsx` — *"Tap to Open Your Gift"* spring-animated **Wax-Sealed Christmas Envelope** landing screen supporting personalized & default greetings.
- `src/components/story/StoryPlayer.tsx` — `max-w-[480px] h-[100dvh]` interactive player with segmented HUD, Pause/Mute, Guided Interactive Pacing, left/right tap & keyboard navigation, footer `"← Back"` / `"Next →"` controls, Scene 8 prayer gate, and Celebration stub.
- `src/app/page.tsx` — Entry route (`/`), async `searchParams` supporting `?demoSender=` preview for Scene 2 on Day 1.
- `tests/day1.test.mjs` — Black-box Node `node:test` verification suite (Milestone 3).

### Day 2 Implemented Files
- `docs/SCRIPT.md` — Complete 8-scene voice-over recording script (`vo-01-greeting` .. `vo-08-prayer`) with Primary English & Natural Taglish side-by-side, universal Scene 2 phrasing, and exact Scene 8 `PRAYER_LINES`.
- `src/data/transcripts.json` — Typed `CaptionCue[]` (`{ text, startMs, endMs }`) for Scenes `"1"`–`"8"`, aligned to placeholder MP3 durations and Scene 8 `PRAYER_LINES`.
- `src/lib/audioManager.ts` — SSR-safe Howler.js audio engine (`BGM_BASE_VOLUME = 0.35`, `BGM_DUCK_VOLUME = 0.18`, `FADE_MS = 350`, `JOY_TO_THE_WORLD_PATH = "/audio/joy-to-the-world.mp3"`) with tap-to-unlock BGM, ducking, preloading, `playChime()` / `stopChimes()`, `visibilitychange` pause/resume, mute progression, `swellBgm()`, and `replayCurrentScene()`.
- `scripts/generate-placeholder-audio.mjs` — Zero-dependency FFmpeg generator producing the lightweight placeholder MP3 assets in `public/audio/` (including `joy-to-the-world.mp3`).
- `scripts/import-whisper.mjs` — Zero-dependency Node CLI converter normalizing OpenAI Whisper / `faster-whisper` JSON exports into validated `src/data/transcripts.json`.
- `public/audio/soundtrack.mp3`, `public/audio/joy-to-the-world.mp3`, and `public/audio/vo-01-greeting.mp3` … `public/audio/vo-08-prayer.mp3` — Synthesized placeholder MP3 tracks (`< 350 KB` total; replaced by final recordings on Day 6).
- `src/lib/storyConfig.ts` *(updated)* — Added `CaptionCue`, `SceneTranscriptMap`, `getSceneCaptions()`, and `getActiveCaptionIndex()`.
- `src/components/story/StoryPlayer.tsx` *(updated)* — Wired `audioManager`, live RAF progress & caption/prayer-line highlighting, `visibilitychange` auto-pause, muted/load-error timer fallback, Scene 8 *"Read again"* replay, and `swellBgm()`.
- `tests/day2.test.mjs` — Black-box Node `node:test` verification suite for Day 2 audio, captions, Whisper importer, and player invariants.

### Day 3 Implemented Files (Core Scenes & 4-Beat Gospel Redemption Arc)
- `src/components/story/scenes/types.ts` — Shared `StorySceneComponentProps` interface (`scene`, `gift`, `reducedMotion`, `sceneProgress`, `isPaused`, `onContinue`, `isLastLetterScene`, `onRequestNext`, `onRequestPrev`, `onPlayChime`).
- `src/components/story/scenes/index.ts` — Barrel exports for all core scene components and types.
- `src/components/story/scenes/Scene1Greeting.tsx` — Scene 1 opened **Christmas Letter Card** with kinetic Playfair Display *"Merry Christmas"* greeting, golden bokeh orbs, 8-point starlight SVG emblem, and `"Follow the Star ↑"` swipe-up / tap fly-up transition when `isLastLetterScene` is `true` (or `"Read Note →"` when Scene 2 follows).
- `src/components/story/scenes/Scene2SenderTribute.tsx` — Scene 2 opened **Christmas Letter Card** with circular sender portrait (`h-28 w-28`), rotating dashed golden halo, initials fallback, *"From {senderName}"* badge, optional frosted-glass `<blockquote>` note, and `"Follow the Star ↑"` fly-up transition.
- `src/components/story/scenes/Scene4Reason.tsx` — Redemption Beat 1 (*Why He Came — The Penalty of Sin*): Star of Bethlehem & ridge silhouette morphing the manger beam into a wooden Cross silhouette on tap/swipe.
- `src/components/story/scenes/Scene5PerfectGift.tsx` — Redemption Beat 2 (*The Cross — Crucified for Us*): crimson & Starlight Gold Cross with **Press & Hold ("Hold to lay your burdens at the Cross")** circular progress ring (~1.2s hold + tap fallback) dissolving shadows into golden light rays.
- `src/components/story/scenes/Scene6EternalLife.tsx` — Redemption Beat 3 (*Buried & Risen — The Empty Tomb*): inline SVG Stone Tomb with **Swipe Right to Roll the Stone Away** track (>70% threshold + tap fallback), sunrise gold, rising embers, and illuminated Scripture card (*Romans 6:23b*, *John 3:16 · Romans 6:23* pill).
- `src/components/story/scenes/Scene7Receive.tsx` — Redemption Beat 4 (*The Free Gift — Receive It*): Open Hands & Glowing Heart SVG with **Tap to Open Your Hands & Receive** blooming the emerald-and-gold aura into Scene 8.
- `src/components/story/StoryPlayer.tsx` *(updated)* — Relocated `data-testid="live-caption"` into the upper `min-h-[52px]` zone below `<header>`, wired Guided Interactive Pacing + interactive stage guards (`[data-interactive-stage="true"]`), and added horizontal swipe left/right navigation honoring the Scene 8 Prayer Gate.
- `tests/day3.test.mjs` — Black-box Node `node:test` verification suite for Day 3 scene components, interactive Redemption beats, upper captions, swipe gestures, reduced motion, and scope boundaries.

### Day 4 Implemented Files (6-Beat Interactive Nativity)

- [Session and shot timing](docs/sessions/day4-cinematic-nativity.md) — Run `node scripts/generate-placeholder-audio.mjs vo-03-birth.mp3` to rebuild only the 12-second review track. Keep the final recording separate from placeholder regeneration.
- `public/scenes/nativity/*` — 16 separated Nativity SVG assets (`01-sky-stars.svg` … `15-three-camels.svg`, `< 31 KB` combined), `manifest.json` (17 ordered layers), and `preview.html`.
- `src/lib/nativityAssets.ts` — `NATIVITY_SVG_URLS`, `NATIVITY_LAYERS` (17 ordered layers with five-shot reveal windows and angel sprite placements), and SSR-safe idempotent `preloadNativityAssets()`.
- `src/lib/nativityChoreography.ts` — Preserved pure continuous math (`computeNativityCamera`, `computeLayerReveal`, `computeParallaxOffsetPct`, `computePeripheralOpacity`) **plus** the 6-beat interactive state machine (`NativityBeatId`, `NativityGestureDirection`, `NativityBeatSpec`, `NATIVITY_BEATS` for `star` → `manger` → `wise-men` → `jesus` → `shepherds` → `gathering-angels`, `clampBeatIndex`, `computeInteractiveNativityCamera`, `isLayerVisibleInBeat`, `getAngelDescentOffsetPct`).
- `src/components/story/scenes/Scene3Birth.tsx` — 17-layer coordinate-locked `800:500` Nativity stage (`max-w-[calc(44dvh*1.6)]`) in 6-beat interactive mode: envelope-to-star arrival animation, pointer/touch drag & swipe + tap fallbacks, 6-dot beat progress indicator, descending angel choirs (`translateY(-28% → 0%)`), floating musical notes + *"Joy to the World!"* chime (`joy-to-the-world.mp3`) & banner, and `isPaused` / `reducedMotion` safety.
- `src/components/story/scenes/types.ts` *(updated)* — Extended `StorySceneComponentProps` with `sceneProgress`, `isPaused`, `onContinue`, `isLastLetterScene`, `onRequestNext`, `onRequestPrev`, and `onPlayChime`.
- `src/components/story/scenes/index.ts` *(updated)* — Exported `Scene3Birth`.
- `src/app/globals.css` *(updated)* — Added GPU-composited `@keyframes nativity-angel-float` and `@keyframes nativity-glow-breathe`.
- `src/components/story/StoryPlayer.tsx` *(updated)* — Wired `preloadNativityAssets()` inside `handleOpenGift`, `<Scene3Birth />` in `case 3:`, and `onPlayChime={(path, vol) => audioManager.playChime(path, vol)}`.
- `tests/day4.test.mjs` — Black-box and unit `node:test` verification suite for Nativity SVG assets, `manifest.json` alignment, preloader idempotency, continuous & 6-beat choreography math, `joy-to-the-world.mp3` & `< 350 KB` audio budget, `Scene3Birth.tsx` & `StoryPlayer.tsx` invariants, and Day 5–10 scope guard.

### Planned Files (Days 5–10 — Do Not Pre-Create Until Scheduled Day)
- `public/audio/` — Final studio/quiet-room voice-over & soundtrack MP3 recordings replacing Day 2 placeholders (Day 6).
- `src/components/story/scenes/Scene8Prayer.tsx` — Dedicated Prayer of Salvation scene component (Day 5).
- `src/components/story/CelebrationScreen.tsx` — Full Celebration & Next Steps screen (Day 5).
- `src/lib/supabase.ts` — Supabase Postgres & Storage helpers (Day 7).
- `src/app/create/page.tsx` & `src/components/create/PersonalizeForm.tsx` — Gift creator with client-side photo compression & Web Share API (Day 7).
- `src/app/api/gifts/route.ts` — `POST` endpoint validating & persisting personalized gifts + slugs (Day 7).
- `src/app/g/[slug]/page.tsx` — Personalized gift route backed by Supabase (Day 7).
- `src/app/g/[slug]/opengraph-image.tsx` — Dynamic OpenGraph social preview card generator implementing the **Day 8 "Teaser Note Snippet" Anti-Scam Spec** (documented in `docs/ARCHITECTURE.md` §4 & `docs/ROADMAP.md`, not yet created).

---

## 7. Verification Workflow

Run all verification commands from `c:\Andrey\The Gospel` before concluding any task:

> **Windows PowerShell Note**: When PowerShell execution policy is `Restricted`, bare `npm` or `npx` invokes `.ps1` wrappers and fails with `UnauthorizedAccess`. Always use **`npm.cmd`** and **`npx.cmd`** in PowerShell.

```powershell
# 1. Strict TypeScript check
npx.cmd tsc --noEmit

# 2. ESLint & Next.js rules check
npm.cmd run lint

# 3. Production Next.js build
npm.cmd run build

# 4. Day 1 black-box test suite (Node 22+)
node --experimental-strip-types --test tests/day1.test.mjs

# 5. Day 2 black-box test suite (Node 22+)
node --experimental-strip-types --test tests/day2.test.mjs

# 6. Day 3 black-box test suite (Node 22+)
node --experimental-strip-types --test tests/day3.test.mjs

# 7. Day 4 black-box test suite (Node 22+)
node --experimental-strip-types --test tests/day4.test.mjs
```

After all checks pass for a milestone, update the corresponding checklist items in **`docs/ROADMAP.md`** AND **`README.md`** from `- [ ]` to `- [x]`, and reflect any major plan, architecture, storyboard, or roadmap changes in **`christmas-gospel-flow.drawio`** (updating an existing tab or adding a new tab in the same file).

> **Git Push Approval Rule**: NEVER push anything to `origin/main` (or any remote branch) unless the user explicitly approves that push first. Local commits/edits are fine when requested, but pushing to `main` always requires explicit user approval.
