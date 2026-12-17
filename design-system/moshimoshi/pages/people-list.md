# Page spec: people on my wavelength (`/app/people`)

Overrides MASTER.md for this page only. Files: `src/pages/people/PeoplePage.tsx`, `PersonRow.tsx`,
`InterestSearch.tsx`, `InviteCard.tsx`, `SignalScale.tsx`, `Skeleton.tsx`, and the shared intro
pieces `IntroButton.tsx`, `IncomingIntro.tsx`, `IntroReasons.tsx`.

## Frame

- **PageHeader** (sticky): KineticText title "คนคลื่นเดียวกัน", one-line subtitle, the `?` IconButton
  that opens the signal sheet.
- **Tabs** right under the header (no extra margin: the header's `mb-4` is the gap), `w-full`
  on phones, `w-fit` from `sm`. Labels use the tab bar's words and sit on one line at 320px:
  **คลื่นเดียวกัน / Wavelength**, **ค้นหา / Search**, **ชวนเล่น / Invites**. Tabs itself keeps
  the stacked tone mark of "คลื่น" whole; the page adds no clamp patch.
- Subtitle EN shortened to "Who clicks with you, and invites to join" so it is not cut at 320/375.
- Every block below the tabs starts at `mt-4`. Left and right edges of every zone, card, tab
  track and the search field sit on the 16px page padding (measured 16/16 at 320, 375).

## Tab 1: คลื่นตรงกัน

1. **คลื่นของวันนี้ (hero)**: one `Zone` in the person's own mochi colour (Sun icon bubble,
   title, note "โมชิเลือกให้วันละคน…" / "A new pick from Mochi every day"). Compact so the coral
   button is above the tab bar on small phones (body `pt-0`), centred, straight on the zone:
   - an 88px stage: light radial halo + two slow `Rings` (84) in the person's shade + the
     `Avatar` (80) bobbing 4px every 3.2s (off with reduced motion); face falls back to
     `happy` at level ≥ 4, else `smile` (same rule as rows); the stage pops in (`pop`);
   - name `h3` 22px bold and the `SignalMeter sm short` pill (tinted `MOCHI[color].light`) on
     one row (flex-wrap: the pill drops under the name only if it cannot fit);
   - meta line 14px "relative age · area · online / last seen" (balanced, may wrap);
   - the bio, `line-clamp-2`, 14px ink;
   - the top reason as a pastel chip (`rounded-xl`, light tint, `ReasonIcon` in a white ring,
     up to 2 lines) inside the `ทำไมคลื่นตรงกัน` list; the 2nd reason shows from `sm` (two
     columns) and is hidden on phones to keep the height;
   - **actions side by side on phones too**: coral `lg` "ทักแชท"/"ไปที่แชท" (`flex-1`) + white
     `lg` "ดูโปรไฟล์ / Profile" (`px-4`, icon only below 360px); equal halves from `sm`.
   - Everything after the stage fades up with `stagger(0.06)`.
   Measured: 389px tall at 375 (TH and EN). 375×667 TH: buttons end y=532, tab bar at 586.
   320×640 TH: buttons end y≈555, bar at 559. 320×640 EN: header and meta wrap, buttons end
   y≈607 (one short scroll; accepted).
2. **คลื่นตรงกันอีก / More like you** (title "คนที่คลื่นตรงกัน" when there is no daily pick):
   `Zone bare` with a UsersRound bubble. Its tone is **pink**, or **lavender** when today's person
   is pink (neighbours never share a tone). Note = live count "N คน" (`aria-live`) + "คลื่นตรงสุด
   ขึ้นก่อน". Action = the **online filter Chip** (mint, md, Wifi icon, "ออนไลน์ N" where N = how
   many are online); below 360px the word goes `sr-only` and only the icon + count show, so the
   title keeps one line.
   - List: separate `PersonRow` cards, `gap-3`, ShowMore 5; two columns from `md` (each card about phone width; one
     full-width column at 768 looked stretched and bare) with an odd
     last card spanning both, cards in a row share a height. No per-row enter animation (ShowMore
     already fades revealed rows; the filter toggle remounts the list and must not re-stagger).
   - Filter with nobody online: page empty-state card (sleepy mint Avatar 88, one line, white
     "ดูทุกคน" button full width on phones).
