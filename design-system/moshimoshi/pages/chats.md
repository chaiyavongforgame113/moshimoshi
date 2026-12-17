# Chats pages (overrides MASTER for these screens)

Files: `src/pages/chats/**` (ChatsPage, ChatPage, ChatOptions, SameButton, lib, chat/*,
intro/*). Topic tone: sky for chats, pink for hellos, mint for trust, butter for ideas.
`toneVars(color)` in lib.ts sets `--zone`, `--zone-ink`, `--zone-shade` and `--zone-light`, for a
`.zone-icon` or a compact `.zone` strip outside the Zone component.

Scope rule (from review): visual only. No new entry points or links: the header has no options
button and the sent tab's empty state has no button. One exception, decided by the lead designer
on the user's "no empty-looking space" brief: the "find more people" block under a short list
(below), which only links to the existing `/app/people` and `/app/people/<id>` pages.

## Chat list (ChatsPage)

- Tabs: "แชท | คำทักที่ส่งไป" on one line, with icons (MessageCircle, Send). Full width on
  phones, `sm:w-fit`.
- Incoming hellos: pink Section with HelloCard tiles (`grid gap-3 sm:grid-cols-2`; an odd last
  card spans both columns, `sm:last:odd:col-span-2`).
- Sent tab: the HelloCards straight on the page (`mt-4`, same grid), no section title: the tab
  already names the list and each card says "รอเขาตอบรับ".
- My chats: one sky Zone ("แชทของเรา"). Rows run edge to edge inside it
  (`-mx-[var(--zone-pad)]`), split by `divide-line/70` hairlines. No card inside a card.
- ChatRow (min 76px): Avatar 52 with an online dot · name 17px (bold when unread) + star +
  SignalMeter xs (or a cream "ปิดแล้ว" chip) · last message 14px, one line · right column:
  time 13px above a coral unread badge (24px, "99+", sr-only words; its pop is skipped with
  reduced motion) · the ghost … menu (44px).
  - Star: butter fill with an ink outline (`fill="var(--color-butter)"`, `text-ink`). Never
    `text-butter-shade` alone: 1.6:1 on white, invisible on the unread band.
  - Unread row: a `bg-butter-light` band. Other rows: hover `surface-2`. Press: scale 0.985.
- HelloCard: `.card p-3.5`. The hint line ("ทักแชทมา แตะเพื่อตอบรับ") wraps, never truncates.
  The opener is a bubble clamped to 2 lines (the clamp on an inner span). Fill only, no ring:
  theirs white, mine peach-light.
- Under a short list (fewer than 4 rows on the tab: incoming + chats, or sent hellos) and on an
  empty sent tab: `FindMore`, so the page doesn't trail off into a bare gap above the tab bar.
  - With people to suggest: a lavender `Zone` (`mt-4`, Radio bubble) "คลื่นเดียวกัน / On your
    wave", note "ยังไม่เคยทักกัน / Haven't said hi yet" (both one line beside the action), action
    = `zoneAction` "ดูทั้งหมด" + chevron to `/app/people` (icon only below 360px). Then up to 3
    people as rows edge to edge like "แชทของเรา" (`-mx-[var(--zone-pad)]`, `divide-line/70`,
    `border-t`, body `pb-0`, card clips): Avatar 44 (online dot; happy at level ≥ 4) · name 17px +
    SignalMeter xs bars · the top reason 13px, one line · chevron; each row links to
    `/app/people/<id>`, press 0.985, hover `surface-2`. The people are the people page's
    wavelength list (`onWavelength` over the same `useMatches()`, no new fetch), minus anyone we
    already have any chat or hello with. At 375×812 with 2 chats the third row sits just under
    the tab bar (a short scroll); the sent tab fits.
  - With nobody to suggest: the old compact link card: a page-level `.card p-4` link (`mt-4`,
    min 76px): a 48px lavender `zone-icon` bubble (`size-12 rounded-[1.125rem]`, Radio icon) ·
    title 17px "หาเพื่อนคลื่นเดียวกันเพิ่ม" (wraps to 2 lines at 320) over one 13px line · a chevron.
  - Fades up once (`fadeUp`, none with reduced motion); the link card also lifts 2px on hover and
    presses 0.98. The empty chats tab keeps only its own coral button (no card under it).
- Empty states: the chats tab keeps its `.card` (two mochi on a lavender wave, 20px title, one
  line, the block coral "find people" button it always had). The sent tab: a compact `.card`
  with a sleepy pink mochi (72) and the one line, no button, then the "find more" card.

## 1:1 chat (ChatPage)

- Phones: full screen, no tab bar. Desktop (lg): one opaque card (`surface-2`, lift shadow,
  ring), with a white header and a static dock; only the message list scrolls.
- Header (sticky, cream with a fade below): back as a white clay circle (44) · Avatar 44 +
  name 17px + signal bars + status line 13px (aria-live; ink while typing). No options button
  (star and close stay in the list row's … menu).
- Body: top-down, not anchored to the bottom. Order: ChatStart, banners, icebreaker, trust
  ladder, messages.
- ChatStart (first child, `grow`, content centred): it takes a short chat's spare room, so there
  is no bare band under the header or above the dock, and scrolls away once there is history.
  - Hello pending / incoming / ended: the hero. Avatar 80 on a light glow (pulsing rings while a
    hello waits; sleepy face when ended), name 19px, SignalMeter sm in a `{tone}-light` pill,
    then up to 2 match reasons as flat `{tone}-light` rows (`ul` "ทำไมคลื่นตรงกัน", 2 columns
    from sm).
  - Open chat: a small one (Avatar 56, name 17px, meter pill, no reasons), so the topics and
    the messages stay close.
- Bubbles: 22px radius, 16px text, max 80% wide.
  - Theirs: white clay (shadow-clay + ring), with Avatar 32 on the last one in a group.
  - Mine: my own mochi colour (`meColor`): `MOCHI[c].light` to `.base`, with a lip and a soft
    drop in `.shade` (so even cream reads on the page).
  - Time and SameButton on a 28px row under each group, 13px.
  - The sticker overlaps the bubble's bottom edge.
  - Mochi lines: a lavender bubble with a name label.
  - System lines: a cream pill with a white icon dot.
- Banner (incoming only): one compact `.card` strip under ChatStart: a pink icon bubble, a 15px
  bold title and a soft line. role="status". A hello we sent has no banner: "waiting" shows in
  the header status line and the dock note only (plus the system line from the data), not four
  times.
- Icebreaker: a compact butter `.zone` strip (`p-3`, no title band), about 115-140px. Icon
  bubble · a 13px label row ("หัวข้อชวนคุย", h2) with the 44px chevron toggle on it · the tip
  15px at full width (1 line when closed). Then "ใช้หัวข้อนี้" (primary sm) and "หัวข้ออื่น"
  (secondary sm) as two equal columns. The collapsing wrapper is `-mx-3 -mb-3 px-3 pb-3`, so
  the buttons' puffy shadow and hit area are not clipped.
- Trust ladder: a compact mint `.zone` strip, about 128px (145 at 320). Row 1: icon bubble ·
  13px label ("บันไดความไว้ใจ", h2) over the switch's 15px label · the switch (60x44). Row 2:
  the two steps on a 10px track (mint to butter; the step pop is skipped with reduced motion)
  and a 44px "details" chevron (`aria-expanded`). Row 3: the status line (aria-live, the
  switch's description). Details fold away in a tile: the step note, who agreed as plain lines
  with a check or clock dot (not pills, so nothing looks tappable), and the footnote.

## Dock (Composer and the notes that replace it)

- `dock` and `dockCard` (exported from ChatPanels): sticky at `--dock-bottom`, with a cream
  fade above it. The card is white, 28px radius, ring and lift shadow.
- Composer: one pill holding photo (44, mint; cream with a lock badge while locked), ideas
  (44, the white pill §7.1; butter while its list is open), the textarea (16px, no inner border; the pill shows the focus ring), and send (coral,
  puffy; flat cream-3 when disabled, never see-through; scaled to 0.92 while disabled, so it keeps
  a 44px hit area with `after:-inset-1`).
- Ideas: the panel opens above the pill, with a butter header and a hint. Each item is a
  pastel row (cycling the MOCHI lights) with a shade dot. Items pop in with a stagger
  (reduced motion: none). Focus starts on the first item.
- Waiting / incoming / ended notes use the same dockCard: a toned icon, a bold title and a
  line.
  - Incoming: accept (primary) + maybe later (soft). They stack on phones and sit side by
    side from sm (accept on the right).
  - Ended: a block soft link to find people.

## Sheets

- ChatOptions: rows are white clay buttons, 60px tall (toned icon, label, chevron): star
  (butter) and close chat (cream). Confirm steps: the message sits in a tile, the checkbox
  row is 48px, and the buttons are stacked full width (action first, cancel ghost last).
- Image sheets: the photo sits in a `.tile` frame. The GPS note is mint-light. The footer is
  sticky cream with `grid-cols-[auto_1fr]` (ghost cancel left, block action right).
  - Report reasons are 48px rows, 2 columns from sm. Selected: butter-light with a
    butter-shade ring and a check.
  - Delete confirm is a `.card`.
- Intro cards: MochiIntroCard and PairCard are `.card p-4`. People sit in 2 equal tiles. The
  pair slots are inset tiles. Locked answers are cream-3 bars (no blur).
