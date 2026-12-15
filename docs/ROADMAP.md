# 10-Day Christmas Shipping Roadmap (Dec 15 – Dec 24, 2026)

**Project**: *The Greatest Gift* — Christmas Gospel Interactive Storytelling Website  
**Target Launch**: Ship production-ready before **December 25, 2026** (Christmas Eve soft launch on **December 24, 2026**).  
**Tracking Rule**: Keep checkboxes as `- [ ]` until all automated & manual verification checks for that day pass. Whenever a milestone is finished, update **`README.md`**, **`docs/ROADMAP.md`**, and **`christmas-gospel-flow.drawio`** together.  
**Living Diagram Rule**: Every major change to the plan, roadmap, user flow, architecture, or storyboard MUST also be reflected in `christmas-gospel-flow.drawio` (update an existing tab or add a new tab in the **same file** — only create a separate `.drawio` file if it is unrelated to the development flowcharts).

---

## Day 1 — Dec 15, 2026: Project Scaffold, Design System & Codex Onboarding
**Goal**: Establish `AGENTS.md` + `docs/`, scaffold Next.js 15 with Starlight Storybook design tokens, and ship the interactive mobile-first `StoryPlayer` shell with `?demoSender=` Scene 2 preview.

- [x] Create `AGENTS.md`, `docs/ROADMAP.md`, and `docs/ARCHITECTURE.md` matching the approved plan and storyboard
- [x] Scaffold Next.js 15 (App Router, TypeScript, Tailwind CSS v4, ESLint, `src/` directory) while preserving `christmas-gospel-flow.drawio` byte-for-byte
- [x] Install runtime & type packages: `framer-motion`, `howler`, `@types/howler`, and `lucide-react`
- [x] Configure Starlight Storybook design system in `src/app/layout.tsx` (`Playfair Display` + `Plus Jakarta Sans`, `viewportFit: "cover"`) and `src/app/globals.css` (`#0B1120`, `#131E3A`, `#F59E0B`, `#FEF3C7`, `#DC2626`, `#10B981`, `.safe-top`, `.safe-bottom`)
- [x] Implement `src/lib/storyConfig.ts` (`StoryGift`, `StoryScene`, `STORY_SCENES` 1–8, `PRAYER_LINES`, and `getActiveScenes()` skipping Scene 2 when sender data is absent)
- [x] Build `src/components/story/SnowfallCanvas.tsx` (reduced-motion & tab-visibility aware), `src/components/story/GiftLanding.tsx` (tap-to-unlock gesture, zero pre-tap audio), and `src/components/story/StoryPlayer.tsx` (`max-w-[480px] h-[100dvh]`, 7/8-segment HUD, Pause/Mute, tap & keyboard navigation, Scene 8 prayer gate, Celebration stub)
- [x] Implement `src/app/page.tsx` with async `searchParams` `?demoSender=` preview support
- [x] Pass `npx.cmd tsc --noEmit`, `npm.cmd run lint`, `npm.cmd run build`, and `tests/day1.test.mjs`

---

## Day 2 — Dec 16, 2026: Audio Engine & Spoken Script
**Goal**: Finalize the 8-scene voice-over script (~10–18s per scene) and build the Howler.js audio engine with mobile unlock, BGM ducking, and voice-over-driven progression.

- [x] Write final 8-scene Gospel script (`vo-01-greeting` through `vo-08-prayer`, ~2–2.5 min total) including universal phrasing for Scene 2
- [x] Build `src/lib/audioManager.ts` wrapping `howler` (BGM loop at 35% volume, ducking to 18% during voice-over, smooth fades, pause/resume, mute/unmute)
- [x] Wire `StoryPlayer.tsx` auto-advance to voice-over `onend` events (with clean duration fallback when silent/muted)
- [x] Test Web Audio unlock, pause/resume, and ducking on mobile browsers using placeholder audio tracks

---

## Day 3 — Dec 17, 2026: Core Scenes (Scenes 1, 2, 4, 5, 6, 7)
**Goal**: Replace Day 1 scene placeholders with crafted, animated Starlight Storybook scene components.

- [x] Build `Scene1Greeting.tsx` (kinetic gold serif *"Merry Christmas"*, bokeh & starlight sparkles)
- [x] Build `Scene2SenderTribute.tsx` (circular sender portrait with golden halo, initials fallback, animated name & optional note card)
- [x] Build `Scene4Reason.tsx`, `Scene5PerfectGift.tsx`, `Scene6EternalLife.tsx` (rising light particles + *John 3:16 · Romans 6:23*), and `Scene7Receive.tsx` (open-hands / glowing heart motif)
- [x] Polish crossfade transitions and kinetic typography timing inside `StoryPlayer.tsx`

---

## Day 4 — Dec 18, 2026: Hero Scene 3 (The Birth of Jesus) & 2D Layered Art
**Goal**: Source/create cohesive 2D storybook illustration layers and build the hero 2.5D parallax Nativity scene.

