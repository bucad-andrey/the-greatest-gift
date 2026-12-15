# Architecture & Storyboard Specification

> Reference architecture for **The Greatest Gift** (`c:\Andrey\The Gospel`), aligned with the editable multi-page diagram in `christmas-gospel-flow.drawio`.

---

## 1. Visual Diagram Reference (`christmas-gospel-flow.drawio`)

The root file `christmas-gospel-flow.drawio` is the **living master diagram** for this repository and contains four authoritative tabs:
1. **`1. User Flow`** — End-to-end recipient journey, optional Scene 2 sender branch, Scene 8 prayer gate, and viral `/create` sharing loop.
2. **`2. System Architecture`** — 3-tier interaction across the Mobile Browser Client, Next.js App Router on Vercel, and Supabase Postgres + Storage.
3. **`3. Storyboard (Visual Flow)`** — Mobile phone-frame visual & audio storyboard across all 8 scenes plus landing, celebration, and `/create` bookends.
4. **`4. 10-Day Roadmap`** — Visual 2-phase timeline of the Dec 15–24 shipping milestones.

> **Living Diagram Rule**: Every major change to the plan, user flow, architecture, storyboard, or roadmap MUST be reflected in `christmas-gospel-flow.drawio`. Always update an existing tab or add a new page/tab in the **same file**; only create a separate `.drawio` file if the diagram is unrelated to the development flowcharts here.

---

## 2. 3-Tier System Architecture

