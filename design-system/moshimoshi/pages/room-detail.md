# Room detail (`/app/rooms/:roomId`): page spec

Overrides MASTER.md for the inside of a room. Files: `src/pages/rooms/RoomPage.tsx`,
`src/pages/rooms/room/**`, `src/pages/rooms/watch/**`. Immersive on phones (no tab bar).

## Layout, top to bottom

1. **Top bar** (sticky, PageHeader recipe: solid `bg-cream` at every pointer type and width, no
   blur, + 16px cream fade below `lg`; no fade while a clip sticks under it). Back circle · `RoomIcon` 40 (hidden under 360px so the name
   keeps its room) · name 17px bold + one meta line 13px (`LiveDot` + "กำลังคุย N คน", or a Users
   icon + member count when nobody is on) · info circle (`soft` while open) · watch circle
   (icon only on phones, "ดูด้วยกัน" from 640px). All 44px white circles.
2. **Info panel** (the info button): `RoomHero` + `RoomEventPin`, slides in (`spring.soft`, y -12).
3. **Watch panel** (when a clip is on): sticky player, then a lavender zone deck.
4. **Chat log**: `flex-1`; the message list fills the log and the newest line sits just above the
   composer. The room's welcome card (`RoomIntro`) is the list's first item with `my-auto`: a short
   history centres it in the room left above the messages, so a tall screen shows two even gaps
   instead of one bare band under the top bar (768x1024 game-night: about 160px above and below,
   was 325px above; 375x812: 28px each side; a long history: no gap). While loading the skeleton
   stays bottom-anchored (`mt-auto`); a quiet room's card is centred (`my-auto`).
5. **Composer dock**: sticky at `--dock-bottom`, 16px above it (`mt-[max(1rem,…)]` adds back the
   12px sticking lifts it by on an immersive page), a cream fade behind it (a shadow band to the
   screen edge, so it adds no scroll). Inside a zone card (the event chat) the fade and band are
   off (`[.zone_&]:hidden`): the white card is the backdrop there, and the cream band showed as a
   box under the card at the end of the page. The input's hint ends in "…" (`text-ellipsis`) when
   it does not fit (320px).

## Chat

- **Day separator**: hairline · `bg-cream-2` pill 13px semibold · hairline. Derived from `at`
  ("21:04" = today, otherwise the day text the data already carries). The first line after a
  separator shows its face and name again.
- **Their bubble**: white clay (`bg-white ring-1 ring-line/70 shadow-clay`), radius 22px, the first
  line of a run gets a 6px top-left tail; avatar 36 (44px hit area); name 14px + host pill
  (`bg-butter-light`) + time 13px.
- **My bubble**: the one-to-one chat's own bubble (chats group, `MessageList`): a
  `MOCHI.peach.light → base` gradient, its soft peach lip shadow, no ring, 6px bottom-right tail,
  ink text. Peach = me everywhere, whatever my mochi colour, so it matches the DM chat.
- Bubble text 16px, `leading-relaxed`.
- **Reactions** ("เหมือนกัน!" + ⋯) tuck 8px under the bubble's bottom edge like stickers (clear
  of the last line); they pop with the shared `SameToggle`.
- System lines: `bg-cream-2` pill. Watch notes: white clay box with a lavender icon dot.
- **Welcome card**: a butter `.zone` with a `zone-icon` party popper, rows split by `divide-line/70`.
- **Room welcome card** (`RoomIntro`, populated rooms): a `.zone` in the room's own colour, max
  384px, centred text: room-colour mochi 72 (happy) · "ยินดีต้อนรับสู่ห้อง{name}" 18px · tagline
  14px, both `text-balance` (at 320 "ยินดีต้อนรับสู่ / ห้องมุมเล่าให้ฟัง", not "…มุมเล่า / ให้ฟัง").
  It does not say "the chat starts here": live history is capped (`ROOM_HISTORY`).