- [x] Consume and catalog the 16 separated Nativity SVG assets (`< 31 KB` combined) and 17 ordered layers under `public/scenes/nativity/` in `src/lib/nativityAssets.ts`
- [x] Build `src/lib/nativityChoreography.ts` and `Scene3Birth.tsx` with a progress-driven 12-second, five-shot camera sequence (`Star → Shepherds → Jesus → Wise Men → Panorama`), depth parallax, and pause/reduced-motion-safe ambient star, manger, and angel animations
- [x] Wire `preloadNativityAssets()` on gift open in `StoryPlayer.tsx` and verify all assets, math, and structural invariants with `tests/day4.test.mjs`

---

## Day 5 — Dec 19, 2026: Scene 8 (Prayer of Salvation) & Celebration Screen
**Goal**: Build the interactive line-by-line prayer experience and the full post-prayer Celebration & Next Steps screen.

- [ ] Build `Scene8Prayer.tsx` with line-by-line highlighting synced to prayer timestamps, *"Amen, I Prayed This"* emerald CTA, and *"Read again"* replay button
- [ ] Build `CelebrationScreen.tsx` with golden starlight burst, welcoming message, next-step Scripture/reading links (e.g., YouVersion), **Replay**, and **"Send This Gift to Someone You Love"** CTA
- [ ] Verify Scene 8 never auto-advances or allows accidental right-tap skips

---

## Day 6 — Dec 20, 2026: Voice-Over Recording & Audio Polish
**Goal**: Record, clean, export, and integrate the real narration and ambient Christmas soundtrack.

- [ ] Record all 8 voice-over clips in a quiet room and enhance clarity with Adobe Podcast Enhance
- [ ] Export mono 96–128 kbps MP3s (`public/audio/vo-01-greeting.mp3` … `vo-08-prayer.mp3`) and royalty-free loop (`public/audio/soundtrack.mp3`), keeping total audio bundle `< 2 MB`
- [ ] Run offline **Whisper** (segment/word-level timestamps) on the recorded voice-overs to generate accurate caption & `vo-08-prayer.mp3` line-by-line highlight timestamps, then save the reviewed JSON timings in `src/lib/storyConfig.ts` (or `src/data/transcripts.json`)
- [ ] Verify seamless audio transitions, ducking ratios (35% → 18%), and end-of-prayer swell

---

## Day 7 — Dec 21, 2026: Supabase Personalizer (`/create` & `/g/[slug]`)
**Goal**: Enable anyone to create and share personalized Gospel gift links with name, short note, and compressed photo.

- [ ] Provision Supabase project: create `public.gifts` table (`id`, `slug`, `sender_name`, `recipient_name`, `short_note`, `photo_url`, `created_at`) and public `sender-photos` storage bucket with safe policies
- [ ] Install `@supabase/supabase-js` and `browser-image-compression`; create `src/lib/supabase.ts`
- [ ] Build `POST /api/gifts` (`src/app/api/gifts/route.ts`) with input length validation, 7-char short slug generation, and photo upload handling
- [ ] Build `/create` (`src/app/create/page.tsx` + `PersonalizeForm.tsx`) with 400×400 `< 80 KB` client-side photo compression, live preview, Web Share API, and Copy Link
- [ ] Build `/g/[slug]` (`src/app/g/[slug]/page.tsx`) fetching personalized `StoryGift` from Supabase with graceful fallback if slug is not found

---

## Day 8 — Dec 22, 2026: Dynamic Social Previews & Vercel Deployment
**Goal**: Ship dynamic Messenger/WhatsApp/iMessage preview cards and deploy to HTTPS on Vercel.

- [ ] Build `src/app/g/[slug]/opengraph-image.tsx` rendering dynamic Starlight Storybook preview cards (e.g., *"Andrey sent you a special Christmas Gift"*)
- [ ] Configure `metadataBase` and OpenGraph / Twitter metadata in `src/app/layout.tsx` and `src/app/g/[slug]/page.tsx`
- [ ] Deploy to Vercel with Supabase environment variables and optional Vercel Analytics
- [ ] Validate rich link previews across Messenger, WhatsApp, Viber, and iMessage

---

## Day 9 — Dec 23, 2026: Real-Device QA & Polish
**Goal**: Stress-test the complete mobile experience on real iOS and Android devices over cellular networks.

- [ ] Test end-to-end on physical iPhone (iOS Safari) and Android (Chrome) over 4G/5G
- [ ] Verify audio unlock, background/tab-switch pause, mute persistence, and zero audio drift
- [ ] Audit iOS notch/home-indicator safe areas, `100dvh` behavior, image loading states, and zero horizontal overflow at `360px`–`430px`
- [ ] Fix any discovered layout flicker, upload edge cases, or typography clipping

---

## Day 10 — Dec 24, 2026: Christmas Eve Soft Launch
**Goal**: Release *The Greatest Gift* to friends, family, and community ahead of Christmas Day.

- [ ] Run final production smoke check (`tsc`, `lint`, `build`, live `/`, `/create`, and `/g/[slug]` creation + sharing)
- [ ] Send initial personalized gift links to close friends and family
- [ ] Monitor Vercel logs & Supabase storage/database health during initial sharing wave
- [ ] Celebrate & share widely for Christmas!
