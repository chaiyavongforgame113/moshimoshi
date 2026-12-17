# Page spec: my profile (`/app/me`)

Overrides MASTER.md for this page only. Files: `src/pages/me/*` (the hero, `AboutBlock` and
`Rings` belong to the profile page group and are styled around, not edited).

## Order (top to bottom, phone)

1. **PageHeader** (sticky): "โปรไฟล์ของเรา" as `<KineticText>` (pops on mount, like the other
   tab pages) + the pencil IconButton.
2. **Hero** (`MeHero` around `ProfileHero`, no zone): 3D mochi, then the **colour swatch pill**
   right under the stage, then the intro bubble, then a full-width white `secondary` "edit"
   button (`md:w-auto`) in `ProfileHero`'s `actions` slot: under the intro on phones, under the
   bubble beside the mochi from `md` (left-aligned there, like the profile page; a separate row
   under the hero left a 70px gap). Nothing opaque sits over the View3D box.
   - The bubble's life-stage row: label left, its edit control right (`justify-between`) as a
     small white `secondary` pill with a plus ("บอกช่วงชีวิต") or pencil ("แก้"), like the other
     "แก้" pills on this page. A ghost button there read as a value, not a button.
   - Swatch pill: solid white, `ring-line/70`, clay shadow, `max-w-[21.5rem]`, starting right at
     the stage's bottom edge (no negative margin). Seven equal 28px circles in one row; each cell
     is a ≥44px tap target. Seven 44px cells need 308px, so under 360px the seven wrap 4 + 3 on a
     rounded card inside the page padding (edges line up with every other block; no bleed). From
     `md` the hero's left column is 20rem (`ProfileHero`), so the seven stay one row there too
     (was 16rem: 4 + 3 at 768 and 1280).
3. **คลื่นชัดขึ้น** zone, **lavender**: the 8-step bar (track `bg-cream-3` + inset, next
   step breathes with scaleY), the next step as a `.tile` with an icon bubble in that step's own
   tone (48px at every width, as on home's step tile), and one full-width `lg` coral button under
   the tile (not inside it). All done: the happy
   tile, then a full-width `secondary` "ดูคนคลื่นเดียวกัน" link under it (never a bare icon in the
   title band).
4. **สไตล์ของเรา** (`AboutBlock`, default **mint**, with its edit buttons).
5. **เรื่องเล่าของเรา** zone, **butter**: each story is a `.tile` with a butter quote watermark;
   two columns from `sm`, an odd last tile spans both.
6. **เรื่องที่ชอบ** zone, **pink**: `Chip`s coloured by tag category (`CATEGORY_COLOR`), loved
   ones get a filled star.
7. **ห้องของเรา** zone, **sky**: tappable tiles (RoomIcon 44 · name 17px · chevron), 1 column,
   2 from `sm` with an odd last tile spanning both.
8. **ชวนเล่นของเรา** zone, **butter** (**peach** when the wave card's archetype is butter): each invite is a `.tile`: chips row, the words in display
   type across the full width, then a footer row: "ฉันด้วย" badge left, edit + delete (44px white
   circles) right. Delete opens a confirm under a `line/70` rule: two equal halves,
   secondary "ยังก่อน" + dark "ลบเลย". Empty: one `max-w-sm` line, with "ฉันด้วย" kept whole
   (`whitespace-nowrap`; Thai splits ฉัน|ด้วย).
9. **บัตรคลื่น** (`WaveCardEntry`, archetype tone) when the waveCard feature is on.
10. **บัญชีของเรา** zone, **peach** (**pink** when the archetype is peach) (live only): grouped rows.
11. **ตั้งค่า** zone, **cream**: grouped rows. Cream is nearly white, so its header bubble takes the
    zone's shade (`--zone: var(--zone-shade)`, #F2D2B6) as the section's colour anchor.

Neighbouring tones: lavender → mint → butter → pink → sky → butter → (archetype) → peach → cream.
`MePage` reads the archetype tone (`useMyWaveCard`) and passes `tone` to `MyIntents` and `Account`
so the two zones around the wave card never share its tone (archetypes are never cream).

## Grouped rows (Settings, Account, Blocked people)

- A `divide-y divide-line/70` list straight inside the zone (no card in the zone). Row =
  `zone-icon` bubble · label (semibold) + value (`text-sm text-ink-soft`) · chevron; `min-h-16`,
  full-bleed hover/press fill `cream` / `cream-2`, `active:scale-[0.98]`.
- Each row's bubble takes its own tone through `toneVars(tone)` (`bubble.ts`), not the zone's:
  language sky, who-can-chat pink, blocked peach, install mint, redo intro butter, reset
  lavender, about sky; account: email sky, sign out peach.
- Labels wrap, never truncate. Under 360px the language row shows "ภาษา" over "Language" (the
  hint goes `sr-only`), so it stays as tall as the other rows (70px).
- In sheets (blocked list, "why" points, About principles) the same rows sit in one page-level
  `card divide-y` box.

## Sheets and wizards

- Choices use the selected recipe (`bg-butter-light ring-2 ring-butter-shade` + a check bubble that
  pops in), focus ring `focus` colour. No layoutId sliding highlight.
- "Online" picker: 2 × 2 equal tiles, each a centred icon bubble (sky/butter when on) + label.
- Story question options: 2-column grid of equal pills, odd last spans; the "ตั้งคำถามเอง" pill
  below spans the full width (its field centres, `max-w-md`).
- Chip clouds (style, life, loved tags) are centred so ragged last lines stay balanced.
- Text fields: white, `ring-line`, inset shadow, `min-h-12`, focus `ring-[3px] ring-focus`.
- Save buttons sit in a solid sticky bar at the sheet's bottom (EditSheets' save bar, the
  blocked-people footer): `sticky bottom-0 z-10 -mx-5 bg-cream px-5 pt-3 pb-1` plus a cream
  `::after` strip as tall as the sheet's bottom padding (`max(1.25rem, safe area)`, 1.5rem on
  `lg`). Sticky stops at that padding, so a safe-area-only strip let the list show through a 20px
  band under the button in sheets that scroll. The strip catches taps (no `pointer-events-none`),
  so a tap under the button never lands on the hidden list behind it. The Wizard's in-sheet
  Back/Next bar (`edit=tags`) uses the same `bottom-0` + strip.
- The colour step shows 40px swatches 4 + 3 on a `card`.
- Two-button confirms (unblock, delete invite, sign out, reset demo) are equal halves with the
  safe answer first; under 360px the dark button's icon hides so the words always fit.
- Zone title actions: under 360px "แก้" (EditLink), "ชวนเพิ่ม" and "หาห้องใหม่" show only their icon
  (the word stays as the accessible name) so every title keeps one line.
- Blocked person row: Avatar 48 · name 17px · `secondary sm` "ปลดบล็อก" on one line (the lock icon
  hides under 360px; a very long name drops the button to its own full-width line).

## Known, owned elsewhere

- `ProfileHero` centres the online `Rings` on the whole avatar column (stage + swatch pill), so on
  my profile they sit below the mochi (about 22px at 375, about 48px under 360px and from `md`
  where the pill is two rows) and the pill hides their bottom arc. Fix belongs in ProfileHero:
  wrap `Rings` + `View3D` in their own `relative` box.