3. **Empty (no daily pick and nobody)**: page empty state (§7.10): card `px-6 py-8`, Avatar 96 that
   pops in with a little turn, title, one line, one coral `lg` button full width on phones.

## PersonRow (shared by the wave list and search results)

All the old row content is kept (reasons, bio, interests, chat), only re-laid out so no line is
squeezed between the avatar and a button:

- A raised `card px-3.5 py-3`, `flex-col gap-2`, `h-full`. Header: Avatar 52 (online dot; face
  happy at level ≥ 4, else smile) beside three short lines that each fit whole at 320px: name
  17px semibold + signal **bars only** (`SignalMeter xs showLabel={false}`, its `aria-label`
  reads the level) · "age · area" 13px · status 13px ("ออนไลน์อยู่" / "แวะมาล่าสุด …"), both
  `leading-snug` (truncate clips sideways only, so tone marks stay whole).
- Bio `line-clamp-2`, 14px, full card width.
- Wave rows: the top reason (`match.reasons[0]`) in a pastel well (`py-1.5`) tinted with the person's
  `MOCHI.light`, `ReasonIcon` in a white ring, up to 2 lines, inside
  `<ul aria-label="ทำไมคลื่นตรงกัน">`. The hero and the profile carry the second reason.
- Footer (pinned to the bottom): left = "**ชอบ** · up to 3 interests" or, in search, a coral
  Search icon + sr-only "ความสนใจที่ตรงกับคำค้น" + the matching interests; **one line** with an
  ellipsis (`truncate`, the full list in `title` and on the profile), vertically centred on the
  button (a 2-line wrap beside the button looked ragged); right = the chat button, the same as the home page's top matches:
  `ButtonLink size="sm"` `h-11`, `secondary` (white) for "ทักแชท" with MessageCircleHeart,
  `soft` (cream) for "ไปที่แชท" with MessageCircle; label visible from 360px, icon only below.
- The profile link's `::after` covers the whole card (focus ring drawn on it); the chat button
  sits above it (`z-10`). The card squishes (`scale 0.985`) only when the card link is pressed
  (`has-[.row-link:active]`), not when the chat button is; desktop hover lifts 2px.
- Measured: 256px tall at 320 and 375 (TH/EN; was 254–276); only the interests line may end in
  an ellipsis.

## Tab 2: ค้นหา

1. Search field = MASTER §7.7 (white, inset well shadow, 20px icon, ghost clear button). The right
   padding is `pr-13` only while there is text (the clear button exists then), else `pr-4`, and the
   placeholder is "ลองค้นหา วาโล ถ่ายรูป จิบลิ" / "Try Valorant, photos or Ghibli", so it shows whole
   at 320 (was cut: 224px of text in 188px).
2. The `role="status"` line (hint, "พบ N คน", or "ยังไม่เจอใคร…").
3. Results: PersonRow cards, `gap-3`, ShowMore 8, two columns from `md` (odd last spans both).
4. With nothing to list (no query, or no match) the status line sits in a page empty state
   (§7.10 card): Avatar 88 (sky wink / lavender sleepy) + the status line (balanced) + three
   static help rows split by `divide-line/70` (the list is `max-w-sm`, so it stays centred under the
   mochi on tablets), each a 36px pastel circle icon + 14px text:
   "ชื่อเรื่องที่ชอบ เช่น ถ่ายรูป" (Tags), "หรือทั้งหมวด เช่น เกม ดนตรี" (LayoutGrid, the search
   really matches categories), "เจอแล้วทักแชทจากรายชื่อได้เลย" (MessageCircleHeart). The same
   `role="status"` element stays mounted in every state. At 375×812 the card ends at y=630.
   The earlier "เรื่องยอดฮิต" one-tap chips were removed: new popularity logic and a new way
   to set the query are a feature, not a redesign. Proposal for the user: bring them back if
   they want it (it filled this screen best).