- **Quiet room**: a mint `.zone`, max 384px wide, centred: room-colour mochi 88 with a waving hand,
  title 20px, one line. Purely visual: the ready-made hellos stay in the composer's Ideas list
  (a pick fills the input to tweak, never sends at once), as before the redesign.

## Composer and join panel

- White pill (`rounded-[1.75rem]` = pill at 56px), `ring-line/70` + lift shadow; the focus ring
  (3px `ring-focus`) shows only for the text field (`has-[input:focus-visible]`).
- Left: photo button (live, white circle) and the Ideas button (chats group's component).
  Right: coral send `IconButton`; flat cream and scaled to 0.9 until there is text, then it pops.
  An `after:-inset-1` hit area keeps it 44px to hit while it sits at 0.9.
- Join panel: title 16px, note 13px, coral join pill. The words ask for 12rem
  (`flex-[999_1_12rem]`), so under about 360px the button drops to its own full-width line
  (8px from each card edge) instead of squeezing the title into two lines; 320x640 Thai: title 1
  line, note 2 lines, dock 136px, the quiet room fits with no scroll.

## Info panel

- `RoomHero`: the pastel porthole card stays (the 3D mochi lives in the mask hole; nothing opaque
  goes over it), radius 28px, clay shadow, solid white porthole ring. A `float-right` spacer the
  size of the porthole and its sticker keeps them clear: the name and tagline wrap beside it, then
  take the full width below it (375: name on one line, tagline 2 lines; was a 169px column and 3
  lines). The "โมชิโมชิ~" sticker is a white pill centred under the mochi (`-bottom-4`), not beside
  it (it ran into the name). Under 360px the porthole is 96px (`--c` 62, `--r` 48), the name 24px
  and the stat cells `px-3` with 16px values, so "มุมเล่าให้ฟัง" and "20:00–23:00" stay on one
  line. Stats are a symmetric grid:
  two even white cells (members, busiest time: label 13px over a 17px value). The presence row
  across the top shows only when nobody is on (next event / busiest); "กำลังคุย N คน" is in the
  top bar already. Hosts, then the join button full width on phones (side by side from 640px).
- `RoomEventPin`: the events group's `EventCard`, or a lavender zone row (icon bubble · line ·
  `zoneAction` "สร้างอีเวนต์") instead of the old dashed box.

## Sheets

- Message actions: quote as a white clay bubble; action rows are white clay rows with the
  `.zone-icon` recipe (40px), filled by the row's `tint` class (report `bg-peach`, block
  `bg-lavender`; ManageEvent uses the same rows); report reasons are tiles, the chosen
  one `bg-butter-light ring-2 ring-butter-shade` plus the radio dot; text field recipe §7.8;
  sticky footer solid cream.
- Start watch: link field is the search-field pill (§7.7) with the focus ring on the pill; preview
  is a white clay row; start time chip `bg-butter-light`.
- Photo viewer unchanged apart from radius; the photo button's error popover is no longer clipped
  (the dock lost `overflow-hidden`).

## Watch together (lavender, as a live session)

- Consent card: a cream `.zone` (privacy, an OK to load someone else's player) with a Popcorn
  icon bubble, so it never reads as a twin of the lavender deck (MonitorPlay) right under it.
- Deck: a lavender `.zone` with a `zone-icon`.
- Deck controls: play / pause for everyone full width (coral unless a status button leads), then
  two even buttons (change clip: white pill, stop: soft). Divider is a hairline, not dashed.
- Status notes and the "ให้ทุกคนคุมได้" switch are tiles; under the sticky player they are white
  clay. The switch is MASTER §7.15 (off cream-3 + ink-faint ring, on success).
- Room-card badge (`WatchingBadge`): flat `bg-lavender-light` with a lavender icon square, no ring.

## Not here

The members, question-of-the-day and intents tabs (`MembersTab`, `QuestionTab`, `IntentsTab`) are
not rendered by any route today (rooms became chat rooms); they only got the anti-pattern fixes
(opaque fills, clay shadows, `py-8` empty states, 13px+ text). There are no in-room tabs.
