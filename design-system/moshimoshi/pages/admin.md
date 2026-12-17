# Staff console (`/admin`, `/admin/rooms`): page spec

Overrides MASTER.md for `src/pages/admin/**` where they differ. Everything else follows MASTER.
These pages sit outside the app shell (no tab bar), so `<main>` pads the bottom with `pb-12`,
not `--nav-space`. Function over flourish, but the same Soft Clay parts as the app.

## Shared frame

- `PageHeader` (sticky on phones) + a column of zones with `gap-4`. Reports page is
  `max-w-6xl`, rooms page `max-w-4xl`.
- **StaffNav** (`StaffNav.tsx`) is the first block on both pages: a segmented well
  (`bg-cream-2` + well shadow) with two equal links, Reports and Rooms & events. The page you
  are on is the butter pill (`bg-butter` + `--shadow-puffy`) with `aria-current="page"`; it
  replaces the old header links. Full width on phones, `md:w-fit`. Under 360px the icons hide
  so "ห้องและอีเวนต์" fits whole.
- Header actions: reports has refresh and back-to-app, both 44px white circles (`IconButton`
  and `HomeLink` from `StaffNav.tsx`). Refresh spins while busy. Rooms has the same `HomeLink`,
  so both headers end the same way.

## Reports (`/admin`)

1. **Overview** (`StatsStrip`): a sky `Zone` of four equal `.tile`s, `grid-cols-2` on phones,
   `sm:grid-cols-4`. Each tile is one stacked column, the same at every width: a 32px icon
   bubble in its own tone (open pink, members peach, active mint, messages sky), the number
   (24px display, rolls with `spring.bouncy` when it changes), the label, all centred. Tiles
   are 112px tall (skeleton `h-28`). No icon-beside-number row: long counts made some tiles
   stack and others not, which left the 2x2 grid lopsided at 320px. A 7-digit count still fits
   at 320. Open reports above 0 turn the tile `bg-butter-light` (needs attention). Error = one
   line + a `sm` secondary Retry, centred.
2. **Reports** (`Zone bare`, pink, Flag icon): full-width `Tabs` (`md:w-fit`) with the open
   count as the badge, then the panel. Cards stack in one column, `xl:grid-cols-2`; an odd
   last card sits centred at half width instead of leaving half a row empty.

### Report card (`ReportCard`)

One `card p-4`, fields stacked top to bottom (no side-by-side columns on phones):

- Head: the reason alone on the first row, a pink-light pill with a pink flag dot. It never
  cuts: it wraps (`overflow-wrap:anywhere`) with a `rounded-[1rem]` radius, so a 2-line pill
  stays a soft box. Real reasons fit on one line at 320px in both languages. Second row:
  the reporter's 24px avatar and "reported by" (truncates) on the left, the time on the right
  (`text-xs`).
- Details (16px body, wraps long links with `overflow-wrap:anywhere`).
- Context `.tile`: where it happened (room link or private chat) and the quoted message, the
  photo (white box, max 288px tall), or the removed state. "Reported from their profile"
  is a tile too, so every card has the same rhythm.
- Reported person: 48px avatar (sleepy when suspended) · label · name (17px, link with
  `after:-inset-y-[11px]`, a 46px hit area) · earlier reports. Two or more earlier reports show as a peach-light pill
  with a warning icon.
- Suspended: a lavender-light strip with the end date.
- Closed cards: a `.tile` with the status badge (mint Resolved / cream No violation), who
  closed it and when, then the note.
- Footer under a `line/70` rule, two rows:
  - Tools (`soft` `sm` buttons with a red `danger` icon so they read as risky): Delete
    message/photo, Suspend (or Unsuspend with a green icon).
  - Decision (only while open): secondary "No violation" + coral "Resolve", the one main
    action of the card. Both open a sheet; they are not the final step.
  - From 375px buttons share each row in equal halves (`flex-1`). Under 375px every button
    takes a whole row, in both rows alike (`max-[374px]:basis-full`): the longest labels
    (~150px, "Delete message", "ไม่ผิดกติกา") don't fit a half there, and a content-based
    wrap made one row pair while the other stacked.
- Delete is two taps: the button turns into a cream-3 pill "Delete it?" with a dark
  "Delete" and a ghost "Keep" (pops in with `spring.bouncy`, folds back after 6s, focus
  handling unchanged).

### Sheets (`Sheets.tsx`)

- Final confirms are `dark` `lg` block buttons (Suspend N days, Resolve, Close report) with a
  ghost Cancel under them; side by side from `sm`.
- Suspend: the person as a card row, the 1/7/30 day choice as a 3-column grid of selectable
  cards (MASTER §7.6 selected look + a check that pops), the end date and its meaning in a
  lavender tile, then the reason textarea (MASTER §7.8).
- Resolve: an icon bubble (mint resolved, cream no violation) beside the explanation, then the
  optional note.

### States

- Loading: three card skeletons. Load error: page empty state (sleepy sky Mochi 88px, one
  line, coral Retry). Refresh error over old data: a butter-light strip with a Retry pill.
- Empty tab: page empty state with a floating mint Mochi, title, one line. No second Refresh
  button: the header already has it.

## Rooms & events (`/admin/rooms`)

1. **Events** (lavender `Zone`, create action as a `zoneAction` pill; icon only under 400px).
   Each event is a `.tile` in two rows on phones: room icon 44 · title (link with
   `after:-inset-y-[11px]`, a 44px hit area) + "room · when · weekly"; then the phase badge
   on the left and a 44px Manage `IconButton` (label "จัดการ <title>") on the right. From `sm`
   it is one row. A long countdown ("เปิดอยู่ · เหลืออีก 1 ชม. 5 นาที" at 320px) wraps inside its
   pill rather than pushing the button down; then the pill is a soft box
   (`rounded-[0.875rem]!` over PhaseBadge's `rounded-full`) with balanced lines. Empty:
   sleepy lavender Mochi + coral "Create the first event". List starts at 5 with ShowMore.
2. **All rooms** (`Zone bare`, mint, "New room" as the zone action, the photo-rights hint as
   the note). Room cards (`card p-4`, tinted by `room.color` through `toneVars`): room icon
   48 · name · id · Lobby pill; tagline (2 lines); then three equal tool tiles (Open, Photo
   rights, Edit) at 56px. `md:grid-cols-2`; an odd last card centres at half width. A
   centred info line closes the zone; its icon is inline with the text, so a wrapped line
   stays centred with it.
3. **Room sheet**: a live preview tile of the room at the top, fields per MASTER §7.8 (pill
   inputs, 20px-radius textarea, two-column rows for icon/colour and hours/order), coral
   block Save. Delete sits apart under a rule: ghost with a red icon, then dark "Delete room
   and all messages" on the second tap. The lobby shows why it can't be deleted instead.

## Staff-only screen (`StaffOnly.tsx`)

- A compact page empty state centred in the viewport: `card` max 384px, 96px lavender Mochi
  (floating) with a butter shield badge that pops in, "Staff only" h1, one line for the
  reason, then full-width buttons. One coral button: Sign in (signed out), Try again (error),
  otherwise Back to home; when there is another action, Back to home is the secondary pill.
- Checking access: a bouncing lavender Mochi and one line, centred.
