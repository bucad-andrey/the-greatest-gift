# The Greatest Gift — Christmas Gospel Interactive Storytelling

## Cinematic review

Run `npm.cmd run dev` with Node 22.16+ and open [three shots](http://localhost:3000/?preview=cinema) or the [extended storyboard](http://localhost:3000/?preview=journey&demoSender=Andrey). The standard URL keeps the existing experience. See [controls and decisions](docs/features/journey.md) and the [Antigravity brief](docs/features/art-brief.md).

- [x] Implement the development preview, four-direction controller and illustrative story sequences.
- [ ] Approve final artwork, verify on physical devices and promote the revised player.

> A responsive, **mobile-first interactive storytelling web app** sharing the true meaning of Christmas — the birth of Jesus Christ, the Perfect Gift, who offers us the Gift of Eternal Life — culminating in a voice-guided **Prayer of Salvation** and a **"Send This Gift to Someone You Love"** viral sharing loop.

**Target Launch**: Before **December 25, 2026** (Christmas Eve soft launch on **December 24, 2026**).

---

## What This Project Is About

*The Greatest Gift* turns the Christmas Gospel message into an intimate, Instagram-Stories-style vertical storybook designed for `360px–430px` portrait phones:

- **Tactile Guided Interactive Pacing**: A **Wax-Sealed Christmas Envelope** opens into a personal Christmas Letter Card that flies up into the **Star of Bethlehem**, guiding viewers through a **6-beat interactive Nativity** (*Star → Manger → Wise Men → Baby Jesus → Shepherds → Gathering + Angels Descending* with *"Joy to the World!"* chime) and a **4-beat Gospel Redemption Arc** (Cross silhouette, Press & Hold at the Cross, Roll the Tomb Stone Away, and Open Hands to Receive) with accessible tap fallbacks.
- **Zero-friction mobile audio**: Tapping *"Tap to Open Your Gift"* unlocks mobile Web Audio, preloads Nativity SVGs, and starts a warm ambient Christmas soundtrack that automatically ducks under the voice-over and supports `playChime()` cues.
- **Personal yet scalable**: Anyone can personalize a gift link (`/g/[slug]`) with their name, profile photo, and optional short note. Links without sender data cleanly skip Scene 2 (7 scenes instead of 8).
- **Accessible live captions**: Synced top-positioned captions on Scenes 1–7 and line-by-line highlighted prayer lines on Scene 8, powered by an offline Whisper timestamp pipeline.
- **Viral sharing loop**: After the Prayer of Salvation, viewers can immediately create and share their own personalized gift link with someone they love — backed by an anti-scam **"Teaser Note Snippet"** social preview card spec on Day 8.

---

## Storyboard Visual Flow

```mermaid
flowchart TD
    L0["Step 0: Wax-Sealed Envelope<br/>'Tap to Open Your Gift'<br/>(Unlocks Mobile Audio + Preloads SVGs)"]
    S1["Scene 1: Opened Letter Card<br/>'Merry Christmas!'<br/>Kinetic Gold Typography + Starlight/Snow"]
    D1{"Personalized link<br/>with sender data?"}
    S2["Scene 2 (Optional): Letter Note<br/>Circular Sender Photo + Halo + Note<br/>(Universal Voice-Over)"]
    S3["Scene 3: 6-Beat Interactive Nativity ★<br/>Envelope Fly-Up → Star → Manger → Wise Men<br/>→ Jesus → Shepherds → Angels + 'Joy to the World!'"]
    S4["Scene 4: Why He Came (Penalty of Sin)<br/>Manger Beam → Cross Silhouette · Tap/Swipe"]
    S5["Scene 5: The Cross (Crucified for Us)<br/>Press & Hold 'Lay It at the Cross'"]
    S6["Scene 6: Buried & Risen (Empty Tomb)<br/>Swipe Right to Roll Stone · Romans 6:23b / John 3:16"]
    S7["Scene 7: The Free Gift (Receive It)<br/>Tap to Open Your Hands & Heart"]
    S8["Scene 8: Prayer of Salvation<br/>Line-by-Line Synced Prayer + VO<br/>Gate: 'Amen, I Prayed This'"]
    C1["Step 9: Celebration & Next Steps<br/>Bible Reading Link + Replay"]
    C2["Step 10: /create Personalizer<br/>Name + Note + Compressed Photo → /g/[slug]<br/>(Day 8 Teaser Note Snippet OG Card)"]

    L0 --> S1
    S1 --> D1
    D1 -->|Yes| S2
    D1 -->|No — Follow the Star ↑| S3
    S2 -->|"Follow the Star ↑"| S3
    S3 --> S4
    S4 --> S5
    S5 --> S6
    S6 --> S7
    S7 --> S8
    S8 -->|"Taps 'Amen, I Prayed This'"| C1
    C1 -->|"Send This Gift to Someone You Love"| C2
    C2 -.->|"New recipient opens link"| L0
```

### Scene-by-Scene Breakdown (8 Scenes + Bookends)

| Step | Screen / Scene | Visual & Interaction Direction | Audio Behavior |
| :---: | :--- | :--- | :--- |
| **0** | **Landing (`GiftLanding`)** | Falling snow + animated **Wax-Sealed Christmas Envelope** (*"A special Christmas gift from [Sender]"* when personalized). | Silent until tap; tap unlocks Web Audio, preloads Nativity SVGs & fades in BGM (`35%`). |
| **1** | **Merry Christmas** | Opened Christmas Letter Card with Playfair Display heading, golden bokeh, and 8-point Starlight SVG emblem. | BGM ducks to `18%`; `vo-01-greeting.mp3` plays; Guided pacing waits for `"Follow the Star ↑"` / `"Read Note →"`. |
| **2** | **Sender Tribute *(Optional)*** | Skipped if no sender data. Opened Letter Card with circular portrait, rotating golden halo, initials fallback, *"From [Name]"* badge, optional note, and `"Follow the Star ↑"` fly-up. | Universal `vo-02-sender.mp3` plays; waits for swipe-up / tap fly-up into Scene 3. |
| **3** | **The Birth of Jesus** | **Hero 6-Beat Interactive Nativity**: Envelope flies into the Star → 6 tactile beats (`Star` → `Manger` → `Wise Men` → `Baby Jesus` → `Shepherds` → `Gathering + Angels Descending`) across 16 SVGs / 17 layers (`800:500` frame) with 6-dot beat indicator. | `vo-03-birth.mp3` plays; Beat 5 triggers `joy-to-the-world.mp3` chime (`playChime()`). |
| **4** | **Why He Came *(Penalty of Sin)*** | Star of Bethlehem & ridge SVG; tap/swipe morphs the manger beam into a **wooden Cross silhouette** on the ridge. | `vo-04-reason.mp3` plays; waits for tap/swipe reveal + `"Continue →"`. |
| **5** | **The Cross *(Crucified for Us)*** | Crimson & gold Cross motif; **Press & Hold ("Hold to lay your burdens at the Cross")** with golden progress ring (+ tap fallback) dissolves shadows into light rays. | `vo-05-perfect-gift.mp3` plays; waits for hold/tap + `"Continue →"`. |
| **6** | **Buried & Risen *(Empty Tomb)*** | Inline SVG Stone Tomb; **Swipe Right to Roll the Stone Away** (+ tap fallback) floods sunrise gold, rising embers, and illuminated *Romans 6:23b* & *John 3:16* card. | `vo-06-eternal-life.mp3` plays; waits for stone roll + `"Continue →"`. |
| **7** | **The Free Gift *(Receive It)*** | Open Hands & Glowing Heart SVG; **Tap to Open Your Hands & Receive** blooms the emerald-and-gold salvation aura. | `vo-07-receive.mp3` plays; waits for open-hands tap into Prayer. |
| **8** | **Prayer of Salvation** | Auto-advance pauses (Prayer Gate). Lines highlight one-by-one in sync with voice-over + **"Amen, I Prayed This"** & **"Read again"**. | `vo-08-prayer.mp3` plays; BGM swells warmly (`35%`) on completion. |
| **9** | **Celebration & Next Steps** | Golden starlight burst, warm welcome, Bible reading link, **Replay**, and **"Send This Gift to Someone You Love"**. | Ambient BGM plays softly. |
| **10** | **`/create` Personalizer** | Name, optional short note, client-compressed photo (`< 80 KB`) → Supabase → shareable `/g/[slug]` with Day 8 **Teaser Note Snippet** anti-scam `1200×630` OG card. | Soft/muted toggle. |

---

## 10-Day Christmas Roadmap (Dec 15 – Dec 24, 2026)

> **Living Roadmap**: Whenever a milestone is completed, this README, `docs/ROADMAP.md`, and Page 4 (`4. 10-Day Roadmap`) of `christmas-gospel-flow.drawio` are updated together.

- [x] **Day 1 (Dec 15) — Project Scaffold, Design System & Codex Onboarding**: Next.js 15 + Tailwind v4 + Framer Motion + Howler.js scaffold, Starlight Storybook tokens, `100dvh` mobile `StoryPlayer` shell, `GiftLanding`, `SnowfallCanvas`, `AGENTS.md`, and `docs/`.
- [x] **Day 2 (Dec 16) — Audio Engine, Spoken Script & Whisper Pipeline**: 8-scene English + Taglish script (`docs/SCRIPT.md`), Howler.js `audioManager.ts` with tap-to-unlock & BGM ducking (`35%` → `18%`), 9 synthesized placeholder MP3s, `src/data/transcripts.json`, `scripts/import-whisper.mjs`, and `visibilitychange` auto-pause.
- [x] **Day 3 (Dec 17) — Core Scenes (1, 2, 4–7), Envelope/Letter Flow & 4-Beat Redemption Arc**: Wax-sealed envelope `GiftLanding`, opened letter cards with `"Follow the Star ↑"` fly-up, 4-beat interactive Gospel Redemption Arc (Cross silhouette, Press & Hold, Roll Stone Empty Tomb, Open Hands), Guided Interactive Pacing, upper live-caption bar, and swipe polish.
- [x] **Day 4 (Dec 18) — Hero Scene 3 (Birth of Jesus), 6-Beat Interactive Nativity & Chime**: 16 separated Nativity SVGs / 17 layers in `public/scenes/nativity/`, `nativityAssets.ts` + 6-beat interactive `nativityChoreography.ts` (`NATIVITY_BEATS`), `Scene3Birth.tsx` tactile progression + descending angels + `joy-to-the-world.mp3` chime (`audioManager.playChime()` / `stopChimes()`), and `preloadNativityAssets()` on gift open.
- [x] **Day 5 (Dec 19) — Scene 8 (Prayer of Salvation) & Celebration Screen**: Dedicated `Scene8Prayer.tsx` and full `CelebrationScreen.tsx` with next steps & share CTA.
- [ ] **Day 6 (Dec 20) — Voice-Over Recording & Whisper Timestamps**: Record final 8 voice-over clips, enhance with Adobe Podcast Enhance, run offline Whisper to generate exact `src/data/transcripts.json` timings, and add royalty-free soundtrack.
- [ ] **Day 7 (Dec 21) — Supabase Personalizer (`/create` & `/g/[slug]`)**: Supabase `gifts` table + `sender-photos` bucket, client-side photo compression (`< 80 KB`), `POST /api/gifts`, and Web Share API.
- [ ] **Day 8 (Dec 22) — Dynamic Social Previews & Production Polish**: Dynamic `/g/[slug]/opengraph-image.tsx` implementing the anti-scam **"Teaser Note Snippet"** `1200×630` card spec (`docs/ARCHITECTURE.md` §4) for Messenger, WhatsApp, Viber, and iMessage.
- [ ] **Day 9 (Dec 23) — Real-Device Mobile QA**: End-to-end testing on physical iOS Safari & Android Chrome over 4G/5G.
- [ ] **Day 10 (Dec 24) — Christmas Eve Soft Launch**: Share first personalized links with friends and family ahead of Christmas Day.

---

## Tech Stack & Design System

- **Framework**: Next.js 15 (App Router, React 19, TypeScript `strict: true`)
- **Styling**: Tailwind CSS v4 (*Starlight Storybook* palette: Midnight `#0B1120`, Deep Navy `#131E3A`, Starlight Gold `#F59E0B`, Warm Cream `#FEF3C7`, Christmas Crimson `#DC2626`, Salvation Emerald `#10B981`; Fonts: *Playfair Display* + *Plus Jakarta Sans*)
- **Motion & Audio**: Framer Motion + Howler.js + Lucide React
- **Backend & Hosting**: Supabase (Postgres + Storage, planned Day 7) & Vercel

---

## Local Development & Phone Preview

```powershell
# Install dependencies
npm.cmd install

# Run local dev server (Turbopack)
npm.cmd run dev

# Preview on your phone over the same Wi-Fi
npm.cmd run dev -- -H 0.0.0.0
```

- Default 7-scene story (skips Scene 2): `http://localhost:3000/`
- Personalized 8-scene preview (includes Scene 2): `http://localhost:3000/?demoSender=Andrey`

### Verification Suite
```powershell
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd run build
node --experimental-strip-types --test tests/day1.test.mjs
node --experimental-strip-types --test tests/day2.test.mjs
node --experimental-strip-types --test tests/day3.test.mjs
node --experimental-strip-types --test tests/day4.test.mjs
```

---

## Project Documentation & Living Diagrams

- **[christmas-gospel-flow.drawio](./christmas-gospel-flow.drawio)** — Editable 5-tab master diagram (`1. User Flow`, `2. System Architecture`, `3. Storyboard (Visual Flow)`, `4. 10-Day Roadmap`, `5. Scene 3 Shot Storyboard`)
- **[AGENTS.md](./AGENTS.md)** — Shared engineering guide & invariants for AI coding agents (Codex / Antigravity) and collaborators
- **[docs/ROADMAP.md](./docs/ROADMAP.md)** — Detailed day-by-day task checklist
- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — 3-tier system architecture, Supabase schema, and asset conventions
- **[docs/SCRIPT.md](./docs/SCRIPT.md)** — 8-scene recording script (Conversational English + Natural Taglish)
