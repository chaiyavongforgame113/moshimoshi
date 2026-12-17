# Events pages (overrides MASTER for these screens)

Files: `src/pages/events/*` (EventsBoard, EventCard, EventPage, EventChat, CreateEvent,
ManageEvent, Rsvp, lib). Topic tone: lavender; each event also wears its room's colour.

## The date square (`DateBlock`, exported from EventCard.tsx)

The one signature of an event, used on every event surface (card, compact row, hero, manage
sheet): a small calendar page.

- Top band: the day word from `eventWhenLabel` ("วันนี้", "พรุ่งนี้", "ศุกร์", "24 ธ.ค.") on
  `MOCHI[room].base` in `MOCHI[room].ink`, 13px (14px `lg`). Body: the start time, display bold
  (16 / 18 / 22px), `MOCHI[room].light` with a neutral 1px line hairline (no coloured ring: that
  means selected) and a soft drop shadow.
- Sizes: `sm` 64×64 (rows), `md` 68×76 (cards), `lg` 80×88 (hero). Every size keeps its shape
  and is centred beside the title column; it never stretches into a pillar.
- English in `sm`/`md`: the band has 56–60px, so "Tomorrow" shows "Tmrw" and "Yesterday"
  "Yest." (`SHORT_DAY`, full word in an `sr-only` span). `lg` and Thai show the full word.
  Never shrink the band text under 13px.
- Over (closed or cancelled): flat cream (`cream-2` body, `cream-3` band, `ink-soft` day).
- Open: a white puck with a still `OpenDot` (`still`) on its top-right corner. The pulse lives in
  the `PhaseBadge` that sits beside every open date square, so a card or the hero pulses once.
- The band has `pt-1.5 leading-normal` so Thai tone marks are never clipped.
- `whenParts()` in lib.ts splits the label; no new date formatting.

## EventCard

- `card` variant (board, lists): `.card p-4`, room-coloured radial glow top-right (no blur).
  Row 1: date square · room line (RoomIcon 20 + name, 13px) / title 17px clamp 2 / duration
  (+ weekly). Row 2: `PhaseBadge`. Footer under a `border-line/70` hairline: avatars (max 3) +
  count (truncate) on the left, the one action on the right. Below 360px the action takes its
  own full-width row. Cards share heights in grids (`h-full`, footer `mt-auto`).
- `compact` variant: `.card p-3` (so it lies flat as a tile inside a zone). Home row
  (`showRoom`): date square · room / title clamp 1 / badge + count · icon-only action on phones.
  Pinned row (`eyebrow`): text basis 9rem, so on phones the action drops to a full-width row
  under it (it only grows once alone); on wide screens it sits beside the title.
- Press: the stretched title link squishes the card (`has-[h3_a:active]:scale-[0.985]`,
  `transition-[scale]`); pressing the button inside does not. Focus ring: `outline-focus`.
- Muted (over): the card stays white (so the cream date square and cream-3 badge stand out),
  title `ink-soft`, no glow.