## Tab 3: ชวนเล่น

- `Zone bare` butter, Megaphone bubble, title "คำชวนที่น่าไปด้วย", the note
  "จากคนที่ถูกคอกับเรา เรื่องที่เราชอบขึ้นก่อน" with each Thai phrase `nowrap` (`[&:lang(th)]:`) so
  lines break between phrases (2 lines at 320 and 375). The rest of the original note, "กด "ฉันด้วย"
  แล้วเจ้าของโพสต์จะเห็น", shows from `sm` only: beside the action pill it made the phone note 4
  lines tall; each card's footer already says who sees a "ฉันด้วย" once it is tapped; action = `zoneAction` "+ ชวนเล่น" (icon only below 360px).
- Cards in a list (`gap-3`, two columns from `md`, odd last card spans both). Empty: page empty
  state with a coral "ชวนเล่น" button.

### InviteCard

- `card p-4`, no coloured top strip. Header (board only): poster Avatar 44 + name 17px + "N นาทีที่แล้ว"
  as one link, `SignalMeter sm short` on the right (label `sr-only` below 360px).
- **Speech bubble** in the topic's `MOCHI[category].light`, with a tail pointing up at the poster's
  avatar (board only): a 32px icon bubble for the template + template name (never truncated), a
  white "# tag" pill (white so it reads on its own category tint). The head row wraps: the pill
  sits on the right when both fit whole, else on its own line. Then the post text 17px display.
- Facts: "when" (lavender), "online / province" (mint / peach) and "ว่างอีก N ที่" (butter, hosts
  only) as small **static** `Chip size="sm"` tags in one left-aligned wrapping row (not
  full-width centred pills, which read as buttons).
- Give / want in a `cream-2` well.
- Footer under a `line/70` rule: AvatarStack (max 3) + the live "N คนบอกว่าฉันด้วย" line (the
  phrase "ฉันด้วย", and "ยังไม่มีใครกด" / "เป็นคนแรกเลย", are `nowrap` so a line never breaks
  inside them), and the coral `PopToggle` "ฉันด้วย" on the right (one coral per card).
- The take-it-back sheet: the poster's sleepy Avatar next to the note in a white rounded-xl box,
  coral "ยังไปด้วย" + white "ไม่ไปแล้ว".

## Signal sheet (`?`)

- Intro text, then the 5 levels as one white `rounded-xl` list with `divide-line/70`: each row a
  48px cream-2 well holding the bars + label 17px + hint 14px.
- The "we only suggest from X up" note in a `lavender-light` box with an Info icon.
- "ดูจากอะไรบ้าง": the 8 parts as a plain 2-column bulleted list (coral dots) inside one
  `cream-2 rounded-xl` box: information, so nothing looks pressable; never a ragged row of pills.

## Skeletons (`Skeleton.tsx`, used by 11 other files, exports and props unchanged)

- `Bone` is a solid `cream-3` pulse (no see-through ink tint). Shapes stay generic because chats,
  rooms, events, admin and profiles load with them too: `CardSkeleton` = avatar 52 + two lines
  (`p-4`); `ListSkeleton` starts at `mt-4`, every card at full strength (no faded cards);
  `PageSkeleton` = a left-aligned hero card (64 avatar, three lines) + two cards.

## Intro pieces

- `IntroButton` states (met / waiting / incoming / asking) use solid tints (`mint-light`,
  `butter-light`, white + clay) at `rounded-xl`; the waiting box's focus ring is `ring-focus`.
- `IntroReasons`: life-stage emoji in a 24px `butter-light` circle at 14px (no 11px text).
- `IncomingIntro` (currently not rendered anywhere): same fixes (no `/NN` fills, no retired
  shadow, 13px minimum).

## Known limits

- 320×640 in English: the hero's buttons need one short scroll (Thai fits).
- Rows are richer and taller (about 256px) than the first redesign (94px): the reasons,
  2-line bio and interests are product content and stay.
