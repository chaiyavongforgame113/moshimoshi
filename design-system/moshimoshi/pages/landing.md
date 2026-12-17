# Landing (`/`): page spec

Overrides MASTER.md for `src/pages/landing/**` where they differ. The landing page is a
marketing page, not an app screen: no tab bar, big type, 3D and scroll effects. Everything
else (colour roles, surfaces, type floor, tap targets) follows MASTER.

## Rhythm (phone first, 375x812)

- Order: nav, hero, manifesto, story (3D journey), signal, rooms, safe space, stories,
  install band, footer.
- Every 2D section is `py-8` on phones (`sm:py-16`, `lg:py-24`–`32`), so two sections sit
  about 64px apart. Rooms marquee strip `pt-4 pb-8` (room for the clay shadow and hover lift).
  Safe space: `mt-10` before its "promises" sub-heading.
- **Phones centre everything that starts a block**: section intros (`SectionIntro`), the hero
  copy, the story chapter copy (eyebrow + counter row, title, line, card under it, all
  `max-lg:` centred) and the story's signal-bars pill (`left-1/2 -translate-x-1/2`).
  Desktop keeps the copy on the left beside the 3D.
- Section intro = white eyebrow pill with a round tone `zone-icon` + kinetic title
  (30px, 34px from 400px) + one `text-ink-soft` line. Tones: story peach, signal lavender,
  rooms mint, safe pink, stories sky, install peach.

## Hero

- 3D world fills `100svh`; copy sits on the lower half over a cream scrim. Headline
  `min(2.5rem, 5.2svh)` so three lines always fit a short phone. Two CTAs on one row at
  equal width (coral "เริ่มเลย", white "ลองเล่นก่อน"/"เข้าสู่ระบบ"). No install button in the hero
  (install lives in the nav menu, the install band and the footer). Play hint "แตะโมจิดูสิ" is
  centred in the gap between the mochi row and the headline on every phone taller than 760px
  (it sits on the cloud, clear of the characters at 375x812 and 375x770); hidden at 760px and under.

## Manifesto

- Tags sticker (เกมดึก/อนิเมะ/คาเฟ่): one row on phones (13px chips, about 192x37, one text line
  tall); stacked and scaling with the type (`0.3em`) from `sm` up.

- Scroll-lit words; a phrase (text between spaces) never breaks. Type is 24px under 360px,
  28px to 400px, 30px above, so the longest Thai phrase ("แค่มีเรื่องที่ชอบสักเรื่อง") fits
  280px at 320 (it was cut off before).
- Reduced motion: `min-h-[100svh] py-16` (was 110lvh + py-24, a big empty band). Still at
  least one screen, so the hero's and the story's 3D views are never on screen together.
- Phones: a 192px cream fade at the section's foot (under the copy) melts the backdrop into the
  story stage's cream, so there is no hard seam where the 3D story begins.

## Story

- Chapter cards over the 3D: `.glass` (opaque white on touch). Cards hide on phones under
  740px tall. Reduced motion uses `StoryStatic`: chapters as tone `zone` cards; a chapter card
  with rows of its own (rooms, signal reason, chat bubbles) drops its well so the rows are the
  tiles (zone, then tile: never a third level).
- On phones the chapter line is `text-balance`, so it never leaves one word alone on the last line.

## Footer

- Two link tiles side by side. Under 360px the card goes `px-4`, the tiles `px-2` and the links 14px,
  so every label stays on one line at 320 ("สัญญาณถูกคอ", "ดูห้องทั้งหมด"); each link stays 44px tall.

## Signal

- Promise row is `max-w-5xl`, the same width as the tuner card above it. Three equal tiles,
  every label two lines at 320 and 375 (Thai "สเกล ไม่ใช่คะแนน", tile `px-1.5`).
- The small 12px labels ("ระดับนี้แปลว่า", "เหตุผลที่เราจะบอกให้รู้เสมอ") carry no letter spacing (Thai).

## Rooms

- Room card meta tile is two lines, one fact each (clock "คึกสุด 20:00–23:00", then host
  avatar "พี่ฟ้าดูแล"), each `truncate`. Side by side it wrapped and cut the host's name.

## Safe space

- Headline "เล่าได้ ไม่มีใครตัดสิน" / "Share freely, no judgment": the story's listen chapter
  already says "มีคนรับฟังเสมอ", two screens earlier.

- Mood check-in uses the home mood grid's short labels: "เหนื่อย"/"Tired",
  "เหงาๆ"/"Lonely" (was เหนื่อยหน่อย, เหงานิดๆ: they wrapped to two lines in a 59px column).
- Washi tape (`Tape`) is opaque (no `opacity-90`).

## Install band

- Phones and tablets show only the top 23rem of the phone picture, fading out (mask), with the
  app-icon sticker over the fade. Band is about 1.4 screens at 375x812 (was 1.6).
- Mockup notification copy is short enough to fit without an ellipsis: "ห้องเกมดึกเริ่มคุยแล้ว~" /
  "Game night starts now~", "พี่บอสรออยู่ แวะมาเลย" / "Your host is waiting~".

- Title "เก็บโมชิไว้ บนหน้าจอโฮม": the space splits it into two even lines (it left "โฮม"
  alone on a line at 375px).

## Nav

- Phone menu: 2-column grid of equal tiles, icon over a one-line label (สัญญาณถูกคอ fits at
  320px); language row; full-width coral install button.

## Surfaces

- Inside a zone (safe space, footer) sub-blocks are `.tile` wells: chat bubbles, Mochi's question
  and reply, the "เหมือนกัน!" pill, the footer eyebrow pill. The room card's online pill is a tile;
  the story card's quote badge and caption are flat white (no shadow) on the pastel paper.
- Story caption: the room name wraps to two lines (`line-clamp-2`, icon on the first line)
  instead of being cut, and `word-break: keep-all` keeps "日本語" whole (English at 320:
  "Language Swap: Thai ⇄ / 日本語").
- Kept on purpose: shadows inside pictures (the phone mockup, the safety illustrations, the
  app-icon sticker), because they draw objects, not page surfaces.

## Checks (2026-12-17, re-measured after review)

- 375x812, 320x640, 1280x800: no sideways overflow, no visible words under 13px, every
  control at least 44px (Button `sm` and LangToggle use their invisible hit areas).
