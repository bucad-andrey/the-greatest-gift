# Spoken Voice-Over Script — *The Greatest Gift*

For the development storyboard, each [sequence caption](../src/lib/journey.ts) is one recording cue. The matching MP3 in public/rehearsal uses Microsoft Zira for local timing review. Replace or remove these clips before publication. The studio script below belongs to the original player.

> **Project**: *The Greatest Gift* (`c:\Andrey\The Gospel`)  
> **Total Target Runtime**: **~2:00 – 2:30 minutes** (`10–18 seconds` per scene)  
> **Tone & Delivery**: Warm, unhurried, intimate, and conversational — like sharing a heartfelt story with a close friend over coffee on Christmas Eve. Pause gently between sentences so the music and visuals breathe.

---

## Day 6 Recording & Production Guide

1. **Environment**: Record in a quiet, carpeted room (or closet/blanket booth) with the microphone `15–20 cm` off-axis to reduce plosives.
2. **Clarity & Cleanup**: Process recordings through **Adobe Podcast Enhance** (or equivalent gentle EQ/de-noise) and normalize loudness to `-16 LUFS` (true peak `-1.5 dBTP`).
3. **Export Specs**:
   - Export **mono MP3** files at **96–128 kbps** into `public/audio/` using the exact filenames below:
     - `public/audio/vo-01-greeting.mp3`
     - `public/audio/vo-02-sender.mp3`
     - `public/audio/vo-03-birth.mp3`
     - `public/audio/vo-04-reason.mp3`
     - `public/audio/vo-05-perfect-gift.mp3`
     - `public/audio/vo-06-eternal-life.mp3`
     - `public/audio/vo-07-receive.mp3`
     - `public/audio/vo-08-prayer.mp3`
     - `public/audio/joy-to-the-world.mp3` *(one-shot chime cue on Scene 3 Beat 5 — synthesized ~6s descending melody `C5 → B4 → A4 → G4 → F4 → E4 → D4 → C4`)*
   - Keep the combined audio bundle (`soundtrack.mp3` + `joy-to-the-world.mp3` + `vo-01..08.mp3`) under **2 MB** for fast 4G/5G mobile playback (`< 350 KB` for synthesized Day 2/Day 4 placeholders).
4. **Whisper Caption Sync**:
   - Run offline Whisper (`--output_format json`) on `vo-01-greeting.mp3` .. `vo-08-prayer.mp3`.
   - Convert the JSON segment timestamps into `src/data/transcripts.json` via:
     ```powershell
     node scripts/import-whisper.mjs --input <whisper-json-dir> --out src/data/transcripts.json
     ```
   - Review Scene 8 cues so the 4 lines match `PRAYER_LINES` in `src/lib/storyConfig.ts` verbatim.

---

## Scene 1 — *Merry Christmas*
- **File**: `public/audio/vo-01-greeting.mp3`
- **Target Duration**: `10–12 seconds`

### Primary (Warm Conversational English)
> Merry Christmas! Before the busyness of the season passes by, take a quiet moment with me — there is a special gift waiting here for you.

### Alternative (Natural Taglish)
> Merry Christmas! Bago matapos ang abalang season na ito, huminga ka muna sandali — may isang espesyal na regalo na naghihintay para sa'yo.

---

## Scene 2 — *Sender Tribute (Optional)*
- **File**: `public/audio/vo-02-sender.mp3`
- **Target Duration**: `10–13 seconds`
- **Universal Phrasing Rule**: Keep this wording universal (no hardcoded names) so one recording works seamlessly for every personalized `/g/[slug]` link.

### Primary (Warm Conversational English)
> Someone sent you this gift because you are very special to them. Amid all the lights and celebrations, they wanted to remind you of the greatest gift of all.

### Alternative (Natural Taglish)
> May nagpadala sa'yo ng regalong ito dahil napaka-espesyal mo sa kanila. Sa gitna ng lahat ng handaan at ilaw ngayong Pasko, gusto nilang ipaalala sa'yo ang pinakamagandang regalo sa lahat.

---