```mermaid
flowchart LR
    subgraph Client["Tier 1: Mobile-First Client (Next.js + Tailwind + Framer Motion + Howler.js)"]
        Landing["GiftLanding<br/>(Tap to Unlock Web Audio)"]
        Player["StoryPlayer Engine<br/>(7 or 8 Scenes + Progress HUD)"]
        Audio["Audio Manager (Howler.js)<br/>(BGM Loop + Scene VO + Ducking)"]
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
  - `GiftLanding` prevents any pre-tap audio playback and unlocks Web Audio on *"Tap to Open Your Gift"*.
  - `StoryPlayer` manages scene state (`"landing" | "playing" | "celebration"`), segmented HUD, tap/keyboard navigation, optional Scene 2 branching, and the Scene 8 prayer gate.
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

## 4. Dynamic OpenGraph Preview Strategy (Planned Day 8)

- **Route**: `src/app/g/[slug]/opengraph-image.tsx` (Next.js App Router `ImageResponse`, `1200×630`).
- **Behavior**:
  - Queries `public.gifts` by `slug`.
  - Renders a Starlight Storybook dark-navy-and-gold card displaying *"A Special Christmas Gift from {sender_name}"* (and optional sender avatar / recipient greeting) so links shared on Messenger, WhatsApp, Viber, and iMessage show a warm personalized preview instead of a generic site card.
  - Falls back gracefully to a default *"The Greatest Gift — A Christmas Story"* card if a slug is missing.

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
  - `public/audio/vo-07-receive.mp3` — Scene 7: *How to Receive It*
  - `public/audio/vo-08-prayer.mp3` — Scene 8: *Prayer of Salvation* (paired with line-by-line highlight timestamps)
- **Day 1 Guardrail**: Audio files are introduced on Day 2/Day 6; Day 1 performs Web Audio unlock without fetching `/audio/*.mp3` so zero 404 requests occur.

### 2D Layered Art (`public/scenes/`)
- **Scene 3 — The Birth of Jesus** uses 16 SVG files in `public/scenes/nativity/`. The 17 registered layers share an 800 × 500 coordinate system. The six angels use mirrored sprite groups. The stable, light, family and Wise Men share a depth to stay aligned.
  - Opening the gift preloads the assets. The manifest and preview describe static groups. The registry schedules each reveal independently.
  - The player supplies normalized progress from the voice track or a 12-second fallback. The camera interpolates scale and horizontal and vertical offsets with cubic easing. Side figures fade out for the manger close-up and return for the wide shot. See the [shot timings](sessions/day4-cinematic-nativity.md).
  - Progress drives the title, subtitle, layer entrances and camera. CSS pauses floating and breathing effects with playback. Reduced motion displays the complete panorama immediately.
- **Supporting Scenes**: Cohesive Bethlehem Midnight & Starlight Gold storybook layers for Scenes 5–7; code-driven starlight, snow particles (`SnowfallCanvas`), and kinetic serif typography for Scenes 1, 2, 4, and 8.

---

## 6. Complete 8-Scene + Bookends Storyboard (Steps 0–10)

| Step | Screen / Scene | Visual & 2D Animation Direction | Audio & Navigation Behavior |
| :--- | :--- | :--- | :--- |
| **0** | **Gift Landing** (`"Tap to Open Your Gift"`) | Gentle falling snow + twinkling stars + spring-animated glowing gift box (Starlight Gold & Christmas Crimson). Personalized: *"A special Christmas gift from **{Sender Name}**"*; Default: *"A Special Christmas Gift For You"*. | **Silent until tap.** Tap unlocks mobile Web Audio and fades in `soundtrack.mp3` (35% vol). |
| **1** | **Merry Christmas Greeting** | Kinetic gold serif typography *"Merry Christmas"* emerging with soft starlight sparkles & warm bokeh. | Soundtrack ducks to 18%; `vo-01-greeting.mp3` plays. Auto-advances on finish. |
| **2** | **Sender Tribute *(Optional)*** | **Skipped cleanly if no sender data.** Circular animated portrait of sender with golden halo ring (or initials fallback) + universal tribute copy + optional personal note card. | Universal `vo-02-sender.mp3` plays (*"Someone sent you this gift because you are very special to them."*). |
| **3** | **The Birth of Jesus** *(Hero 2.5D Scene)* | 17 layers reveal the star, shepherds, Holy Family, Wise Men and full panorama. | `vo-03-birth.mp3` plays. |
| **4** | **The Reason for Christmas** | Smooth crossfade from the Star of Bethlehem; animated serif reveal: *"The true reason we celebrate Christmas — the birth of Jesus."* | `vo-04-reason.mp3` plays. |
| **5** | **The Perfect Gift** | Warm golden light rays transitioning from manger radiance into a wrapped-in-light motif: *"He is the Perfect Gift the whole world received."* | `vo-05-perfect-gift.mp3` plays. |
| **6** | **The Gift of Eternal Life** | Ethereal light particles rising upward with crisp Scripture reference (*John 3:16 · Romans 6:23*): *"He Himself is giving us a Gift — the Gift of Eternal Life."* | `vo-06-eternal-life.mp3` plays. |
| **7** | **How to Receive It** | Soft open-hands / glowing heart motif: *"All we need to do is receive it."* Calm pacing leading into prayer. | `vo-07-receive.mp3` plays. |
| **8** | **Prayer of Salvation** | **Auto-advance pauses here.** Guided 4-line prayer highlights line-by-line in sync with voice-over. Bottom emerald CTA: **"Amen, I Prayed This"** + subtle *"Read again"* button. | `vo-08-prayer.mp3` plays; soundtrack swells warmly at end. Right-tap/ArrowRight cannot skip past Scene 8. |
| **9** | **Celebration & Next Steps** | Golden starlight burst, warm welcoming message, next-step Scripture/reading links (Day 5), **Replay Story** button, and **"Send This Gift to Someone You Love"** CTA (teaser on Day 1, links to `/create` on Day 7+). | Ambient soundtrack plays softly. |
| **10** | **`/create` Personalizer** *(Day 7+)* | Clean mobile 3-field form: Your Name (max 40), Optional Short Note (max 140), Optional Photo (client-compressed `400×400 < 80 KB`). Generates `/g/[slug]` with 1-tap Web Share API & Copy Link. | Ambient soundtrack muted or soft toggle. |
