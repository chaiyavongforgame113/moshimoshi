# Page spec: auth and legal (/login, /auth/callback, /privacy, /terms)

Overrides MASTER.md for these pages only. Files: `src/pages/auth/**` (not `guards.tsx`), `src/pages/legal/**`.
`AuthShell`, `ErrorNote`, `Divider`, `GoogleButton`, `OpenInBrowser` and `LegalLinks` are also used by
`/compare/:id` (CompareTeaser), Settings and the landing footer: their props did not change.

## Auth frame (`AuthShell`)

- Header: logo link (mochi 36 + wordmark, 44px tall) left, `LangToggle sm` right, page padding 16px.
- Hero: speech bubble (white pill, clay shadow, 14px display) over a 120px **solid pastel halo** in a
  **neighbouring tone** so the mochi pops (peach→butter, mint→sky, sky→lavender, butter→peach,
  lavender↔pink, cream→peach; radial `light` → `base` 58% → `shade`) with a 3px white rim, mochi 96px
  floating on it. The mochi wiggles once each time its face changes (press, error, blocked). The card
  slides over the lower 40px of the halo; the mochi sits above the card (halo z auto, card `z-[1]`, mochi `z-10`).
- One card: the `.zone` recipe toned by the `color` prop (tint under the top edge, glow in the corner),
  `max-w-md`, `px-5` (`px-4` under 360px), `pt-12` to clear the mochi. Centred vertically in the
  space under the header. No blurred blobs, no `.glass` (both were see-through).
- Colour per state: welcome peach, checking/loading mint, callback error sky (CompareTeaser picks its own).

## Login (`GoogleStep`)

Order: h1 (26px display bold) → one balanced line (15px, max 19rem) → [in-app notice] → **Google
button** → [in-app hint] → [error] → promise tile → consent line → "not ready" link.

- **Google button = the page's one coral primary**, `lg` (56px), full width. The multicolour G sits
  on its own 36px white disc (Google asks for the G as-is, on white). The label is centred on the
  button (`pr-8` balances the disc) from 360px up; under 360px that padding drops (`pr-2`, button
  `pr-3`) so "Taking you to Google…" (156px) never truncates. Measured: offset 0 at 360/375, +18px at 320.
- Blocked (in an app's own browser): `variant="soft"` (flat cream, no lip), still pressable,
  `aria-disabled`. Never `opacity`/`saturate`.
- Promise tile: one `.tile` (takes the card's tone) with two rows split by `divide-line/70`, each a
  40px icon bubble (mint ShieldCheck, lavender EyeOff) + 14px text.
- Consent line (`LegalLinks consent`) 13px, centred, `text-balance`. Its two inline links get `py-3.5`: a 44px
  tap area with no change to the lines. "Not ready?" is a 44px-tall
  underlined link (peach decoration), centred.
- Fits 375×812 with no scroll; 320×640 scrolls ~90px with nothing clipped.

## Error and in-app states (compact zones inside the card)

- `ErrorNote`: empty → takes no space (the `role="alert"` element stays mounted); with text → a pink-light
  20px-radius note, danger CircleAlert icon, 14px semibold ink text.
- `OpenInBrowser`: a **lavender `.tile`** (not a nested Zone: no zone in a zone), 40px Compass bubble +
  17px h2, why-line 14px, "didn't open?" as a plain line with a lavender CircleHelp icon (no filled box:
  the tile is already the well), coral "Open in browser" while Google is blocked; once "already in a
  browser" is chosen Google is coral again and this button turns white (`quiet` prop, so one coral per card), `Divider` "or", numbered steps (24px lavender number dots, glyph pills),
  white-pill "Copy link", manual field per recipe §7.8. The nudge flash is a butter ring around the tile.
- `InAppNudge`: `lavender-light` note under the Google button.

## Loading (login check, `/auth/callback`)

- `LoadingDots`: three 30px mini mochis (peach, butter, mint) hopping in turn (`animate-bounce`,
  0.18s apart), decorative; the words carry the `role="status"`.
- Callback: h1 + one line + the mochis on a tile. Callback error: h1, the message in a tile
  (`role="alert"`), coral "Try again" (lg, full width) + white-pill "Back to home".

## Legal pages (`LegalShell`)

- Header: phones sticky like PageHeader (solid cream + 16px fade, static at `lg`), a **3-column grid**
  so it is symmetric: white 44px back circle (keeps the direct-visit → `/` rule) · centred mochi logo
  (wordmark from 401px) · `LangToggle sm`. Height stays under the 78px scroll padding.
- The document is a column of zones, 16px apart, edges on the 16px page padding (desktop `max-w-2xl`):
  1. Opening (peach zone): draft note as a butter tile with a TriangleAlert bubble (no dashed border),
     h1 28px (36px at `sm`, line-height 1.3 for Thai), "last updated" as a static `Chip` (flat peach-light,
     not the white action pill) with a calendar icon, EN-translation note, lead 16px/1.8.
  2. "The short version" (butter zone, Sparkles): one tile, rows split by lines, each with a 28px
     butter number dot, 15px/1.75.
  3. Contents (sky zone, ListOrdered, `role="list"` for Safari): rows `min-h-12` split by lines, a 32px
     number dot in the **section's own tone**, 15px semibold title, chevron; two columns from `sm`. The
     hover/press fill runs 8px past the row on each side (`-mx-2 px-2`) so it never looks clipped.
  4. Each section: a zone whose icon bubble shows its number; tones cycle
     peach → mint → lavender → sky → pink (no butter: it means "you are here"), the same colour as its
     contents row. Kept over MASTER's all-cream legal tone on purpose: 15+ cream cards in a row read
     as one wall, and the matching dot ties each contents row to its section.
  - Section numbers are visual in the bubble/dot (aria-hidden), so each h2 and contents link carries an
    `sr-only` "N. " before the title: screen readers hear "9. Your rights".
  5. "Questions?" (cream zone, Mail): contact line, legal links centred, full-width white "Back to top" pill
     (auto width from `sm`).
- Long-form type: paragraphs and lists 16px / line-height 1.8 (`P`, `List`), first paragraph flush
  with the heading. `Sub` (h3) 17px with a short bar in the section's `--zone-shade`. List markers
  bold in the section's shade.
- Purpose / data / legal basis (`Basis`): a tile per purpose; on phones each `dt` (13px semibold
  ink-soft) sits on its own line above its `dd` (15px/1.75); from `sm` a 8rem label column.
- Placeholders `[…]`: solid `bg-butter` marks. Lawyer notes: `lavender-light` boxes.
- Enter: zones fade up once with `stagger(0.05)`; reduced motion shows them at once. Contents rows
  press to 0.98.
- `LegalLinks`: under 360px the "·" separator hides (the two links may wrap onto two lines).
- Inline links inside paragraphs (third-party sites, "privacy policy" in Terms) get `py-3`, so the tap
  area is 44px tall while the text lines stay where they are.
