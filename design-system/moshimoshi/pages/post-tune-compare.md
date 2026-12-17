# Page spec: invite composer, Tune and Compare

Overrides MASTER.md for these pages only. Files: `src/pages/post/**`, `src/pages/tune/**`,
`src/pages/compare/**`. Shared bits live in `post/bits.tsx`: `toneVars`, `PickChip`,
`OptionTile`, `MochiSays`, `Celebrate`, `fieldClass`, `oddSpan`.

## Shared rules

- **Mochi beside a bubble** (`MochiSays`): a 3D mochi (80px, or 112px `big`) with a white clay
  bubble next to it, tail pointing at the mascot. Nothing sits on the 3D box. The line changes
  per step with a short fade (180ms). On phones the bubble fills the row; from `sm` it hugs its
  words (no long empty pill). Two-part lines keep their second half whole (`inline-block`), so a
  narrow bubble never breaks ไม่|ถึง or พร้อม|ส่ง.
- **A 3D mochi never sits inside a zone card.** The opaque card would hide it. Put the mascot on
  the page and the zone under it (Tune result, post success).
- **Celebrate** (`bits.tsx`): sparkles at the sides plus one burst of confetti and a ring. It is
  used after posting and right after a Tune round (`fresh` only). With reduced motion only the
  sparkles show, and they do not move.
- Text that carries meaning wraps instead of being cut: my invite text, match reasons and the
  template hints get up to 3 lines (checked whole at 320px). The template label in the preview
  card wraps freely and pushes the # tag to its own line.

## Compose an invite (`/app/people/invites/compose`)

- PageHeader title is `KineticText` like the other pages (it pops on mount, so it never stays blank).
- Order: MochiSays (the line follows the step), the editing banner (edit only: a white card with
  a butter pencil bubble and a "stop editing" pill), one Zone in the template's tone holding the
  Wizard, then "ที่เราชวนไว้" (MyIntents, butter) on step 1 only.
- Step 1, templates: a 2-column grid (4 from `md`) with `auto-rows-fr`, so every card has the
  same height. Each card is a `MOCHI.light` card with a 3px lip, a 44px icon bubble, a 16px
  label and a 13px hint (up to 3 lines). Selected uses the wizard's one "picked" look (§7.6): a
  butter-shade ring and a butter check that pops in, on the card's own tint. Tap squishes to
  0.96 and the icon tilts.
- Step 2, topic: equal 2-column `PickChip` grids (3 from `md`). An odd last chip spans the row
  on phones. Groups: "loved" (pink bubble), search (§7.7 field), ideas (butter bubble). "อื่นๆ"
  always takes a full row.
- Step 3, when: `OptionTile` 2-column grid; "เลือกวัน" spans the row. The date and time fields
  slide in on a tile. Online or in person: two stacked `OptionTile`s side by side (icon over
  words).
- Step 4, note: one field (§7.8) with a lavender wand bubble and a counter pill that turns
  butter near the limit. The "เปิดตี้ไว้แล้ว" switch is a tile that turns pink when on; the
  slot stepper sits under a pink divider in the same tile (no white panel inside it), with two
  44px IconButtons, and the number pops. The words take an 8rem basis, so at 375 they share the
  row with the stepper (it wraps under them below 360).
- Step 5, preview: `IntentCard` is white and flat (`rounded-xl bg-white ring-1 ring-line/70`,
  not `.card`, which a zone would flatten into a tinted tile), so it matches the white board
  InviteCard and the tinted bubble reads on it. The template label (`grow`) and the # tag share
  a row that wraps. Facts are equal chips in a 2-column grid from 360px (stacked below): when
  takes the full row (a date is the longest and must not be cut), where and role share the next,
  and when hosting, a butter "ขาดอีก N คน" chip takes a full row under them (no lone pill). The
  "ฉันด้วย" button is a look-alike only.
- MyIntents: one tile per invite (icon bubble, text up to 3 lines, when with a small pencil,
  me-too badge, ghost X). The text is the edit link; there is no separate pencil button, so the
  text column is 134px at 320 and 189px at 375. Take-down asks inside the tile with two equal halves: white "keep"
  and dark "take down".
- Success: a 3D mochi (h-52) with `Celebrate`, a 28px heading, one line (both break between
  phrases only: `inline-block` halves, since balance alone split คำ|ชวน and รอ|อยู่), then "คนที่น่าจะสนใจ"
  (pink Section, divide-y rows with a 44px avatar, name and signal, a reason up to 3 lines, and a
  "ชวน" pill that becomes a 44px icon circle under 360px; only the first is coral), then two full-width `lg` buttons.

## Tune (`/app/tune`)

- **One MochiSays (`big`) at page level** for both the intro and the quiz, so the 3D box never
  remounts. On the quiz it cheers per step ("ตามใจเลย…", "อีก N ข้อเอง", "ข้อสุดท้ายแล้ว!") and
  smiles after the first pick. On screens up to 47.5rem (760px) tall it hides during the quiz, so
  both cards clear the action row on the first screen (at 360x740 with the mochi, the cards' last
  13px sat under the docked bar).
- Intro (lavender zone "รอบที่ N"): an h3 question and a 15px line. The peek is the quiz in
  miniature: each row is two equal halves (peach-light on the left, sky-light on the right),
  each with the emoji over a 14px label, and a 36px lavender "หรือ" bubble with a white ring on
  the seam. Three rows (two once some are answered: the progress bar takes the room). Up to 54rem
  tall the last row goes, so the start button and note clear the tab bar, iPhone safe areas
  included (three rows end "เริ่มเลย" at 711 in Thai, 736 in English: under the bar at 360x740 (660)
  and, in English, at 375x812 (732)). English's intro line takes 4 lines, so up to 47.5rem it also
  drops the second row. Measured: 360x740 Thai 587–643, English 536–592, resumed 555–611; 375x812
  587–643, resumed 555–611; 430x932 three rows, 658–714 (bar 852). Then the answered progress bar
  (if any), the coral `lg` start button (full width on phones, a centred 16rem+ button from `sm`)
  and a 13px note.
