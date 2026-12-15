# The Greatest Gift — Christmas Gospel Interactive Storytelling

> A responsive, **mobile-first interactive storytelling web app** sharing the true meaning of Christmas — the birth of Jesus Christ, the Perfect Gift, who offers us the Gift of Eternal Life — culminating in a voice-guided **Prayer of Salvation** and a **"Send This Gift to Someone You Love"** viral sharing loop.

**Target Launch**: Before **December 25, 2026** (Christmas Eve soft launch on **December 24, 2026**).

---

## What This Project Is About

*The Greatest Gift* turns the Christmas Gospel message into an intimate, Instagram-Stories-style vertical storybook designed for `360px–430px` portrait phones:

- **Zero-friction mobile audio**: A glowing *"Tap to Open Your Gift"* landing screen unlocks mobile Web Audio and starts a warm ambient Christmas soundtrack that automatically ducks under the voice-over.
- **Personal yet scalable**: Anyone can personalize a gift link (`/g/[slug]`) with their name, profile photo, and optional short note. Links without sender data cleanly skip Scene 2 (7 scenes instead of 8).
- **Accessible live captions**: Synced top-positioned captions on Scenes 1–7 and line-by-line highlighted prayer lines on Scene 8, powered by an offline Whisper timestamp pipeline.
- **Viral sharing loop**: After the Prayer of Salvation, viewers can immediately create and share their own personalized gift link with someone they love.

---

## Storyboard Visual Flow

