# Architecture & Storyboard Specification

## December 17 revision

The [cinematic player and sequence diagram](features/journey.md) define the development experience. [Artwork delivery](features/art-brief.md) and tabs 6–10 of the master diagram govern the new compositions. The earlier six-beat player below remains the production fallback during review.

> Reference architecture for **The Greatest Gift** (`c:\Andrey\The Gospel`), aligned with the editable multi-page diagram in `christmas-gospel-flow.drawio`.

---

## 1. Visual Diagram Reference (`christmas-gospel-flow.drawio`)

The root file `christmas-gospel-flow.drawio` is the **living master diagram** for this repository and contains five authoritative tabs:
1. **`1. User Flow`** — End-to-end recipient journey (Wax-Sealed Envelope → Letter Fly-Up → 6-Beat Nativity → 4-Beat Gospel Redemption Arc → Scene 8 Prayer Gate), optional Scene 2 sender branch, and viral `/create` sharing loop.
2. **`2. System Architecture`** — 3-tier interaction across the Mobile Browser Client, Next.js App Router on Vercel, and Supabase Postgres + Storage.
3. **`3. Storyboard (Visual Flow)`** — Mobile phone-frame visual, gesture, & audio storyboard across all 8 scenes plus landing, celebration, and `/create` bookends (including the Day 8 Teaser Note Snippet OG spec).
4. **`4. 10-Day Roadmap`** — Visual 2-phase timeline of the Dec 15–24 shipping milestones.
5. **`5. Scene 3 Shot Storyboard`** — 6-beat interactive Nativity choreography (`Star → Manger → Wise Men → Baby Jesus → Shepherds → Gathering + Angels Descending & "Joy to the World!"`) across 16 SVGs and 17 ordered layers.

> **Living Diagram Rule**: Every major change to the plan, user flow, architecture, storyboard, or roadmap MUST be reflected in `christmas-gospel-flow.drawio`. Always update an existing tab or add a new page/tab in the **same file**; only create a separate `.drawio` file if the diagram is unrelated to the development flowcharts here.

---

## 2. 3-Tier System Architecture

```mermaid
flowchart LR
    subgraph Client["Tier 1: Mobile-First Client (Next.js + Tailwind + Framer Motion + Howler.js)"]
        Landing["GiftLanding<br/>(Wax-Sealed Envelope · Tap to Unlock Audio)"]
        Player["StoryPlayer Engine<br/>(Guided Interactive Pacing · 7/8 Scenes + HUD)"]
        Audio["Audio Manager (Howler.js)<br/>(BGM Loop + Scene VO + Ducking + playChime)"]
        Creator["/create Personalizer<br/>(Name + Note + Photo Compress)"]
    end

    subgraph NextServer["Tier 2: Next.js 15 App Router (Vercel Edge / Serverless)"]
        PageHome["/ (Default Story, skips Scene 2)"]
        PageGift["/g/[slug] (Personalized Story)"]
        OG["/g/[slug]/opengraph-image.tsx<br/>(Dynamic Messenger / WhatsApp Card)"]
        API["POST /api/gifts<br/>(Validate + Short Slug + Persist)"]
    end

    subgraph Supabase["Tier 3: Supabase (Postgres + Storage)"]
        DB[("Postgres: public.gifts<br/>id, slug, sender_name, recipient_name, short_note, photo_url, created_at")]
        Storage[("Storage Bucket: sender-photos<br/>Public CDN URLs (< 80 KB WebP/JPEG)")]
    end

    PageHome --> Landing
    PageGift --> Landing
    Landing --> Player
    Player <--> Audio
    Creator -->|"Compressed Image + Metadata"| API
    API --> Storage
    API --> DB
    PageGift --> DB
    OG --> DB
```