- The corner glow is `MOCHI[room].base` at 45% (a whisper, like a zone's), not full strength.
- `PhaseBadge`: open = mint with lip; upcoming = flat `lavender-light` (no outline);
  over = `cream-3` + ink-soft. No see-through fills.
- Compact cards use the badge's `short` phone form, "เหลือ 1 ชม. 5 นาที" / "1 hr 5 min left" and
  "อีก 6 วัน 22 ชม." / "In 6 days 22 hr" (the live dot or hourglass says which), so it stays on
  one line in the 156px text column at 320 (the long "เปิดอยู่ · เหลืออีก …" is 207px and wrapped).
- The whole card is the link (stretched title `::after`); the audit's "21px title link" is a
  false positive (its `::after` covers the card, measured with `elementFromPoint`).

## EventsBoard (rooms page, events tabs)

- Three `<Zone bare>` groups (cards inside, so no zone card): Open now (mint, Radio), Coming up
  (lavender, CalendarClock), Ended today (sky, CalendarCheck2). Icons 20px. `space-y-4`.
- `action` (the rooms page's ทั้งหมด | ของเรา `ScopeToggle`) sits in the first title row: Open now,
  else Coming up. With nothing open or coming up, the empty state goes under a lavender title row
  "อีเวนต์" / "Events" (CalendarHeart) that holds the toggle, so it never disappears.
- Open now note: "1 อีเวนต์ · เข้าได้เลย" / "1 event · join now" (one line beside the toggle).
- Switching scope keeps the title rows mounted; only the open / coming-up cards fade up (keyed by
  the scope) and every list starts short again. Under 360px the icon bubbles hide on all the
  board's title rows (they line up, and the first one fits its toggle).
- Ended today is folded: its title row always shows, the `zoneAction` pill "ดู (n)" / "ซ่อน"
  with a rotating chevron opens the list (`aria-expanded`, `aria-controls`, sr-only words).
- List: `grid gap-3 md:grid-cols-2`, an odd last card spans both columns.

## EventPage

- Top bar = the PageHeader recipe (sticky, solid `bg-cream` at every pointer type, no blur, cream
  fade under it): back circle · a chat-header block: room badge 34, name 15px and, while open, a
  status line under it (a still `OpenDot` + `formatCountdown`, "เหลืออีก 1 ชม. 5 นาที", 13px ink-soft). The room link is
  stretched over the block (focus ring on the block), which shrinks to its content. No pill: the
  name gets the full width (at 320 a Thai room name shows whole).
- Time left shows once. While open it lives in the sticky top bar (the only place still in view
  while you chat); the hero badge says just the phase (`countdown={false}`: "เปิดอยู่ตอนนี้",
  "ยังไม่เริ่ม" before the big countdown, "จบแล้ว", "ยกเลิกแล้ว").
- One live pulse in view: the hero badge's `OpenDot`. The top bar's dot and the date square's
  corner dot are still (`OpenDot still`); three pulsing greens in 220px read as noise.
- Hero: `.card p-4` with the room glow and a butter glow bottom-left. Same order as a card:
  date square `lg` + h1 (24/26/30px) + duration/weekly; then the phase badge (md); the
  description (16px ink-soft); then a tile with the host (Avatar 40, "ชวนคุยโดย" + name) and
  the Manage `zoneAction` pill on its right.
- Upcoming: transparent zone (3D mascot rule) with the "room opens by itself" line as its note;
  mascot 144×128; countdown tiles are equal 76px `.tile` wells (no shadowed card in a zone), centred; the coral RSVP is
  full width on phones (one coral button on the screen). From `sm` the mascot and the countdown
  sit side by side as one centred group (`grid-cols-[11rem_auto] justify-center`), and the RSVP
  row is centred under them (it was all on the left with an empty right half at 768 and 1280).
  Who's going: tiles (`.tile`, 56px) in 1 column under 360px, 2 columns above (odd last spans),
  3 at md (on a 6-column grid) where the last row is never half empty (a lone last tile spans the
  row, a last pair takes two equal halves);
  "me" gets the butter ring. Other people's tiles: `hover:bg-mint-light` (the zone's tone) + the
  press squish.
- Open: the event chat zone; the room Composer docks at `--dock-bottom` inside the zone card,
  with no cream fade or band behind it there (they showed as a cream box under the zone at the end
  of the page). The closed phase's read-only note dock is the same. In the zone the dock has no
  top margin (the log keeps the 16px gap with `pb-4`) and the open note is one short line
  ("ทุกคนในอีเวนต์เห็นแชทนี้"): with a margin and a two-line note the dock could not rise high
  enough on first load and sat half under the tab bar at 320x640 / 360x640 (now docked, 12px clear).
- Closed: mint "That's a wrap" zone: a tile with Avatar 56 + count + faces, then the next round
  (compact card, eyebrow "รอบหน้า" only: the square says when) or a tile note or a full-width
  `lg` back-to-room button. Then the read-only chat.
- Cancelled: cream zone with the Note (Avatar 80, title 20px) and a full-width `lg` button.
- Couldn't load / not found: one centred empty-state card (`card px-6 py-8`, Avatar 104,
  20px title, full-width `lg` button on phones) instead of a tall empty page.
- Gaps: 16px between hero and zones (`mt-4`).

## Create event (Wizard in a Sheet)

- Option answers share one look (`pick()`): white clay pill, or `bg-butter-light ring-2
  ring-butter-shade` when picked, plus a butter tick that pops in (`spring.bouncy`).
- Length and repeat: equal 2-column grid of stacked tiles (icon bubble, 17px label, note),
  min 112px tall. The bubble turns butter when picked.
- When: "Start right now" is a full-width row toggle. Days: a 4×2 calendar grid (day word 13px
  over the date number 18px; the 8th tile is "วันอื่นๆ"). English tomorrow is "Tmrw" ("Tomorrow"
  is 61px, a tile has 56px at 320), read out in full through an `sr-only` span. Times: a 3×2 grid. Date and time
  inputs use the MASTER text-field recipe. The read-back is a white row with a mint bubble.
- Text fields: `rounded-[1.25rem] bg-white ring-1 ring-line` + inner well shadow,
  `focus-visible:ring-focus`.
- Leaving asks in a white card with a lavender bubble (the events tone; butter means selected);
  "Keep going" is the `lg` primary.

## Manage sheet and un-RSVP sheet

- Summary: white clay card with the `sm` date square, room name caption and title 17px. The
  square already says when, so the caption names the room (read with `useRoom`, the same
  read-only selector EventCard uses; the admin caller has no room to pass).
- Menu rows use `ActionRow` with solid `bg-peach` / `bg-lavender` bubbles.
- Confirm boxes: white `rounded-[1.5rem]` + `ring-line/70` + clay shadow; the repeat checkbox
  sits in a `.tile`; errors in `bg-butter-light ring-butter-shade`. Footer: solid `bg-cream`.
