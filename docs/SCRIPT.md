# Spoken Voice-Over Script — *The Greatest Gift*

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
   - Keep the combined audio bundle (`soundtrack.mp3` + `vo-01..08.mp3`) under **2 MB** for fast 4G/5G mobile playback.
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

---

## Scene 4 — *The Reason for Christmas*
- **File**: `public/audio/vo-04-reason.mp3`
- **Target Duration**: `12–15 seconds`

### Primary (Warm Conversational English)
> That quiet night changed everything. Behind every lantern, song, and family gathering is the true reason we celebrate Christmas — the birth of Jesus Christ, our Savior.

### Alternative (Natural Taglish)
> Binago ng tahimik na gabing iyon ang lahat. Sa likod ng bawat parol, kanta, at salu-salo ng pamilya, ito ang tunay na dahilan kung bakit tayo nagdiriwang ng Pasko — ang kapanganakan ni Jesus, ang ating Tagapagligtas.

---

## Scene 5 — *The Perfect Gift*
- **File**: `public/audio/vo-05-perfect-gift.mp3`
- **Target Duration**: `12–15 seconds`

### Primary (Warm Conversational English)
> We love giving and wrapping presents for the people we care about. Yet long before any gift under a tree, God gave us Jesus — the Perfect Gift of unconditional love that the whole world received.

### Alternative (Natural Taglish)
> Masaya tayong magbigay at magbalot ng mga regalo para sa mga mahal natin sa buhay. Pero bago pa ang anumang regalo sa ilalim ng Christmas tree, ibinigay na ng Diyos si Jesus — ang Perpektong Regalo ng tunay na pagmamahal para sa buong mundo.

---

## Scene 6 — *The Gift of Eternal Life*
- **File**: `public/audio/vo-06-eternal-life.mp3`
- **Target Duration**: `15–18 seconds`
- **Scripture Anchor**: *John 3:16 · Romans 6:23*

### Primary (Warm Conversational English)
> Because God loved the world so deeply, Jesus did not just come to be born in a manger — He came to rescue us. Through His life, His cross, and His resurrection, He Himself is giving us a Gift we could never earn: the free Gift of Eternal Life.

### Alternative (Natural Taglish)
> Dahil sobrang mahal ng Diyos ang mundo, hindi lang Siya ipinanganak sa sabsaban — dumating si Jesus para iligtas tayo. Sa pamamagitan ng Kanyang buhay, krus, at muling pagkabuhay, Siya mismo ang nagbibigay ng regalong hindi natin kayang bayaran: ang libreng Regalo ng Buhay na Walang Hanggan.

---

## Scene 7 — *How to Receive It*
- **File**: `public/audio/vo-07-receive.mp3`
- **Target Duration**: `12–15 seconds`

### Primary (Warm Conversational English)
> A gift is never truly yours until you open your hands and take it. You do not have to be perfect or fix your whole life first. All we need to do is believe in Jesus and receive His gift with a thankful heart.

### Alternative (Natural Taglish)
> Ang isang regalo ay hindi talaga nagiging iyo hangga't hindi mo ito tinatanggap. Hindi mo kailangang maging perpekto o ayusin muna ang buong buhay mo. Ang kailangan lang nating gawin ay manampalataya kay Jesus at buksan ang puso natin para tanggapin ito.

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