### Layer Responsibilities
- **Tier 1 — Mobile Client (`src/components/`)**:
  - Locked to `h-[100dvh] w-full max-w-[480px] mx-auto overflow-hidden` on a Bethlehem Midnight `#0B1120` → Deep Navy `#131E3A` canvas.
  - `GiftLanding` renders an animated **Wax-Sealed Christmas Envelope** (crimson wax seal + golden starlight emblem), prevents any pre-tap audio playback, unlocks Web Audio, and triggers `preloadNativityAssets()` on *"Tap to Open Your Gift"*.
  - `StoryPlayer` manages scene state (`"landing" | "playing" | "celebration"`), segmented HUD, **Guided Interactive Pacing** (voice-overs play and highlight captions cleanly while Scenes 1–7 wait for the user's tactile gesture or `"Next →"` fallback rather than auto-skipping), optional Scene 2 branching, and the Scene 8 prayer gate.
  - On Day 7+, `/create` uses `browser-image-compression` on-device (target `400×400`, `< 80 KB`) before submitting to `POST /api/gifts`.
- **Tier 2 — Next.js 15 App Router on Vercel (`src/app/`)**:
  - `/` renders the non-personalized default story (or `?demoSender=` preview during Day 1–6 development).
  - `/g/[slug]` (Day 7+) fetches the gift row server-side from Supabase and passes `StoryGift` to `StoryPlayer`.
  - `/g/[slug]/opengraph-image.tsx` (Day 8) generates a personalized preview card for Messenger, WhatsApp, Viber, and iMessage crawlers.
  - `POST /api/gifts` (Day 7+) validates payload bounds, uploads compressed sender avatar to Storage, generates a 7-character short slug, and inserts into `public.gifts`.
- **Tier 3 — Supabase Postgres & Storage (Day 7+)**:
  - Single lightweight table `public.gifts` (zero auth barrier for gift senders or recipients) plus public read CDN bucket `sender-photos`.

---

## 3. Supabase Data Model (Planned Day 7)

```sql
create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,            -- e.g. "k7m9p2x" (7-char short slug)
  sender_name text not null,            -- e.g. "Andrey" (max 40 chars)
  recipient_name text,                  -- optional, e.g. "Maria" (max 40 chars)
  short_note text,                      -- optional 1-line note (max 140 chars)
  photo_url text,                       -- optional Supabase Storage public URL
  created_at timestamptz default now()
);

create index idx_gifts_slug on public.gifts (slug);
```

- **Storage Bucket**: `sender-photos` (public read, write restricted to validated server uploads via `POST /api/gifts` or scoped upload rules; images pre-compressed client-side to `<= 80 KB`).

---

## 4. Dynamic OpenGraph Preview Strategy — "Teaser Note Snippet" Anti-Scam Spec (Planned Day 8 — Documented Only)

> **Status**: **Specification only — NOT implemented yet.** `src/app/g/[slug]/opengraph-image.tsx` will be created on **Day 8** so Day 5–10 scope guards remain intact.

- **Target Route**: `src/app/g/[slug]/opengraph-image.tsx` (Next.js App Router `ImageResponse`, `1200×630`).
- **Visual Design**:
  - **Bethlehem Midnight (`#0B1120`)** & **Deep Navy (`#131E3A`)** card canvas with **Starlight Gold (`#F59E0B`)** border and luminous accents.
  - Subtle **Wax-Sealed Christmas Envelope** graphic matching the `GiftLanding` screen visually so recipients experience zero visual mismatch when tapping from Messenger, WhatsApp, Viber, or iMessage.
  - Circular sender portrait (or monogram initials fallback) sourced from `public.gifts`.
- **3 Copy Variants**:
  1. **Personalized with `short_note`**:
     - Headline: `"{sender_name} wrote you a Christmas note:"`
     - Teaser body: First ~35–45 characters of `short_note` fading into a soft blur (e.g., `"Wishing you peace this Christmas..."`)
     - Footer pill: `"Tap to open letter · 2-min interactive story"`
  2. **Personalized without `short_note`**:
     - Headline: `"{sender_name} left a Christmas letter for you"`
     - Footer pill: `"Tap to open · 2-min interactive story"`
  3. **Default / Missing Slug**:
     - Headline: `"A Christmas Letter For You — The Greatest Gift"`
     - Subcopy: `"An interactive story of hope, light, and love"`
- **Anti-Scam Guardrails**:
  - **Zero ALL-CAPS**, **zero exclamation spam**, and **zero `"FREE PRIZE / CLAIM NOW"` bait** phrasing.
  - Surfaces real sender identity (`sender_name`) and an authentic teaser excerpt upfront so shared links look personal, trustworthy, and non-spammy in mobile chat apps.

---

## 5. Audio & 2D Art Conventions

### Audio Assets (`public/audio/`)
- **Format**: Mono MP3, **96–128 kbps** (keeps the entire audio bundle `< 2 MB` for fast mobile loading over 4G/5G).
- **Target Duration**: **10–18 seconds per scene** (~2–2.5 minutes total story runtime).
- **File Naming**:
  - `public/audio/soundtrack.mp3` — Looping ambient Christmas/cinematic instrumental (starts at **35%** volume on gift open, smoothly ducks to **18%** under voice-overs, swells warmly after Scene 8 prayer).
  - `public/audio/vo-01-greeting.mp3` — Scene 1: *Merry Christmas*
  - `public/audio/vo-02-sender.mp3` — Scene 2: *Universal Sender Tribute* (*"Someone sent you this gift because you are very special to them."*)
  - `public/audio/vo-03-birth.mp3` — Scene 3: *The Birth of Jesus*
  - `public/audio/vo-04-reason.mp3` — Scene 4: *The Reason for Christmas*
  - `public/audio/vo-05-perfect-gift.mp3` — Scene 5: *The Perfect Gift*
  - `public/audio/vo-06-eternal-life.mp3` — Scene 6: *The Gift of Eternal Life*
  - `public/audio/vo-07-receive.mp3` — Scene 7: *The Free Gift (Receive It)*
  - `public/audio/vo-08-prayer.mp3` — Scene 8: *Prayer of Salvation* (paired with line-by-line highlight timestamps)
  - `public/audio/joy-to-the-world.mp3` — Synthesized ~6s descending *"Joy to the World!"* melody chime (`C5 → B4 → A4 → G4 → F4 → E4 → D4 → C4`) triggered via `audioManager.playChime()` (and cleaned up via `stopChimes()`) when Scene 3 reaches Beat 5 (`gathering-angels`), respecting `isMuted`, `isPaused`, and `document.visibilityState`. Combined placeholder audio bundle stays strictly `< 350 KB` (`< 2 MB` target for final Day 6 studio recordings).
- **Day 1 Guardrail**: Audio files are introduced on Day 2/Day 6; Day 1 performs Web Audio unlock without fetching `/audio/*.mp3` so zero 404 requests occur. Chime preloading for `joy-to-the-world.mp3` occurs strictly post-gesture inside `preloadScene(3)` / `playScene(3)`.

### 2D Layered Art (`public/scenes/`)
- **Scene 3 — The Birth of Jesus** uses 16 SVG files in `public/scenes/nativity/`. The 17 registered layers share an 800 × 500 coordinate system. The six angels use mirrored sprite groups. The stable, light, family and Wise Men share a depth to stay aligned.
  - Opening the gift preloads the assets (`preloadNativityAssets()`). The manifest and preview describe static groups.
  - **6-Beat Interactive Nativity Choreography (`src/lib/nativityChoreography.ts` & `Scene3Birth.tsx`)**:
    - Preserves the Day 4 continuous-progress math (`computeNativityCamera`, `computeLayerReveal`, `computeParallaxOffsetPct`, `computePeripheralOpacity`) alongside the 6-beat interactive state machine (`NATIVITY_BEATS`, `computeInteractiveNativityCamera`, `isLayerVisibleInBeat`, `getAngelDescentOffsetPct`):
      - **Beat 0 (`star`)**: Envelope flies up into the Star of Bethlehem (`1.55×`, `Y +26%`) → **Drag down / Tap** to reveal the Manger.
      - **Beat 1 (`manger`)**: Manger & snowy Bethlehem hill revealed (`1.10×`, `Y +4%`) → **Swipe right →** to see the Wise Men.
      - **Beat 2 (`wise-men`)**: 3 Wise Men & 3 camels under the star (`1.08×`, `X -3.6%`, `Y +0.6%`) → **← Swipe left** to see Baby Jesus.
      - **Beat 3 (`jesus`)**: Manger close-up (`1.40×`, `Y -19%`) with Baby Jesus, Mary & Joseph (peripheral side layers cleared) → **← Swipe left** to visit the Shepherds.
      - **Beat 4 (`shepherds`)**: Shepherds (*Pastores*), sheep & left angel choir (`1.08×`, `X +3.6%`, `Y +0.6%`) → **Swipe right →** to gather at the Manger.
      - **Beat 5 (`gathering-angels`)**: Full `1.0×` panorama (`0%, 0%`) revealing all 17 layers as both left & right angel choirs descend smoothly (`translateY(-28% → 0%)`) with *"Joy to the World!"* chime (`joy-to-the-world.mp3`) & floating notes → **"Why did He come? →"**.
  - CSS pauses floating and breathing effects with playback (`isPaused ? "paused" : "running"`). Reduced motion locks camera/descent transforms cleanly and shows all controls as accessible taps.
- **Supporting Scenes (`Scenes 1, 2, 4–7`)**:
  - **Letter Scenes (`Scene1Greeting`, `Scene2SenderTribute`)**: Styled as opened Christmas Letter Cards resting above an unsealed envelope pocket with `"Follow the Star ↑"` swipe-up & tap fly-up transition into Scene 3.
  - **4-Beat Gospel Redemption Arc (`Scenes 4–7`)**: Cohesive Bethlehem Midnight & Starlight Gold inline SVGs + tactile gestures (Cross silhouette reveal, Press & Hold *"Lay It at the Cross"*, Swipe Right to Roll the Tomb Stone Away + *John 3:16 · Romans 6:23*, and Tap to Open Your Hands & Receive).

---

## 6. Complete 8-Scene + Bookends Storyboard (Steps 0–10)

| Step | Screen / Scene | Visual & 2D Interactive Direction | Audio & Guided Navigation Behavior |
| :--- | :--- | :--- | :--- |
| **0** | **Gift Landing** (`"Tap to Open Your Gift"`) | Gentle falling snow + twinkling stars + animated **Wax-Sealed Christmas Envelope** (crimson wax seal + golden starlight emblem). Personalized: *"A special Christmas gift from **{Sender Name}**"*; Default: *"A Special Christmas Gift For You"*. | **Silent until tap.** Tap unlocks mobile Web Audio, preloads Nativity SVGs, and fades in `soundtrack.mp3` (35% vol). |
| **1** | **Merry Christmas** *(Letter Card)* | Opened Christmas Letter Card above envelope pocket with kinetic gold serif *"Merry Christmas"* + golden bokeh + 8-point starlight SVG. If no Scene 2, includes **"Follow the Star ↑"** fly-up transition. | Soundtrack ducks to 18%; `vo-01-greeting.mp3` plays. Guided pacing waits for swipe-up / tap (`"Read Note →"` or `"Follow the Star ↑"`). |
| **2** | **Sender Tribute *(Optional Letter Card)*** | **Skipped cleanly if no sender data.** Opened Christmas Letter Card with circular animated sender portrait + rotating golden halo (or initials fallback), *"From {Sender Name}"*, and optional `<blockquote>` note. Includes **"Follow the Star ↑"** swipe-up / tap fly-up transition. | Universal `vo-02-sender.mp3` plays (*"Someone sent you this gift because you are very special to them."*). Waits for swipe-up / tap into Scene 3. |
| **3** | **The Birth of Jesus** *(Hero 6-Beat Interactive Nativity)* | Envelope flies into the Star → 6-beat tactile progression (`Star` → `Manger` → `Wise Men` → `Baby Jesus` → `Shepherds` → `Gathering + Angels Descending`) across 17 SVG layers (`800:500` frame) with 6-dot beat indicator & tap fallbacks. | `vo-03-birth.mp3` plays; Beat 5 triggers `"Joy to the World!"` chime (`joy-to-the-world.mp3` via `playChime()`). **"Why did He come? →"** advances to Scene 4. |
| **4** | **Why He Came — The Penalty of Sin** *(Redemption Beat 1)* | Star of Bethlehem & Bethlehem ridge SVG; tapping/swiping morphs the warm manger beam into a **wooden Cross silhouette** on the ridge, revealing that sin separates us from God and carries a penalty we cannot pay. | `vo-04-reason.mp3` plays. Waits for tap/swipe reveal + **"Continue →"**. |
| **5** | **The Cross — Crucified for Us** *(Redemption Beat 2)* | Crimson & Starlight Gold Cross motif (*"He paid our penalty on the Cross — the Perfect Gift paid in full"*). **Press & Hold ("Hold to lay your burdens at the Cross")** with 1.2s circular golden progress ring (+ tap fallback) dissolves shadow into golden rays. | `vo-05-perfect-gift.mp3` plays. Waits for hold/tap completion + **"Continue →"**. |
| **6** | **Buried & Risen — The Empty Tomb** *(Redemption Beat 3)* | Custom inline SVG **Stone Tomb** on Bethlehem hillside. **Swipe Right to Roll the Stone Away** (>70% drag track + tap fallback) floods the scene with sunrise gold, rising embers, and illuminated Scripture (*John 3:16 · Romans 6:23*). | `vo-06-eternal-life.mp3` plays. Waits for stone roll / tap + **"Continue →"**. |
| **7** | **The Free Gift — Receive It** *(Redemption Beat 4)* | Open Hands & Glowing Heart SVG with breathing emerald-and-gold aura. **Tap to Open Your Hands & Receive** blooms the salvation aura into prayer. | `vo-07-receive.mp3` plays. Waits for open-hands tap + **"Pray to Receive Him →"**. |
| **8** | **Prayer of Salvation** | **Prayer Gate — auto-advance pauses here.** Guided 4-line prayer highlights line-by-line in sync with voice-over. Bottom emerald CTA: **"Amen, I Prayed This"** + subtle *"Read again"* button. | `vo-08-prayer.mp3` plays; soundtrack swells warmly at end. Right-tap/swipe-left/ArrowRight cannot skip past Scene 8. |
| **9** | **Celebration & Next Steps** | Golden starlight burst, warm welcoming message, next-step Scripture/reading links (Day 5), **Replay Story** button, and **"Send This Gift to Someone You Love"** CTA (shares the public gift link on Day 5, with personalization planned for Day 7). | Ambient soundtrack plays softly. |
| **10** | **`/create` Personalizer** *(Day 7+ / Day 8 OG)* | Clean mobile 3-field form: Your Name (max 40), Optional Short Note (max 140), Optional Photo (client-compressed `400×400 < 80 KB`). Generates `/g/[slug]` with 1-tap Web Share API, Copy Link, and **Day 8 Teaser Note Snippet** anti-scam `1200×630` OG preview card. | Ambient soundtrack muted or soft toggle. |