## Scene 3 — *The Birth of Jesus*
- **File**: `public/audio/vo-03-birth.mp3`
- **Review track** — 12 seconds of placeholder sound. Retain the recording script below for Day 6 and retime captions from the final narration.

| Review time | On-screen caption |
| --- | --- |
| 0–4 s | Over two thousand years ago, under a starry Bethlehem sky, |
| 4–8 s | God stepped into our world as a newborn baby, |
| 8–12 s | lying in a humble manger. |


- **Target Duration**: `14–18 seconds`

### Primary (Warm Conversational English)
> Over two thousand years ago, under a quiet, starry Bethlehem sky, something extraordinary happened. God did not stay far away — He stepped into our world as a newborn baby, lying in a humble manger.

### Alternative (Natural Taglish)
> Mahigit dalawang libong taon na ang nakalipas, sa ilalim ng tahimik at mabituing langit ng Bethlehem, may kahanga-hangang nangyari. Hindi nanatiling malayo ang Diyos — pumasok Siya sa mundo natin bilang isang sanggol, nakahiga sa isang simpleng sabsaban.

### 6 Interactive Nativity Beats (Scene 3 · Beats 0–5 + Chime Cue)
- **Interactive Mode**: Each beat holds cleanly while the viewer performs its tactile gesture (with tap fallbacks); Beat 5 triggers `public/audio/joy-to-the-world.mp3` via `audioManager.playChime()`.

| Beat | ID & Gesture | Primary (Warm Conversational English) | Alternative (Natural Taglish) |
| :---: | :--- | :--- | :--- |
| **0** | `star` *(Drag down / Tap)* | Over two thousand years ago, a bright star shone over a quiet Bethlehem sky. | Mahigit dalawang libong taon na ang nakalipas, isang maliwanag na bituin ang sumikat sa langit ng Bethlehem. |
| **1** | `manger` *(Swipe right →)* | Follow the starlight down to a humble stable waiting in the stillness of night. | Sundan ang liwanag ng bituin pababa sa isang tahimik at simpleng sabsaban. |
| **2** | `wise-men` *(← Swipe left)* | Wise Men traveled from afar, following the promise of a newborn King. | Mula sa malayo, naglakbay ang mga Pantas upang sundan ang pangako ng bagong-silang na Hari. |
| **3** | `jesus` *(← Swipe left)* | Inside that humble manger lay Jesus — God Himself stepping into our world as a child. | Sa sabsabang iyon nakahiga si Jesus — ang Diyos mismo na pumasok sa mundo natin bilang isang sanggol. |
| **4** | `shepherds` *(Swipe right →)* | Out in the fields, angels startled watching shepherds with good news of great joy. | Sa kaparangan, nagpakita ang mga anghel sa mga pastol dala ang mabuting balita ng malaking kagalakan. |
| **5** | `gathering-angels` *(Chime: `joy-to-the-world.mp3` → Continue)* | Heaven and earth gathered around the manger, singing: *"Joy to the world, the Lord has come!"* | Nagtipon ang langit at lupa sa paligid ng sabsaban, umaawit ng *"Joy to the world, dumating na ang Panginoon!"* |

---

## Scene 4 — *Why He Came (The Penalty of Sin — Redemption Beat 1)*
- **File**: `public/audio/vo-04-reason.mp3`
- **Target Duration**: `12–15 seconds`
- **Interactive Cue**: Tap or swipe morphs the manger's wooden beam into the **Cross silhouette** on the Bethlehem ridge.

### Primary (Warm Conversational English)
> Why did the King of Heaven come to a humble manger? Because sin separated us from a holy God and carried a penalty we could never pay on our own. From the very beginning, the shadow of the Cross rested over the cradle.

### Alternative (Natural Taglish)
> Bakit nga ba bumaba ang Hari ng Langit sa isang simpleng sabsaban? Dahil inihiwalay tayo ng kasalanan sa banal na Diyos — may kabayaran itong hindi natin kayang bayaran nang mag-isa. Mula pa sa sabsaban, nakaturo na ang lahat sa Krus.

---

