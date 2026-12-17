# Onboarding (`/onboarding`): page spec

Overrides MASTER.md for the onboarding pages only. Everything not listed here follows MASTER.

## Layout (phones)

- One question per screen. The page sits outside AppShell, so it has its own header and action bar.
- **Header** (`sticky`, solid `bg-cream` with a cream fade under it): a 3-column grid with back (IconButton), LangToggle in the middle and "Later" (`zoneAction` pill) on the right. Under it, the progress track runs the full width with the `n/11` count at its end. On done the count turns into a green check. The step name is not in the header on phones. It sits in the question bubble.
- **Question bubble** (MascotSays): a full-width white card (`rounded-[1.75rem]`, `--shadow-clay`). Its top row holds the avatar, "น้องโมชิ" and the signal bars, with the step-name pill on the right. The name row never wraps; a long step name truncates instead (topic's pill is the short "หัวข้อคุย"). Below that come the h1 (`text-[1.375rem]`, display font) and the helper or reply line. Above a 3D stage (name, rules, mochi, done) the avatar is hidden and the bubble gets a white tail that points down at the mascot.
- **Fill rule**: the step fills the room from the bubble down to the action bar. Root `min-h-dvh flex-col`, then `main flex-1`, then the keyed step `flex-1 flex-col gap-4`. One part grows:
  - 3D stage: `flex-1` with a cap (17 to 21rem). Name keeps a 8rem minimum and mochi 5rem (the customiser always shows its mochi).
  - Rules and done: the stage sits in a measured slot (`useRoom`, `flex-1 min-h-0`). It shows only when the slot has 5rem plus its 16px gap; otherwise it steps aside, the page hears it (`onRoom`) and the bubble gets its little avatar back instead of the tail. So the rules and today's match always fit above the action bar (320×640: no scroll), with no fixed height cut-off.
  - A squeezed stage (under 7rem, a size container query) hides its name tag and floats its say bubble off screen (`sr-only`, still announced), so the mochi itself stays visible.
  - ChoiceGrid: the grid is `flex-1` (and so are the intent and topic wrappers) with plain `auto` rows, which stretch to share the room left above the action bar. A row never shrinks below its words, so a crowded list just scrolls. No caps, no `dvh` estimates; from `lg` the grid stops growing. Measured gap to the bar = the designed 16px on loves, intent, topic, life and online at 375×812, 390×844, 430×932 and 768×1024.
  - Story notepad: the card is `flex-1` and its lined textarea grows inside it.
  - Long lists (interests, life, style) are allowed to scroll. The 6.25rem bottom padding keeps the last row clear of the bar.
- **Short phones** (`max-height: 700px`): the header row gaps tighten (`gap-y-2 pb-2`), and on the mochi screen the bubble drops its helper line (the tabs already say colour / face / accessory).
- **Action bar**: fixed at the bottom with a cream fade. Inside is a solid white `rounded-[1.75rem]` tray (`--shadow-lift`) holding one full-width `Button` (lg). Main action = coral. Skip = white secondary. A disabled "calm" state = flat cream-3 (`aria-disabled`).

## Pieces

- **Progress**: one pressed cream-3 track (`h-3`). A peach-to-coral fill slides with `spring.soft`, and cream notches mark the steps. `role=progressbar` keeps its values.
- **ChoiceGrid** (loves, intent, topic, life, online, style): 2 equal columns on phones, `gap-2.5`. On a wide column (`@min-[33rem]`, hinted lists `@min-[40rem]`) 3 columns, built as 6 tracks (a tile takes 2), so the last row is always even: 2 leftover tiles take half each, 1 leftover makes the last 4 tiles a 2×2 (loves and topic with 4 tiles read 2×2, never 3 + a lonely 1).
  - Tile = white raised (`--shadow-clay`, `ring-line/70`). Picked = `bg-butter-light ring-2 ring-butter-shade --shadow-puffy`, with a corner badge (ink check, or butter star on loves) and a pop. "Full" tiles go flat cream-2 (no opacity).
  - Row tiles: tone icon bubble on the left, words on the right (`min-h-16`). Under a 20rem column (320 phones) a tile with a hint line stacks its icon above centred words, so "สายสติกเกอร์" never breaks mid-word. Stacked tiles (loves, online): big icon on top, words under it (`min-h-28`).
  - An odd last tile spans both columns. "See more" is a cream-2 well tile. The "own option" cell matches a tile (same radius, height and icon bubble).
  - The counter is a centred pill: dots or stars plus `n/max`. It turns butter when the max is reached.
- **Interests**: a search field (`h-13`, pressed well) above one toned `.zone`. The zone tone = the category's colour (Popular = peach, search = peach).
  - Zone head: icon bubble, h2 (19px, 20px from `sm`, same as `<Zone>`) and a "Categories" `zoneAction` pill. The zone is hand-built only because its h2 takes focus when a category opens.
  - Categories open inside a pressed `.tile` well labelled "เลือกหมวด", so they never read as more interests: an even 2×7 grid of pills (Popular + 13 groups, `auto-rows-fr`, `px-2.5 gap-1`, labels wrap balanced at line-height 1.3, e.g. "ออกไป / ข้างนอก"). The coral count badge sits on the pill's corner (as on the house Tabs).
  - Tags are a 2-column grid of InterestChips: full-width pills that may wrap (line-height 1.3), with a dot in the category colour. Picked = filled in the category colour with a check. A loved tag gets a butter star badge. An odd last search result spans both columns.
  - "Add <word>" in the zone is a secondary Button: the docked "ไปต่อ" stays the one coral button.
- **Rules**: a mint zone with 3 tile rows, each with its own tone bubble (mint, pink, sky).
- **Mochi customiser**: a stage with a say bubble, then the house Tabs, then one white card. The card's "group · current choice" caption wraps under the group name instead of being cut off.
  - Colours: 4 + 3 swatches (52px) with an ink ring that slides (`spring.soft`) and a check.
  - Faces: a 3-column grid. Accessories: a 5-column grid (`gap-0.5`, no side padding) with 13px labels on one line, "Headset" included, at 320.
  - The selection plate is the butter "selected" recipe.
- **Invite post** (intent and topic): the house `<Zone tone="butter">` "Mochi will post this" (19px title like every zone). It holds a pressed white textarea well and two equal pill selects (when / where, at least 44px). The when labels are the composer's short words ("คืนนี้ / สุดสัปดาห์ / เมื่อไหร่ก็ได้", "Tonight / Weekend / Anytime"), and the where pill shows only the province beside its pin (the native picker keeps "เจอกันที่…"), so both read on one line from 360px (measured 375 and 360: 44px, one line). A longer value still wraps instead of being cut off; under 360px they stack one per row.
- **Intent**: a centred "เลือกได้หลายอย่าง / Pick all that apply" pill over the grid (the counter-pill look), which stays after the first pick; the bubble's helper is just "เปลี่ยนทีหลังได้ / You can change it later" and makes way for Mochi's reply. The hint line under each goal shows from 640px.
- **Done**: a happy stage, then a pink zone with today's match as a `.tile` row. The signal legend opens as a 2-column tile grid; the 5th level spans both columns (5 across from 26rem).
- **Icons**: lucide only. The emojis in style and life-stage options are replaced by lucide icons: `lifeStageIcon` (src/lib/lifeStages.ts, shared with profile, Me, compare and the preview panel) and `STYLE_LOOK`. Each category has an icon in `CATEGORY_ICON`.

## Desktop (≥ sm / lg)

- The layout logic is unchanged: a preview panel on the left and the step on the right, with the glass action row under it.
- Neither side has a frame: the step's bubble, zones and tiles are the cards (no glass card around them, so never a card in a card). The preview panel's placeholders are solid cream-2 wells, not dashed outlines.
- ChoiceGrid rows keep their own height (no stretching).

## Rules kept

- No see-through fills. Focus rings use `--color-focus`. Sliding indicators use `spring.soft`. Presses and pops use `spring.bouncy`.
- Text is 13px or larger. The only exception is the numeric count badge (11px), as in MASTER. Thai on chips, pills and tiles uses line-height 1.3 or more.
- Tap targets are 44px or larger. The LangToggle segments are foundation code and have their own hit area.
