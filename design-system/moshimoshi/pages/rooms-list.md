# Page spec: Rooms list (`/app/rooms`)

Overrides MASTER where they differ. Files: `src/pages/rooms/RoomsPage.tsx`, `list/RoomCard.tsx`,
`bits.tsx`, `LeaveRoom.tsx`.

## Controls (top of the page, under the PageHeader)

- The one `?tab=` value (absent / `mine` / `events` / `my-events`) is shown as two controls:
  - **What**: `Tabs` with 2 items, `ห้อง | อีเวนต์` (icons always shown, 18px). The events tab
    carries the open-now count badge. `idBase="rooms"`; the panel is
    `tabPanelId('rooms', 'rooms' | 'events')`.
  - **Whose**: `ScopeToggle` `ทั้งหมด | ของเรา`, not above the list but on the right of the
    list's own title row (the Zone `action`): a 44px segmented pill (MASTER §7.14: `cream-2`
    well, two equal segments, the white pill slides with `layoutId` + `spring.soft`, 14px display
    semibold, no icons; segments `px-2`, `px-2.5` from 375; 36px tall with a 44px hit strip). Same
    aria as the chips it replaced: a `role="group"` with "แสดงห้อง" / "แสดงอีเวนต์" and
    `aria-pressed` buttons. Switching the tab opens that tab's whole list (`all`), exactly as the
    old four tabs did (so the events tab never lands on an empty "my events"); switching the scope
    keeps the tab.
- Above the list: only Tabs and search (phones: two rows, `gap-3`; from `sm` one row of two equal
  halves, both 52px tall). It was ~175px of controls before the first room at 375 (tabs, chips,
  search); the first card now starts 64px higher.
- Search: MASTER §7.7 exactly (white, well shadow, `ring-line`, focus ring `focus`), clear = ghost
  `IconButton` that pops in. Placeholders end whole at 320px (188px of text room): "ค้นหาห้อง เช่น
  วาโล, คาเฟ่" / "Search rooms, e.g. anime" and "ค้นหาอีเวนต์ เช่น ดูหนัง" / "Search events,
  e.g. movie" (the events one was cut mid-word, "…ดูหนัง, ว", even at 375); the sr-only label
  keeps the full "search events or rooms".

## Room list

- `<Zone bare tone="mint">`: icon bubble (grid / door / search) + title, the count in `note`
  ("8 ห้อง · คึกคักก่อน" / "8 rooms · busiest first": short so it stays one line beside the
  toggle), the `ScopeToggle` as the action, then the cards. No card around the cards.
- Title + toggle share one row in both languages at 320–430: the toggle is 140px (Thai) / 100px
  (English); the titles are 103–149px. Below 360px the zone's icon bubble is hidden
  (`max-[359px]:[&>.zone-head_.zone-icon]:hidden`) so the title gets those 52px. A search title
  ("ห้องที่ตรงกับ …") clamps to 2 lines.
- The zone head stays mounted while the toggle switches (only the cards fade up, keyed by the
  filter), and it stays when nothing matches: the empty-state card sits under the title row, so the
  toggle is always reachable. When empty the title is the plain list title and there is no note.
- The panel sits `mt-3` under the search in both tabs and the zone has no negative margin, so the
  first title row is at the same height on ห้อง and อีเวนต์ (no jump when switching).
- `grid gap-3`, 2 equal columns from `md` (`gap-4`), an odd last card spans both. 6 first, then
  the soft "ดูห้องเพิ่ม" button.

## RoomCard (167px on a 375px phone, 190px when the tagline wraps)

`.card p-3.5` (md `p-4`), whole card is the room link (stretched title link), press
`scale 0.98` + hover lift 2px (`spring.bouncy`), focus ring `outline-focus` on the card when the
title link has focus. The room's colour glows softly from the top-right corner (radial
gradient, no blur filter).

