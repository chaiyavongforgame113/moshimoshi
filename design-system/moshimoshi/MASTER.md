# moshimoshi design system: "Soft Clay" (MASTER)

The source of truth for how every screen looks, moves and feels. A page-specific file in
`pages/<page>.md` overrides this one where they differ. Built from the ui-ux-pro-max design
system query (style: Claymorphism, type: Fredoka + Nunito, motion 6/10, density 4/10), adapted
to the brand that already exists. The skill's orange and blue palette is not used: the mochi
pastels below are the brand.

Everything named here exists in code: tokens in `src/styles/index.css` (`@theme`) and
`src/lib/colors.ts` (`MOCHI`), components in `src/components/ui`, motion in `src/lib/motion.ts`.
Copy the class recipes in §7 as they are; do not invent a second look for the same thing.

## 1. Product and feel

- A Thai-first PWA for making friends (20+) through shared interests: rooms, events, "same
  wavelength" people, 1:1 chats after both say yes. Mascot: Little Mochi (น้องโมชิ), a 3D mochi.
- Phone first. Most people use it on a 360–430px screen, one thumb, often at night.
- Feel: cute, soft and toy-like (clay), playful when touched, calm to look at, never cluttered.
  Friends, not dating: no hearts-and-flames dating look, no swipe cards.
- Every screen answers three things at a glance: where am I (title), what's here (a few clear
  sections), what do I do next (one obvious main button).

## 2. Colour

### Tokens

| Role | Token (Tailwind class) | Value | Use |
|---|---|---|---|
| Page | Backdrop "Moshi Sky" + `cream` | `#fff7ee` | behind everything; calm pastel blobs |
| Surface | `card` / `bg-white` | `#ffffff` | zones, cards, white pills (always opaque) |
| Wells | `cream-2`, `cream-3` | `#ffefe2`, `#ffe4d2` | tab track, soft button, disabled, progress track |
| Tile | `.tile` (§5) | zone tint 60% + white | a row or small block inside a zone |
| Text | `ink`, `ink-soft` | `#3b2622`, `#6e5550` | all text |
| Faint text | `ink-faint` | `#806560` | placeholders, meta on white/cream only |
| Lines | `line` | `#f1ddd0` | `ring-line/70`, `divide-line/70` |
| Main action | `coral` (+ `coral-deep` for icons) | `#ff7a6b` | primary button, unread counts |
| Accent pastels | `peach butter mint lavender sky pink` | e.g. butter `#ffd66b` | strong fills: selected, you-are-here, filled pastel buttons |
| Solid tints | `{tone}-light` | = `MOCHI[tone].light` | soft fills: notes, reason dots, selected cards |
| Deep edges | `{tone}-shade` | = `MOCHI[tone].shade` | a ring or lip on a pastel fill |
| Mochi palette | `MOCHI[tone]` base / shade / light / ink | `lib/colors.ts` | avatars, room icons, zone icon bubbles, chips (inline style) |
| Focus | `focus` (`ring-focus`, `outline-focus`) | `#6b54d6` | keyboard focus only |
| Status | `success`, `danger` | `#2f9e74`, `#c93a3a` | live dots and icons; danger text |

Two butters on purpose: `bg-butter` (`#ffd66b`) is the stronger accent for "selected"; the
`MOCHI.butter.base` (`#FFE08A`) is the softer character colour. The same holds for every pastel.

### Colour roles (a colour always means the same thing)

- **butter** = you are here / selected: the nav pill, a selected card or option, "today".
- **coral** = do it / count: the one primary button of an area, unread and new counts.
- **white pill** = a secondary action (§7.1). **dark** button = a final, can't-undo confirm only
  (block, report, delete).
- **A tone per topic**, used for zones, icon bubbles and wipes:

| Topic | Tone |
|---|---|
| Mochi, me, my profile, account | peach |
| Next steps, getting started, progress | mint |
| Rooms list (each room card uses its own `room.color`) | mint |
| Events and live sessions | lavender |
| Wavelength tuning (Tune), match reasons | lavender |
| People, same wavelength, hellos | pink |
| Chats | sky |
| Invites, highlights | butter |
| Settings, safety, legal | cream |

  Neighbouring zones still must differ: if two neighbours share a topic tone, the second takes
  the closest other tone. Categories come from `CATEGORY_COLOR`, moods from `MOODS`, people from
  their own mochi colour.

### Rules (measured contrast)

- 60/30/10: cream background 60, white surfaces 30, colour 10. Colour marks meaning (a section's
  icon, a category, a state); it is not painted over whole areas.
- Text is `ink` or `ink-soft`, never a brand colour (contrast ≥ 4.5:1). Never white text on a pastel.
- On any pastel or coral fill use `ink` or `MOCHI[tone].ink` (7.4–14:1), never `ink-soft`
  (MOCHI peach 4.47, MOCHI lavender 4.19; tokens peach 3.98, lavender 3.28, sky 4.30, pink 4.12;
  coral 2.68: all fail).
- `ink-soft` passes on white, cream, cream-2 (6.1), cream-3 (5.6), tiles (6.1+).
- `ink-faint` (5.0 on cream, 4.7 on cream-2, 5.3 on white) only on white, cream, surface-2,
  cream-2 and tiles; never on cream-3 or pastels.
- `success` is 3.35:1 on white: dots and icons only, never text.
- **Nothing is see-through.** No `/NN` opacity on pastel, cream or white fills (`bg-butter/45`,
  `bg-white/90`, `bg-cream/80`): over the drifting backdrop the colour keeps changing and looks
  muddy, and page text shows through floating parts. Use `bg-{tone}-light`, `bg-cream-2`,
  `bg-white`. Opacity is allowed only on lines (`ring-line/70`, `divide-line/70`), the sheet
  overlay (`bg-ink/35`) and the ghost hover (`hover:bg-ink/5`).
- No new raw hex in components when a token or `MOCHI[...]` value exists.

## 3. Type

Fonts: Fredoka (display, Latin) with Mali fallback; body Nunito + IBM Plex Sans Thai Looped.
Thai needs height: body line-height 1.65, headings 1.3, never clip tone marks (use the
`.truncate` and `line-clamp-*` utilities as defined in index.css).

| Role | Size (phone) | Weight / font |
|---|---|---|
| Page title (PageHeader) | 24px under 400px, 26px from 400px, 30px at `lg`; home greeting 22px | display, bold |
| Zone title / Sheet title | 19px (`text-[1.1875rem]`) | display, semibold |
| Card title / person or room name | 17px (`text-[1.0625rem]`) | display, semibold |
| Body | 16px (`text-base`) | body |
| Secondary line | 14px (`text-sm`) | body, ink-soft |
| Meta, captions, chip text, tab text at 320 | 13px (`text-xs` is 13px / 1.55 here) | body or display |
| Numbers inside a badge only | 11px | display |

- Nothing a person needs to read is under 13px on a phone. Never `text-[9px]`, `text-[10px]`,
  `text-[11px]` or `text-[12.5px]` for words; use `text-xs`.
- No negative letter spacing on Thai. `tracking-tight` is 0 when `<html lang="th">` (index.css);
  do not add `tracking-[-…]` by hand.
- One idea per line: a card shows a title, one secondary line, one meta line. More detail
  lives on the detail page.

## 4. Space, size, shape

- 8px grid. Page side padding 16px (`px-4` on `main`). Gap between zones 16px (`gap-4`,
  `space-y-4`, `mt-4`; PageHeader has `mb-4`). Inside a zone or card 16px (`p-4`), compact rows
  12–14px.
- Between items in a list 12px (`gap-3`); between chips 6–8px.
- Every tap target is at least 44×44px (`min-h-11`, `size-11`). A smaller-looking control gets
  an invisible hit area: `relative after:absolute after:inset-x-0 after:-inset-y-1` (Button `sm`,
  Chip, LangToggle already do).