## Scene 5 — *The Cross (Crucified for Us — Redemption Beat 2)*
- **File**: `public/audio/vo-05-perfect-gift.mp3`
- **Target Duration**: `12–15 seconds`
- **Interactive Cue**: **Press & Hold ("Hold to lay your burdens at the Cross")** fills the golden ring (~1.2s, with tap fallback) and dissolves the shadow into golden light rays.

### Primary (Warm Conversational English)
> We love giving gifts to the people we treasure. Yet God gave the Perfect Gift: on the cross, Jesus took the penalty of our sin upon Himself, paying our debt in full out of pure love.

### Alternative (Natural Taglish)
> Mahilig tayong magbigay ng regalo sa mga mahal natin sa buhay. Pero ibinigay ng Diyos ang Perpektong Regalo: sa krus, inako ni Jesus ang parusa ng ating mga kasalanan at binayaran Niya ito nang buo dahil sa tunay na pagmamahal.

---

## Scene 6 — *Buried & Risen (The Empty Tomb — Redemption Beat 3)*
- **File**: `public/audio/vo-06-eternal-life.mp3`
- **Target Duration**: `15–18 seconds`
- **Scripture Anchor**: *John 3:16 · Romans 6:23*
- **Interactive Cue**: **Swipe Right to Roll the Stone Away** (>70% drag track, with tap fallback) floods the scene with sunrise gold and illuminates *Romans 6:23b*.

### Primary (Warm Conversational English)
> Jesus was buried in a borrowed tomb — but death could not hold Him. On the third day, the stone was rolled away and He rose again! Because He lives, He offers us a gift we could never earn: the free gift of eternal life.

### Alternative (Natural Taglish)
> Inilibing si Jesus sa isang libingan — ngunit hindi Siya kayang pigilan ng kamatayan. Sa ikatlong araw, gumulong ang bato at Siya ay muling nabuhay! Dahil buhay Siya, inaalok Niya sa atin ang regalong hindi natin kayang paghirapan: ang libreng buhay na walang hanggan.

---

## Scene 7 — *The Free Gift (Receive It — Redemption Beat 4)*
- **File**: `public/audio/vo-07-receive.mp3`
- **Target Duration**: `12–15 seconds`
- **Interactive Cue**: **Tap to Open Your Hands & Receive** blooms the emerald-and-gold salvation aura before the Prayer of Salvation.

### Primary (Warm Conversational English)
> Forgiveness and eternal life are already paid for — yet a gift is never yours until you open your hands and take it. You don't have to fix your whole life first; simply believe in Jesus and receive Him today.

### Alternative (Natural Taglish)
> Bayad na ang kapatawaran at buhay na walang hanggan — pero ang isang regalo ay hindi nagiging iyo hangga't hindi mo binubuksan ang iyong mga kamay para tanggapin ito. Hindi mo kailangang maging perpekto muna; manampalataya lang kay Jesus at tanggapin Siya ngayon.

---

## Scene 8 — *Prayer of Salvation*
- **File**: `public/audio/vo-08-prayer.mp3`
- **Target Duration**: `15–18 seconds`
- **Contract Note**: The 4 lines below in the Primary English block match `PRAYER_LINES` in `src/lib/storyConfig.ts` **verbatim** so line-by-line highlights align 1:1 with the voice-over.

### Primary (Warm Conversational English)
> *(Optional soft pause before Line 1, or begin directly with the prayer lines below)*
>
> 1. Lord Jesus, thank You for coming into this world for me.
> 2. I believe You are the Son of God, and that You died and rose again so I could be forgiven.
> 3. Right now, I open my heart and receive Your free gift of eternal life.
> 4. Be my Savior and my Lord, today and forever. Amen.

### Alternative (Natural Taglish)
> 1. Panginoong Jesus, salamat po sa pagdating Mo sa mundong ito para sa akin.
> 2. Naniniwala akong Ikaw ang Anak ng Diyos, na namatay at muling nabuhay upang ako ay mapatawad.
> 3. Ngayon din, binubuksan ko ang aking puso at tinatanggap ko ang Iyong libreng regalo ng buhay na walang hanggan.
> 4. Maging Tagapagligtas at Panginoon Ka ng buhay ko, ngayon at magpakailanman. Amen.