- Intro under 700px tall (320x640, 375x667): the `big` mochi drops to 80px, the gap under it to
  12px, the line to 14px, the peek to one row (none beside the progress bar) and the button's
  gap to 16px, so the start button is on the first screen. 320x640 fresh: button 485–541,
  resumed: 437–493 with the note at 501–521 (tab bar at 560). Taller screens are unchanged.
- Quiz: a lavender zone around the Wizard. `ChoiceCards` are two equal cards side by side at
  every width, `min-h-[clamp(12rem,28dvh,15rem)]` (`sm:min-h-60`). Each card has a light-to-base
  gradient, a 5px shade lip, an 80px white emoji plate that bobs, and an 18px label that always
  takes two lines' height, so the two plates line up. Under 360px the label is 16px and the
  padding goes even (the bubble sits above the label), so "วางแผนก่อน" keeps one line. The step
  title keeps each side whole (`inline-block`): "วางแผนก่อน หรือ / ไปแบบไม่วางแผน?". The "หรือ" bubble sits on the seam.
  Picked: a butter-shade ring, a check that pops in, and the plate jumps.
- Result (`max-w-xl`, centred): a bubble ("เย้! จูนเสร็จแล้ว~") with its tail pointing down,
  then the 3D mochi (h-36) on the page with `Celebrate` when fresh. Then a lavender zone with
  the centred heading (h2, takes focus when fresh) and the line; the "tuned in closest" tile
  link (52px avatar, name and SignalMeter in a row that wraps, a white "จูนตรงกัน 7/8 ข้อ"
  pill with `gap-1` (a flex item drops its edge spaces), an emoji line, a chevron) or a tile with a pink people bubble; the next-round row with a
  butter calendar bubble; coral "ดูคนคลื่นเดียวกัน" plus a ghost "ตอบใหม่" (2 columns from `sm`).

## Compare (`/app/compare/:id`, `/c/:id`)

- No extra `pb-10`: `<main>` already pads with `--nav-space`.
- Hero: a white `card`, opaque. Each person's `MOCHI.light` washes in from their own top
  corner. Two equal `Side`s (`flex-1`): an 84px floating mochi (108 at `sm`), a 44px-tall name
  line (a link for them, plain for me, so both sides match), and the archetype chip (13px, up
  to 3 lines, tint plus a base lip). Sides are capped at 12rem from `sm`. Between them the
  WaveLine (64px, `-mx-2`; 144px, `-mx-6` from `sm`) reaches into the empty margins and stops
  18px short of each mochi at 375 and desktop, 4px at 320. Under them a tile with the `lg` SignalMeter and its hint. Then
  the page's one coral `lg` button ("ทักแชท" / "ไปที่แชท"): full width on phones, centred at its
  own width (`min-w-64`) from `sm`, like the profile's, instead of a 700px coral bar on tablets.
- Zones, 16px apart: why we match (lavender, divide-y rows `min-h-14`, ReasonIcon and 15px
  text); shared interests (pink, TagChips in a wrap as on the profile); จูนคลื่น (lavender, or
  butter when it would sit right under the reasons zone); same stage of life (mint, lg chips, each
  with its `lifeStageIcon` lucide icon, not the emoji).
- จูนคลื่น uses the profile QuizBlock look: a tile with "จูนคลื่นตรงกัน X/Y ข้อ" and a
  dot grid of up to 5 columns with rows as even as possible (8 = 4/4, 9 = 5/4, 13 = 5/5/3,
  never a lone dot); dots pop in when seen. Under it, "ข้อที่เลือกเหมือนกันทั้งคู่" as
  divide-y rows with a 40px emoji bubble, the pick and "มากกว่า…" (ShowMore 6, as before the redesign; 2 columns
  from `sm`). When there is nothing to compare: one line and a soft full-width "ไปจูนคลื่น"
  button.
- My own card: a Zone in my colour around `WaveCardPanel`. The image preview is 9:16 at
  `min(54dvh,560px)`. The coral `lg` share (or save) button; under it the other one or two
  ways as equal white halves (a single one spans the row). Then the status line and the
  link. The "play more" nudge is a tappable tile with a lavender sparkle bubble and a chevron.
- Empty states ("wave cards soon", "not found"): the page empty-state card (§7.10), a 96px
  mochi, an h2 and a full-width `lg` "find people" button (auto width from `sm`).
- Me page entry (`WaveCardEntry`): avatar (72px with an emoji badge) and the words in one row,
  then a full-width white "open my card" button (inline from `sm`).
- Teaser (`/c/:id`, signed out, inside AuthShell): the preview is a `.tile` (takes the card's
  tone). It holds two 60px mochis around the wave, five empty well bars plus a "?" disc (never
  a made-up level), and a white "sign in to see it" pill (the disc and pill are white clay with
  the `ring-line/70` edge). The card's one coral button is Google's (it turns soft while an
  in-app browser blocks it, when OpenInBrowser's button is the coral one). In demo mode the route goes straight
  on to the comparison, so this view was checked only in code.

## Open requests (foundation)

- None. (Done: the Wizard's action row is one 64px row at 320 on the optional note step too;
  at every step's scroll end it rests 32px or more under the last choice, at 320x640 and
  375x812.)
