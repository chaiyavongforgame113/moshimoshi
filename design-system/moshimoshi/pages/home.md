# Home ("โมชิของเรา", `/app`): page spec

Overrides MASTER.md for `src/pages/home/**` where they differ. Everything else follows MASTER.

## Layout (phone first, 375x812)

- Order: greeting header, MochiCard (peach), What's next (mint), InstallCard (phones, until
  installed). Gap 16px (`gap-4`), page padding from `<main>`.
- First screen at 375x812: header, the whole MochiCard and What's next down to its coral
  button, clear of the tab bar in the first-steps states (a NextStep person card with a
  two-line reason can still end ~10px under the bar). The install card starts below the fold.
- The install shortcut lives in that foot card, not the header: MASTER §6 allows at most two
  icon actions there (bell + profile).
- **Roomy mascot.** When What's next has nothing to show (steps done, nothing next), the
  MochiCard stacks: the mascot centred, the question bubble under it with its tail pointing
  up, then the moods. HomePage passes `roomy` with the same test WhatsNext uses.
  - Phones (`max-md`): the page wrapper gets `min-h-[calc(100dvh-var(--nav-space))]` and every
    layer down to the mascot's box is `flex-1`, so the card always reaches the tab bar's gap
    (with or without the install card under it) and the mascot takes the room
    (`min-h-48 max-h-96 flex-1`; past the cap the content centres). Measured 375x812 installed:
    card 96–708, mascot 342px; 430x932: mascot 384px. 320x640 has no room to spare (page
    scrolls ~30px, as before). With the chat open the card fills the same way: the chat
    window is `flex-1` up to its usual cap, its messages sit at its foot (`mt-auto` on the log,
    so an overflowing thread still scrolls to its top), and any room past the cap centres the
    chat (375x812: card 97–708, window 262px; 430x932: window at its 288px cap).
  - `md+`: no fill; mascot 224px (`sm:min-h-56`).
  - Known: in live mode a cold open draws the compact layout until the first sync, then
    switches (roomy depends on synced data).

## Header

- Greeting 22px (`text-[1.375rem]`), 20px under 360px. The sun bubble is the `zone-icon`
  recipe in butter, round (`rounded-full`, on purpose), and hides under 360px so the greeting
  stays on one line.
- Bell (`IconButton`) rings once (rotate wiggle) when a saved event is live or soon; coral dot.
- Profile avatar: white clay circle, `transition-[scale] ... active:scale-90`.

## MochiCard

- See-through only while the 3D mascot shows (`bg-transparent`); solid (normal zone) while the
  chat is open, since the chat has no 3D.
- Side layout: mascot column 7rem (6rem under 360px), mascot box 112px tall (`h-28`; the
  mascot is width-bound, so it looks the same as at 128 and the first screen gains 16px),
  rows `gap-y-3`, question bubble with its tail at the vertical centre pointing at the mascot.
  `sm+`: the bubble hugs its words (`justify-self-start`) and the moods are `max-w-sm`, so the
  wide desktop column does not stretch them; the whole group (mascot, bubble, moods) is
  capped at `max-w-xl` and centred (`mx-auto`), so a wide zone has no empty right side. Under 360px the bubble title is 16px and `px-3.5`
  so "วันนี้เป็นไงบ้าง?" stays on one line.
- **Moods** (`MoodChip.tsx`, shared with the chat): a 5-column grid, `-mx-1.5` on phones.
  Each is a puffy square (`aspect-square w-full max-w-[3.25rem]`, `rounded-[1.125rem]`,
  light tint + base lip; selected = base fill + shade lip + a white check badge + bold label)
  with a 13px label under it (`text-xs`, centred, may wrap). Labels shortened to fit one line
  at 320px: "เหนื่อย" (was เหนื่อยจัง), "เหงาๆ" (was เหงานิดๆ). English keeps "A bit lonely"
  (soft on purpose; it wraps to two lines like "So tired"). Longest Thai label is 45px against
  50px columns at 320.
- Press: `whileTap 0.9`, hover lift 3px, selection wiggle (rotate + 1.12 pop).

## Mood chat (mochi/*)