```mermaid
flowchart TD
    L0["Step 0: Gift Landing<br/>'Tap to Open Your Gift'<br/>(Unlocks Mobile Audio + Starts BGM)"]
    S1["Scene 1: Greeting<br/>'Merry Christmas!'<br/>Kinetic Gold Typography + Starlight/Snow"]
    D1{"Personalized link<br/>with sender data?"}
    S2["Scene 2 (Optional): Sender Tribute<br/>Circular Sender Photo + Halo + Note<br/>(Universal Voice-Over)"]
    S3["Scene 3: The Birth of Jesus ★<br/>17-layer Nativity<br/>Star → Shepherds → Jesus → Wise Men → Panorama"]
    S4["Scene 4: The Reason for Christmas<br/>Star of Bethlehem Rays + Ridge Silhouette"]
    S5["Scene 5: The Perfect Gift<br/>Radiant Crimson & Gold Gift + Light Rays"]
    S6["Scene 6: The Gift of Eternal Life<br/>Rising Embers + Romans 6:23b / John 3:16"]
    S7["Scene 7: How to Receive It<br/>Open Hands & Glowing Heart Invitation"]
    S8["Scene 8: Prayer of Salvation<br/>Line-by-Line Synced Prayer + VO<br/>Gate: 'Amen, I Prayed This'"]
    C1["Step 9: Celebration & Next Steps<br/>Bible Reading Link + Replay"]
    C2["Step 10: /create Personalizer<br/>Name + Note + Compressed Photo → /g/[slug]"]

    L0 --> S1
    S1 --> D1
    D1 -->|Yes| S2
    D1 -->|No — Skip Scene 2| S3
    S2 --> S3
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
| **0** | **Landing (`GiftLanding`)** | Falling snow + spring-animated gift box (*"A special Christmas gift from [Sender]"* when personalized). | Silent until tap; tap unlocks Web Audio & fades in BGM (`35%`). |
| **1** | **Merry Christmas** | Kinetic Playfair Display heading, golden bokeh orbs, and 8-point Starlight SVG emblem. | BGM ducks to `18%`; `vo-01-greeting.mp3` plays & auto-advances. |
| **2** | **Sender Tribute *(Optional)*** | Skipped if no sender data. Circular portrait with rotating golden halo, initials fallback, *"From [Name]"* badge, optional note card. | Universal `vo-02-sender.mp3` plays. |
| **3** | **The Birth of Jesus** | **Hero 2D Layered Scene (Day 4)**: 16 separated Nativity SVGs / 17 ordered layers with 12-second, five-shot camera sequence (`Star → Shepherds → Jesus → Wise Men → Panorama`), parallax depth, and ambient Star/manger/angel motion. | `vo-03-birth.mp3` plays. |
| **4** | **The Reason for Christmas** | Animated Star of Bethlehem radial light beams over a Bethlehem ridge silhouette. | `vo-04-reason.mp3` plays. |
| **5** | **The Perfect Gift** | Animated Radiant Gift SVG (crimson box, golden ribbon & bow) with rotating light rays & sparkles. | `vo-05-perfect-gift.mp3` plays. |
| **6** | **The Gift of Eternal Life** | Rising golden embers + illuminated Scripture card (*Romans 6:23b* & *John 3:16*). | `vo-06-eternal-life.mp3` plays. |
| **7** | **How to Receive It** | Open Hands & Glowing Heart SVG with breathing emerald-and-gold aura. | `vo-07-receive.mp3` plays. |
| **8** | **Prayer of Salvation** | Auto-advance pauses (Prayer Gate). Lines highlight one-by-one in sync with voice-over + **"Amen, I Prayed This"** & **"Read again"**. | `vo-08-prayer.mp3` plays; BGM swells warmly (`35%`) on completion. |
| **9** | **Celebration & Next Steps** | Golden starlight burst, warm welcome, Bible reading link, **Replay**, and **"Send This Gift to Someone You Love"**. | Ambient BGM plays softly. |
| **10** | **`/create` Personalizer** | Name, optional short note, client-compressed photo (`< 80 KB`) → Supabase → shareable `/g/[slug]` with dynamic OG preview card. | Soft/muted toggle. |

---

## 10-Day Christmas Roadmap (Dec 15 – Dec 24, 2026)

> **Living Roadmap**: Whenever a milestone is completed, this README, `docs/ROADMAP.md`, and Page 4 (`4. 10-Day Roadmap`) of `christmas-gospel-flow.drawio` are updated together.

- [x] **Day 1 (Dec 15) — Project Scaffold, Design System & Codex Onboarding**: Next.js 15 + Tailwind v4 + Framer Motion + Howler.js scaffold, Starlight Storybook tokens, `100dvh` mobile `StoryPlayer` shell, `GiftLanding`, `SnowfallCanvas`, `AGENTS.md`, and `docs/`.
- [x] **Day 2 (Dec 16) — Audio Engine, Spoken Script & Whisper Pipeline**: 8-scene English + Taglish script (`docs/SCRIPT.md`), Howler.js `audioManager.ts` with tap-to-unlock & BGM ducking (`35%` → `18%`), 9 synthesized placeholder MP3s, `src/data/transcripts.json`, `scripts/import-whisper.mjs`, and `visibilitychange` auto-pause.
- [x] **Day 3 (Dec 17) — Core Scenes (1, 2, 4, 5, 6, 7), Top Captions & Swipe Polish**: 6 animated SVG/Framer Motion scene components, upper readable live-caption bar below the HUD, and horizontal swipe navigation honoring the Scene 8 Prayer Gate.
- [x] **Day 4 (Dec 18) — Hero Scene 3 (Birth of Jesus) & 2D Layered Art**: 16 separated Nativity SVGs / 17 layers in `public/scenes/nativity/`, `nativityAssets.ts` + `nativityChoreography.ts`, [12-second, five-shot sequence](docs/sessions/day4-cinematic-nativity.md) in `Scene3Birth.tsx`, and `preloadNativityAssets()` on gift open.
- [ ] **Day 5 (Dec 19) — Scene 8 (Prayer of Salvation) & Celebration Screen**: Dedicated `Scene8Prayer.tsx` and full `CelebrationScreen.tsx` with next steps & share CTA.
- [ ] **Day 6 (Dec 20) — Voice-Over Recording & Whisper Timestamps**: Record final 8 voice-over clips, enhance with Adobe Podcast Enhance, run offline Whisper to generate exact `src/data/transcripts.json` timings, and add royalty-free soundtrack.
- [ ] **Day 7 (Dec 21) — Supabase Personalizer (`/create` & `/g/[slug]`)**: Supabase `gifts` table + `sender-photos` bucket, client-side photo compression (`< 80 KB`), `POST /api/gifts`, and Web Share API.
- [ ] **Day 8 (Dec 22) — Dynamic Social Previews & Production Polish**: Dynamic `/g/[slug]/opengraph-image.tsx` cards for Messenger, WhatsApp, Viber, and iMessage.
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