- Radius in this project (not Tailwind's defaults):

| Class | Radius | Use |
|---|---|---|
| `rounded-xl` / `rounded-[1.25rem]` | 20px | tile, row, text field box |
| `rounded-2xl` = `rounded-3xl` | 28px | card, zone, floating bar (`.card`, `.zone` already have it) |
| `rounded-[1rem]` | 16px | icon bubble (40–48px) |
| `rounded-[2rem]` | 32px | the sheet's top only |
| `rounded-full` | pill | buttons, chips, inputs, tabs, avatars |

  `rounded-2xl` on a box of 56px or less draws a circle (28px radius). An icon bubble is
  `rounded-[1rem]`, never `rounded-2xl`.
- Symmetry and balance: equal-width grids (`grid-cols-2/3/4/5`) instead of wrapping rows of
  uneven pills; cards in one row share a height (`h-full`); an odd last card in a 2-column
  grid spans both columns; icons and text centred on the same line; the left and right edges
  of every block line up with the page padding.
- No big empty areas: no `py-10`+ or tall `min-h` on phones except a deliberate empty state
  (max `py-8`); no half-empty rows; short pages end with something useful, never a void.

## 5. Surfaces: raised and pressed

Background → raised surface (white clay) → pressed well (tile). That is the whole ladder:
never a third level, never a shadowed card inside a zone card.

**Raised** (stands up from what is under it): zone, card, white pill, icon button, the nav.
Opaque white + `--shadow-clay`.

**Pressed wells** (sunk softly into a raised surface): tab track, `.tile`, inputs, progress
tracks. A solid tint + a small inner shadow, no border, never a shadow under it.

**Shadow roles** (`shadow-[var(--shadow-…)]`):

| Token | Role |
|---|---|
| `--shadow-clay` | raised white surfaces: zone, card, white pill, icon button, nav |
| `--shadow-puffy` | filled pastel or coral pressables: primary button, filled pastel buttons |
| `--shadow-lift` | floats above the page: sheet, sticky action bar, toast, popover, desktop hover lift |
| well | `inset 0 2px 4px rgb(201 120 90 / 0.1)`: tile, tab track, input, progress track |
| `--shadow-soft` | retired (now an alias of clay so old code matches). Do not write it in new code |

- A section is a `Zone`: coloured icon bubble + title (+ note, + one action pill using
  `zoneAction`), then content on the same white card. The zone's colour shows in the icon
  bubble, a tint under the title and a glow in its top corner, never as a border.
- Inside a zone, sub-blocks are `.tile`s or rows split by `divide-y divide-line/70`. A tile
  takes a whisper of its zone's tone (`--zone-light` 60% + white), outside a zone warm cream.
- A `.card` placed inside a `.zone` card automatically lies flat as a tile (index.css), so
  shared rows (PersonRow, EventCard…) work in both places. Still prefer:
- A list of cards (rooms, people, events) uses `<Zone bare>` (a title row on the background)
  with the cards under it, or no zone at all.
- No coloured 2px borders, no dashed lines, no frames inside frames. The one coloured ring
  allowed is a selected state (§7.6).

## 6. Components (use these, in this order of preference)

All from `@/components/ui`. Props are listed in full; everything else is the default.

- `PageHeader({ title, subtitle?, back?: boolean | path, action?, className? })`: sticky below
  `lg` (solid cream, a cream fade under it), back = white circle IconButton. At most two icon
  actions in `action`, each an `IconButton`. The subtitle shows up to 2 lines on phones, 1 line
  from `sm`. A page title may be `<KineticText text={…} />` (it pops on mount, so a sticky title
  never stays blank).
- `Zone({ title?, icon?, note?, action?, tone = 'peach', id?, bare?, className?, bodyClassName?, head? })`
  and `Section` (= Zone with `mt-4`). `icon` is a lucide icon at 20–22px; `action` is one
  `zoneAction` link or button. `bare` = title row on the background, no card.
- `Tabs({ items: { key, label, icon?, badge? }[], value, onChange, idBase? })`: 2–3 short items
  (a Thai label up to about 78px, e.g. "คลื่นเดียวกัน", fits one line at 320px). For 4+ choices
  use chips in a grid. Wire panels with `tabPanelId(idBase, key)` / `tabId(idBase, key)`.
- `Chip({ color = 'cream', selected?, onClick?, icon?, size: 'sm' | 'md' | 'lg', wrap? })`, `TagChip({ tag, selected?, onClick?, rare?, size? })`:
  static when there is no `onClick` (a flat `MOCHI.light` tint), otherwise a toggle
  (`aria-pressed`): white pill with a little lip, selected = puffy `MOCHI.base` with a check.
  `wrap` lets a long label take more lines (the pill grows) instead of truncating.
- `Button` / `ButtonLink` (`to`) `({ variant = 'primary', size = 'md', icon?, iconRight?, block? })`:
  variants `primary` (coral, puffy, lip squashes on press), `secondary` (the white pill),
  `soft` (`cream-2`), `ghost`, `dark` (final confirms only); sizes `sm` 40px (44px hit area),
  `md` 48px, `lg` 56px. Disabled is the flat cream look automatically; never add
  `disabled:opacity-*`.
- `IconButton({ label, variant = 'secondary' })`: a 44px circle; `label` is required.
- `Avatar({ color, size = 48, face, online?, ring?, label? })`; `RoomIcon({ room, size })`;
  `ReasonIcon({ kind })`; `AllDayChip({ size })`; `SignalMeter({ level, size: 'xs'|'sm'|'md'|'lg', showLabel?, short? })`;
  `WaveMatch({ level, height? })`.
- `Sheet({ open, onClose, title, width? })`: bottom sheet on phones, modal on desktop. The body
  has `px-5`; a sticky footer inside it uses `sticky bottom-0 -mx-5 px-5 bg-cream`.
- `ShowMore({ items, render, getKey, initial = 5, step?, as?, listClassName?, itemClassName?, moreLabel?, showLess? })`:
  long lists start short; its button is a `soft` block button.
- `Wizard({ steps, step, onStep, onFinish, finishLabel?, busy?, onCancel?, placement? })`: one
  question per step; its action row docks at `--dock-bottom` (or the bottom of a Sheet).
- `OwnOption`, `LangToggle({ size })`.
- Classes: `.card`, `.zone`, `.tile`, `.zone-icon`, `.glass` (desktop frost, opaque on touch),
  `zoneAction` (string export).

On phones a page's main action is full width (`block`), usually `size="lg"`, at the end of its
section or docked at the bottom. One coral button per area.

## 7. Class recipes (copy as written)

1. **White pill** (secondary Button, IconButton, `zoneAction`, back and close buttons):
   `bg-white text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)] hover:bg-cream`. Icon
   buttons are always 44px circles.
2. **Icon bubble**: inside a Zone use `<span className="zone-icon">` (it reads the zone's tone:
   base fill with a glossy highlight, glyph in the tone's ink, 40px, `rounded-[1rem]`). Outside a
   zone give it the tone yourself:
   `<span className="zone-icon" style={{ '--zone': MOCHI[t].base, '--zone-ink': MOCHI[t].ink, '--zone-shade': MOCHI[t].shade } as CSSProperties}>`.
   Bigger: add `size-12 rounded-[1.125rem]`.
3. **Tile**: `tile p-3.5` (or `p-4`); a tappable tile adds
   `flex items-center gap-3 transition-[scale] duration-150 ease-squish active:scale-[0.98]`.
4. **Row list inside a zone**: `<ul className="divide-y divide-line/70">`, each row
   `flex min-h-14 items-center gap-3 py-3` (the whole row is one link or button): Avatar 44–52 ·
   `min-w-0 flex-1` with name `truncate font-display text-[1.0625rem] font-semibold` and one line
   `truncate text-sm text-ink-soft` · meta on the right `shrink-0 text-xs text-ink-soft`.
5. **List of cards on the page**: `<Zone bare title=… icon=… tone=…>` then
   `<ul className="space-y-3">` (or `grid gap-3 md:grid-cols-2`) of `card p-4` items.
6. **Selected card or option** (a radio-like choice): `bg-butter-light ring-2 ring-butter-shade`
   plus a check icon and `aria-pressed` / `aria-checked`; unselected `bg-white ring-1 ring-line/70 shadow-[var(--shadow-clay)]`.
7. **Search field**: wrapper `relative`; input
   `h-13 w-full rounded-full bg-white pl-12 pr-13 text-base text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] outline-none placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus`;
   search icon `pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-soft` (20px);
   clear = `IconButton variant="ghost"` at `absolute top-1/2 right-1 -translate-y-1/2`.
8. **Text field / textarea**: the same input classes with `rounded-[1.25rem] px-4 py-3 min-h-12`
   (single line may stay `rounded-full`), a visible `<label>` or `sr-only` label.
9. **Progress track**: `h-2.5 overflow-hidden rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]`,
   fill `rounded-full bg-linear-to-r from-peach to-coral` (or the zone's tone).
10. **Empty state**: inside a zone, no extra card:
    `flex flex-col items-center gap-3 py-6 text-center`; on the page: `card flex flex-col items-center gap-3 px-6 py-8 text-center`.
    Content: `Avatar` 88–104 with a face · `font-display text-xl font-semibold` title · one line
    `max-w-xs text-ink-soft` · one Button. Never `py-10`+.
11. **Count badge**: `inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1.5 font-display text-[11px] leading-none text-ink`
    (+ `ring-2 ring-white` on a corner), show `99+` above 99, plus `sr-only` words.
12. **Sticky bottom action bar** (on a page with the tab bar):
    `sticky bottom-[var(--dock-bottom)] z-20 rounded-[1.75rem] bg-white p-2 shadow-[inset_0_1.5px_0_rgb(255_255_255/0.95),var(--shadow-lift)]`.
13. **Disabled / not ready**: flat `bg-cream-3 text-ink-soft shadow-none` (Button does it).
    Never `opacity-*` or `saturate-*` on a control.
14. **Segmented control** (Tabs, LangToggle): track `rounded-full bg-cream-2 p-1` + well shadow,
    active = white pill sliding with `layoutId` and `spring.soft`.
15. **Switch** (`role="switch"`, 44px hit area): track off `bg-cream-3 ring-[1.5px] ring-inset ring-ink-faint`
    (the ring keeps a 3:1 edge), on `bg-success`; a white knob with a soft shadow slides across.
    Never coral (coral is the main action and counts). Trust ladder, invite host and watch control use it.

## 8. Icons and imagery

- lucide-react only, stroke 2.2–2.6. 16px inline, 18–20px in buttons, 22–24px in bubbles and
  the tab bar. A section or feature icon sits in an icon bubble (§7.2).
- No emoji as icons. Mochi avatars (`Avatar`) are the people pictures; the 3D mascot
  (`View3D` + `MochiStage`) is used on hero moments only.

## 9. Motion and interaction

Use `motion/react` with the tokens in `src/lib/motion.ts` (`spring.soft`, `spring.bouncy`,
`spring.gentle`, `press`, `fadeUp`, `pop`, `stagger`).

- **Springs have roles.** `spring.soft`: anything that slides (sheets, `layoutId` indicators
  in Tabs, nav and LangToggle, page content). `spring.bouncy` (overshoots about 20%): presses,
  pops, badges, chips; never a slide. `spring.gentle`: hero copy.
- Every tappable surface reacts: `whileTap` scale 0.94–0.97 (cards 0.97–0.985, buttons 0.94,
  small chips 0.9) with `spring.bouncy`; desktop hover lifts 2px.
- **CSS press rule (Tailwind v4):** `active:scale-*` sets the CSS `scale` property, so it only
  animates with `transition-[scale,…]`:
  `transition-[scale,background-color] duration-150 ease-squish active:scale-95`.
  `transition-colors` and `transition-transform` make it snap.
- Selection pops (scale 1 → 1.1 → 1, or a small wiggle); sliding indicators use `layoutId`.
- Lists enter once with `stagger(0.05)` + `fadeUp`; they do not re-animate on every state change.
- Counts roll (`AnimatedNumber` in `src/pages/home/Block.tsx`); joining or sending can pop
  confetti (`Burst` in `src/pages/rooms/bits.tsx`).
- Animate transform and opacity only, never width, height, top or `filter: blur` on big areas
  (route changes fade and rise only). 150–300ms for small feedback; springs for movement.
- `useReducedMotion()`: skip decorative motion. CSS animations and transitions are already
  stopped globally.

## 10. Layout and breakpoints

- Design at 375px first, then check 320, 390–430, 768 (`md`), 1024 (`lg`: desktop shell with
  the sidebar) and 1440 (right rail).
- Phone: one column. Two columns start at `md`. Content never scrolls sideways.
- The phone tab bar (4 tabs, `src/app/AppShell.tsx`) is an opaque white clay bar floating at the
  bottom (68px + `max(12px, safe-area)`), with a cream fade behind it. It is hidden on a 1:1 chat
  and inside a room (`immersive`).
- `<main>` publishes two variables: `--nav-space` (page bottom padding: the bar + 24px) and
  `--dock-bottom` (where a composer or action bar docks: 12px above the bar; 12px above the
  safe area on immersive pages; desktop `<main>`: `4rem` and `1.25rem`). Use them, never a
  hand-written `bottom-[6.25rem]`.
- `html` has `scroll-padding-block` on phones (sticky header 78px, bar 104px), so focus and
  `scrollIntoView` stop clear of both.
- The `PageHeader` is sticky below `lg`: solid cream at every pointer type (no see-through frost,
  no live blur over the 3D canvas), a 16px cream fade under it; static and transparent from `lg`. Headers of other sticky bars follow the same rule:
  `bg-cream pointer-coarse:backdrop-blur-none`.

## 11. The 3D mascot

`View3D` draws into one page-wide canvas behind the page. Anything opaque over a `View3D` box
hides the mascot. A zone that holds one is `bg-transparent` (index.css then keeps only a light
frame). Keep `View3D` boxes a fixed size so nothing jumps while it loads.

## 12. Words

- Every string goes through `t('ไทย', 'English')`; keep both languages and their meaning.
  Labels may be shortened to fit a phone, in both languages.
- Friendly, short Thai. Buttons are verbs ("เข้าห้อง", "ทักแชท"). No "แมตช์".

## 13. Accessibility (must keep)

- Contrast 4.5:1 for text, 3:1 for icons and focus (§2 lists the measured pairs).
- Visible focus: the global `:focus-visible` ring is 3px `--color-focus` (#6b54d6). Custom
  focus styles use `ring-focus` / `outline-focus`, never lavender (2:1, fails).
- `aria-label` on icon-only buttons · 44px targets · headings in order (h1 page, h2 zone, h3
  card) · `aria-pressed` / `aria-selected` on toggles and tabs · `aria-current` on nav links ·
  live regions already in the code stay.
- State never by colour alone: the active nav tab is butter **and** bold; a selected chip has a check.

## 14. Anti-patterns to remove on sight

Zone in a zone; a shadowed card in a zone card; dashed lines and coloured frames; text under
13px; see-through fills (`bg-white/90`, `bg-mint/40`, `bg-cream/80`) and live blur on phones;
`shadow-[var(--shadow-soft)]` or `border border-line` on new surfaces; `opacity`/`saturate` for
disabled; `rounded-2xl` icon boxes (circles); negative letter spacing on Thai; a bouncy spring on
a sliding indicator; `transition-transform` with `active:scale-*`; lavender focus rings;
segmented tabs with 4 items or labels that wrap; rows of big pills that wrap unevenly; huge
gaps or half-empty screens; more than one coral button competing in one area; a different look
for the same thing on two pages; gradients on every element.

## 15. Do not change

Data, hooks, store, routes, API calls, i18n keys' meaning, analytics, accessibility wiring and
behaviour. This is a visual and interaction redesign: same features, same flows.