- Header row: lock in a 40px cream well (hidden under 360px), the two-line privacy note
  (13px), restart as a white 44px circle. Restart confirm = a tile with a centred question
  and a 2-column row: white "คุยต่อดีกว่า" + **dark** "เริ่มใหม่" (clearing the chat can't be
  undone: MASTER's final-confirm variant).
- **Chat window** = a cream-2 well (`rounded-[1.25rem] p-3`, well shadow), scrolling,
  `max-h-[min(18rem,42dvh)]` (`sm:max-h-80`). White bubbles inside a well follow the
  segmented-control pattern (white pill on a track), not a card in a card.
- **One stack only:** zone → well → flat block. Anything bigger than a bubble in the thread is
  flat (`bg-white ring-1 ring-line/70`, no shadow) and holds no boxes of its own.
- Mochi: 34px avatar + white bubble `rounded-[1.375rem] rounded-bl-md`, clay shadow, 16px
  display text. Tip = `bg-butter-light` (no ring: a coloured ring means selected).
  Me: mood base fill + shade lip, `rounded-br-md`.
- Suggestion cards and the hotline block: flat white `rounded-[1.5rem] p-4 ring-1 ring-line/70`
  blocks in the thread (no shadow), tone washing down from the top
  (`linear-gradient(MOCHI.light, white 5.5rem)`), 17px titles, one full-width coral button.
  Hotline (pink): `zone-icon` + h3 title, then the numbers as plain rows split by
  `divide-y divide-line/70` (coral phone bubble, 24px number in coral-deep, name, note; min
  64px; hover underlines the number). No Zone inside the zone, no tiles inside the block.
- Breathe: **below the chat window, not in it** (a nested scroll hid its title or the skip
  button on short phones), a `tile` in lavender (`toneVars('lavender')`, no shadow); on mount
  it focuses its heading and `scrollIntoView({ block: 'nearest' })` (smooth unless reduced
  motion), which the html scroll-padding keeps clear of the header and the tab bar. Rhythm =
  2-column choice, MASTER §7.6 without the shadow (unselected `bg-white ring-1 ring-line/70`,
  selected butter + check); 160px breathing circle; phase word + count bubble on one line;
  progress bar + seconds left on one line (`scaleX`, not width); full-width secondary skip.
  About 430px tall: fits between header and bar at 320x640 (106–536) and 375x667 (126–563).
- **Dock**: replies in a 2-column grid (`gap-2`, chips `min-h-12 rounded-[1.25rem] px-2`,
  14px text (`max-[374px]:text-xs`), 16px icon, `gap-1`, centred, white clay or a mood tint
  with a base lip), so every half-cell Thai label is one line from 360px (no orphaned last
  word, no 2-line chip beside a 1-line one); two labels shortened to match their English:
  "คุยเรื่องที่ชอบ" (was หาคนคุยเรื่องที่ชอบ), "หาเพื่อนที่เข้าใจ" (was …เรื่องนี้). At 320 the
  longest ones still wrap. An odd last reply spans both columns; the
  five moods use the same 5-column MoodChip grid as the card; "อื่นๆ" always takes a full row
  (its opened field too). No `text-balance` on Thai chip labels (it splits words like
  กำลัง|ใจ). Aside = centred ghost pill with a solid line-coloured underline. On `sm+` the
  reply grid is capped at `max-w-lg` and centred.
- Composer: white pill field, well shadow, `ring-1 ring-line`, focus `ring-[3px] ring-focus`;
  send = coral `IconButton` (flat cream when empty, no opacity).

## What's next (mint)

- Progress: 44px Mochi avatar, "เริ่มต้น 2 ขั้น" left and "ทำแล้ว 0/2" right, then one well
  per step (`grid`, `h-2.5`) that fills mint with `scaleX` and a 120ms stagger.
- Step tile: `tile p-4`, butter `zone-icon` 48px (number or sparkle), 17px title, 14px line;
  the full-width coral `lg` button sits under the tile (`mt-3`), not inside it, exactly like
  Me's "คลื่นชัดขึ้น" next step (also a 48px bubble at every width).
- NextStep card: tile with the person/room tone washing down, eyebrow as plain 13px
  ink-soft text (a white pill would read as a button), 52px visual, 17px title, full-width
  `lg` primary. The event title link has a 44px hit area.

## Sheets

- Bell sheet: events in one white `card` with `divide-y divide-line/70` rows (min 64px): tone
  bubble (mint radio when live, lavender calendar otherwise), 17px title (truncate), when/live
  line with a success dot, chevron. Empty: centred 88px lavender avatar + the line as an 18px
  display title. Footer: full-width secondary `lg` "ดูอีเวนต์ของเรา".
- First-steps follow-up: centred 88px avatar popping in (`spring.bouncy`) with a butter
  party-popper badge, the line centred, full-width coral `lg` + ghost "ไว้ก่อน".

## Install card

- `card p-4` button: sky `zone-icon` 48px, 16px title, 13px line, a 32px sky-light chevron
  bubble. Hover lift 2px, tap 0.97 (`spring.bouncy`).

## Helpers

- `toneVars(tone)` in `Block.tsx`: the `--zone*` variables for a `zone-icon` or `.tile`
  outside a Zone.