1. **Identity row**: `RoomIcon 48` · name 17px display semibold + tagline 14px ink-soft, both
   `line-clamp-2` and full width (255px at 375, 200px at 320): a long one wraps instead of losing
   its end. No host badge here: it says "พี่โมชิ" on every card, so it is not worth a third of the row.
2. *(only when present)* open-event pill (mint-light, 20px radius, small white dot bubble, chevron; its own link; the same shape as the watching badge)
   and the watching badge.
3. *(md and up only)* one line: `HostBadge` then up to 3 topic chips, mine first and selected
   (`max-h-7 flex-wrap overflow-hidden`: a chip that doesn't fit wraps out of sight, never cut).
   Every room has this row (the lobby has no tags but has a host), so cards side by side keep the
   same rows and the 2-column grid has no blank bands.
4. **Lively row**: `PresenceLine` (live dot + "กำลังคุย N คน") left · `AvatarStack 26` right.
5. **Why-me + action row**: kindred pill ("N คนที่ชอบเรื่องเดียวกับเรา", `h-7 text-xs`, the
   room's own light tint, sparkle in the room's ink; cream rooms use `cream-2`) left · join
   toggle right (the thumb corner). Below 360px the toggle is a round 40px + / check
   (`compact="xs"`, 44px hit area, words kept for screen readers), so the reason keeps its end
   (157px needed, 174px free at 320).

Why the join toggle is bottom-right, not top-right: beside the name it left the name 142px at
375 and 87px at 320. Bottom-right, the reason sits next to the action. No dashed divider, no
border. Left edges (icon, dot, pill) and right edges (faces, toggle) line up.
`AvatarStack`'s "+N" bubble tucks under the last face like the others, with left padding so the
"+" shows.

## Join toggle (`JoinButton size="sm" quiet`)

- Off: the white pill (MASTER §7.1) with a coral-deep `+` and "เข้าห้อง". Not coral: a list has
  one per card, and coral is one per area.
- On: a puffy solid mint pill (`MOCHI.mint` base, shade lip, mint ink text) with a check and
  "เข้าแล้ว" (Joined), so the state reads by words, not only colour. Pops when switched on.
- `sm` = 40px tall with a 44px invisible hit area. `lg` (room page) keeps "อยู่ในห้องแล้ว".

## Shared bits (`bits.tsx`, used by events, people, me, post and the room page)

All exports and props kept; additions are optional (`PopToggle`/`JoinButton size="sm"`,
`JoinButton quiet`).
- `PopToggle` on = solid mint (was see-through `bg-mint/70`); quiet = white pill recipe with a
  coral-deep icon; tap scale 0.9. `compact="xs"` (with `size="sm"`) = round icon-only below 360px. The "on" pop plays only when switched on by a tap, not when a
  list mounts with it already on.
- `HostBadge`: solid `bg-butter-light`, 28px tall (was `bg-butter/45`).
- `SameToggle` off: solid white with the toggle chip's lip (was `bg-white/80`).

## Empty states

`card flex flex-col items-center gap-3 px-6 py-8`: Avatar 88 (mint sleepy, or sky "wow" when
searching) · title `text-xl` · one line `max-w-xs` · one button (soft "ล้างคำค้นหา" or primary
"ดูห้องทั้งหมด / ดูอีเวนต์ทั้งหมด"), as before.

## Leave-room sheet

One white `.card`: the room (RoomIcon 48 + "จะออกจากห้อง X จริงๆ ใช่ไหม?"), then the three
"what happens" lines as plain rows (`flex items-center gap-3 text-sm text-ink-soft`), each with a
36px `bg-cream-2` circle holding a 16px icon (small info icons, not section icons, so neutral
circles rather than tone bubbles; tiles inside the white card would be a second surface level). Buttons: primary coral
"ออกจากห้อง" (it is undoable, so not `dark`) and ghost "อยู่ในห้องต่อ"; stacked on phones,
side by side from `sm`.
