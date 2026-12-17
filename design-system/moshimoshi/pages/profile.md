# Page spec: someone's profile (`/app/people/:id`)

Overrides MASTER.md for this page only. Files: `src/pages/people/ProfilePage.tsx`,
`src/pages/people/profile/*`.

## Order (top to bottom, phone)

1. **PageHeader** (sticky): back · the person's name as the `h1` in `KineticText` (same letter pop
   as the People, Chats and Home headers; a blank title seen earlier was a background-tab freeze,
   not a bug) · subtitle "relative age · area" · the `⋯` safety menu.
2. **Hero** (`ProfileHero`, no card: the mochi floats on the sky):
   - 3D mochi stage `h-52` (`sm:h-60`; `h-36` on screens under 700px tall, the Me page keeps
     `h-40`), pulsing `Rings` in their colour when online. Stage and rings share their own box,
     so the rings centre on the mochi, not on the stage plus the pill (or the Me page's swatches)
     under it. `Rings` carries its own presence context, so an `AnimatePresence initial={false}`
     above it never freezes them on their last (invisible) keyframe.
   - From `md` the hero is a two-column grid `minmax(0,20rem) 1fr` (20rem so the Me page's seven
     swatches fit one row; the other profile stays balanced: mochi + tag left, bubble + actions
     right).
   - Entry on first load (and on switching to another profile, which remounts it): the name tag
     and the bubble pop in, the zones below reveal on scroll and the stories tilt in. The page's
     `AnimatePresence` (profile ⇄ "hello sent") has no `initial={false}`: that flag reached every
     motion child and froze all of these. The profile wrapper itself does not fade on first load
     (the route wipe already shows the page); it fades only when coming back from "hello sent".
   - One centred "name tag" pill on the cloud, overlapping the stage's bottom edge by 20px
     (`-mt-5`): the status dot (online dot pings) + status text (truncates, never wraps). 36px,
     pops in with `spring.bouncy`. No match meter: `SignalMeter`/`WaveMatch` were taken off this page
     in dab9b28 and stay off (feature set).
   - The intro bubble (`.card`, white clay): "X แนะนำตัว" label, the bio at 17px, then life-stage chips
     under a solid `line/70` rule. Each chip shows its lucide icon (`lifeStageIcon`, 16px; sparkles for
     a typed one), never the emoji, as in the onboarding picker, Me's edit sheet and compare. Its tail shows from `md` only (pointing left at the mochi); on
     phones the name tag sits between mochi and bubble, so a tail there would make the pill look
     like the speaker. Same on the Me page (its colour swatches sit there).
   - **Main actions** right under the bubble: full-width coral `lg` "ทักแชท" / "ไปที่แชท"
     (the page's one coral button), then the white `IntroButton`. From `sm` they sit in a row
     (centred on `sm`, left-aligned in the right column from `md`). From `md` the mochi column
     spans two grid rows only when there are actions (the Me page has none and stays one centred
     row). Measured: at 320×640 Thai the coral button ends at y=536; the tab bar starts at 560.
   The intro stays inside the hero (as the mochi's bubble) instead of a later section: it is who
   they are, and it keeps the main action above the fold at 375×812.
3. **ชอบเหมือนกัน** zone, tone **pink** (people): shared tags as `md` TagChips (rare = gem) and a
   note "ตรงกัน N เรื่อง"; then "ชอบอีก" (`h3`) with the rest as `sm` chips (ShowMore, 8). With
   nothing shared the zone is titled "เรื่องที่ชอบ".
4. **สไตล์ของ X** zone (`AboutBlock tone="sky"`): a `divide-y` list; each row has a 36px light-tint
   icon bubble centred at its left (`pl-12`), then a small label with the chips right under it
   (`gap-y-1`, about 76px a row on phones); one line from `sm`. Source order stays label → values
   → Edit (the grid puts Edit at the row's end). The Me page keeps the default tone (mint) and its
   edit buttons, each a `zoneAction` white pill ("แก้", or "เลือก…" when the row is empty) like
   the other zone actions on that page.
5. **ห้องที่ X อยู่** zone, tone **mint**: tappable tiles (RoomIcon 44 · name 17px · "เราก็อยู่ห้องนี้"
   only when it applies, as before: no tagline · chevron), `gap-3`, all tiles as tall as the
   tallest (`auto-rows-fr`), one column on phones, two from `sm` with an odd last tile spanning both.
6. **เรื่องเล่าของ X** zone, tone **butter**: each story is a `.tile` (no card in the card) with a
   butter-shade quote mark, the question, the answer in display type and the "เหมือนกัน!" button.
   Tiles tilt in once on scroll. Two columns from `sm`, an odd last story spans both.
7. **จูนคลื่น** zone, tone **lavender**: a tile with "จูนคลื่นตรงกัน 6/8 ข้อ" and a 4-column dot grid
   (dots pop in), then the agreed picks as a `divide-y` list (2 columns from `sm`). Before I have
   played: one page-level `card` link with a lavender icon bubble and a chevron (no emoji).

Neighbouring zone tones: pink → sky → mint → butter → lavender (all different).

Invites (`IntentsBlock`) stay off this page: they were removed on purpose in an earlier commit,
and adding them back would change the feature set.

## Sheets and states

- Safety menu: white popover (lift shadow + `ring-line/70`), each item a 36px cream icon bubble +
  label, press squish. Block sheet: the person row as a white clay card, the three facts as rows
  with small cream icon bubbles. Report sheet: reasons use the selected recipe (§7.6:
  `bg-butter-light ring-2 ring-butter-shade` + check; unselected white clay), textarea uses §7.8.
- Say-hi sheet: opener ideas use the selected recipe with a sliding `layoutId` highlight
  (`spring.soft`) and a check; textarea §7.8; the safety note is a `mint-light` well with a mint
  icon bubble.
- Hello sent: every pill and bubble opaque (`bg-white`, `bg-peach-light`), the sending pill tucks
  under the scene like the hero's name tag.
- Not found / blocked: page empty-state recipe (`card … px-6 py-8`), one full-width button.
