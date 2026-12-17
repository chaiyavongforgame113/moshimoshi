// Small building blocks shared by the rooms list and the room page.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CalendarClock, Check, Hand, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Avatar, type MochiFace } from '@/components/ui'
import { useEvents, usePeople, usePerson } from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { eventPhase, eventWhenLabel } from '@/lib/events'
import { t } from '@/lib/i18n'
import { ease, spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { MochiColor, Room, User } from '@/lib/types'
import { liveOrSoon, useEventsNow } from '@/pages/events/lib'

export interface StackPerson {
  id: string
  color: MochiColor
  face?: MochiFace
}

/** Overlapping mochi avatars; new faces pop in, the rest slide over. */
export function AvatarStack({
  people,
  size = 28,
  max = 4,
  ring,
  label,
  className = '',
}: {
  people: StackPerson[]
  size?: number
  max?: number
  ring?: boolean
  label?: string
  className?: string
}) {
  const shown = people.slice(0, max)
  const more = people.length - shown.length
  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((p, i) => (
          <motion.span
            key={p.id}
            layout
            initial={{ scale: 0, opacity: 0, y: 6 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={spring.bouncy}
            className="relative inline-flex rounded-full bg-white ring-2 ring-white"
            style={{ marginLeft: i ? -size * 0.32 : 0, zIndex: max - i }}
          >
            <Avatar color={p.color} size={size} face={p.face} ring={ring} />
          </motion.span>
        ))}
      </AnimatePresence>
      {more > 0 && (
        // tucked under the last face like the others, so its words sit in the part that shows (the "+" stays visible)
        <span
          className="relative inline-flex items-center justify-center rounded-full bg-cream-3 pr-0.5 font-display text-[11px] font-semibold text-ink ring-2 ring-white"
          style={{ minWidth: size, height: size, marginLeft: -size * 0.32, paddingLeft: size * 0.32 + 2 }}
        >
          +{more}
        </span>
      )}
    </span>
  )
}

/** Pulsing "on air" dot. */
export function LiveDot({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion()
  return (
    <span className={`relative inline-flex size-2.5 shrink-0 ${className}`} aria-hidden>
      {!reduce && <span className="absolute inset-0 animate-ping rounded-full bg-success/50" />}
      <span className="relative inline-flex size-2.5 rounded-full bg-success" />
    </span>
  )
}

/** "กำลังคุย N คน" — or, when nobody is on, the room's event (open now, or when the next starts; never "0 online"). */
export function PresenceLine({ room, className = '' }: { room: Room; className?: string }) {
  if (room.onlineCount > 0) {
    return (
      <span className={`inline-flex items-center gap-1.5 text-sm font-semibold text-ink ${className}`}>
        <LiveDot />
        {t(`กำลังคุย ${room.onlineCount} คน`, `${room.onlineCount} chatting now`)}
      </span>
    )
  }
  return <NextSessionLine room={room} className={className} />
}

function NextSessionLine({ room, className }: { room: Room; className: string }) {
  const events = useEvents({ roomId: room.id })
  const now = useEventsNow(events)
  const s = liveOrSoon(events, now)[0]
  const open = !!s && eventPhase(s, now) === 'open'
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft ${className}`}>
      {open ? <LiveDot /> : <CalendarClock size={15} strokeWidth={2.4} aria-hidden />}
      {open
        ? t('อีเวนต์เปิดอยู่ตอนนี้', 'Event open now')
        : s
          ? t(`อีเวนต์ถัดไป ${eventWhenLabel(s.startsAt, now)}`, `Next event: ${eventWhenLabel(s.startsAt, now)}`)
          : t(`คึกคักช่วง ${room.primeTime}`, `Busiest ${room.primeTime}`)}
    </span>
  )
}

/** Host pill: ringed avatar + "พี่โมชิ". */
export function HostBadge({ userId, withName = true, className = '' }: { userId?: string; withName?: boolean; className?: string }) {
  const u = usePerson(userId)
  if (!u) return null
  return (
    <span
      className={`inline-flex h-7 max-w-full shrink-0 items-center gap-1.5 rounded-full bg-butter-light pr-2.5 pl-0.5 text-xs font-semibold text-ink ${className}`}
    >
      <Avatar color={u.color} size={24} face="happy" ring />
      <span className="min-w-0 truncate">
        {t('พี่โมชิ', 'Mochi host')}
        {withName && <span className="font-normal text-ink-soft"> · {u.name}</span>}
      </span>
    </span>
  )
}

const BURST = (['peach', 'butter', 'mint', 'lavender', 'sky', 'pink'] as const).map((c) => MOCHI[c].shade)

/** Ring + confetti pop, re-triggered by changing its key. */
function Burst() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <motion.span
        className="absolute inset-0 rounded-full border-2 border-coral"
        initial={{ scale: 1, opacity: 0.9 }}
        animate={{ scale: 1.9, opacity: 0 }}
        transition={{ duration: 0.6, ease: ease.out }}
      />
      {BURST.map((c, i) => {
        const a = (i / BURST.length) * Math.PI * 2 - Math.PI / 2
        return (
          <motion.span
            key={c}
            className="absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2 rounded-full"
            style={{ background: c }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 30, scale: 0.2, opacity: 0 }}
            transition={{ duration: 0.65, ease: ease.out }}
          />
        )
      })}
    </span>
  )
}

/**
 * Squishy on/off button with a celebratory pop when switched on. On = a puffy mint pill with a
 * check and its own words ("เข้าแล้ว"), so the state reads without colour; off = coral, or the
 * white pill when `quiet`. `compact` = round icon-only below md (label stays for screen readers);
 * `compact="xs"` with `size="sm"` = round only on the smallest phones (< 360px).
 * `size="sm"` = 40px tall (44px tap area) for a card's corner.
 */
export function PopToggle({
  on,
  onToggle,
  labelOn,
  labelOff,
  ariaLabel,
  srExtra,
  quiet,
  iconOn = <Check size={18} strokeWidth={2.8} />,
  iconOff = <Plus size={18} strokeWidth={2.8} />,
  compact,
  size = 'md',
  className = '',
}: {
  on: boolean
  onToggle: () => void
  labelOn: string
  labelOff: string
  /** stable accessible name; on/off is conveyed by aria-pressed */
  ariaLabel?: string
  /** read after the visible words (e.g. what it's for), so voice control still finds the button by them */
  srExtra?: string
  /** white with a hairline instead of coral: for lists and cards next to the screen's own main button */
  quiet?: boolean
  iconOn?: ReactNode
  iconOff?: ReactNode
  compact?: boolean | 'xs'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const reduce = useReducedMotion()
  const [burst, setBurst] = useState(0)
  const sizing =
    size === 'lg'
      ? 'h-12 px-6 text-[15px]'
      : size === 'sm'
        ? `h-10 px-3.5 text-sm after:absolute after:inset-x-0 after:-inset-y-0.5 ${compact === 'xs' ? 'max-[359px]:w-10 max-[359px]:px-0 max-[359px]:after:-inset-x-0.5' : ''}`
        : compact
          ? 'h-11 w-11 md:w-auto md:px-4 text-sm'
          : 'h-11 px-4 text-sm'
  const mint = MOCHI.mint
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      aria-label={ariaLabel}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!on) setBurst((b) => b + 1)
        onToggle()
      }}
      whileTap={{ scale: 0.9 }}
      initial={false}
      // pops only when switched on here (burst), not every time a list mounts with it already on
      animate={{ scale: on && burst > 0 && !reduce ? [1, 1.14, 0.97, 1] : 1 }}
      transition={{ duration: 0.45, ease: ease.out }}
      className={`relative z-10 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full whitespace-nowrap font-display font-semibold transition-[background-color,box-shadow] ${sizing} ${
        on
          ? ''
          : quiet
            ? 'bg-white text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70 hover:bg-cream'
            : 'bg-coral text-ink shadow-[var(--shadow-puffy)] hover:bg-[color-mix(in_srgb,var(--color-coral),white_12%)]'
      } ${className}`}
      style={on ? { background: mint.base, color: mint.ink, boxShadow: `inset 0 -2.5px 0 ${mint.shade}, inset 0 1.5px 0 rgb(255 255 255 / 0.6)` } : undefined}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={on ? 'on' : 'off'}
          className={`inline-flex ${!on && quiet ? 'text-coral-deep' : ''}`}
          initial={{ scale: 0, rotate: -70 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: 70 }}
          transition={spring.bouncy}
        >
          {on ? iconOn : iconOff}
        </motion.span>
      </AnimatePresence>
      <span className={compact === 'xs' ? 'max-[359px]:sr-only' : compact ? 'sr-only md:not-sr-only' : ''}>{on ? labelOn : labelOff}</span>
      {srExtra && <span className="sr-only">{srExtra}</span>}
      {burst > 0 && !reduce && <Burst key={burst} />}
    </motion.button>
  )
}

/** Join / leave a room. */
export function JoinButton({
  room,
  joined,
  onToggle,
  compact,
  size,
  quiet,
  className,
}: {
  room: Room
  joined: boolean
  onToggle: () => void
  compact?: boolean | 'xs'
  size?: 'sm' | 'md' | 'lg'
  /** the white pill instead of coral: for a list of cards, where every card has one */
  quiet?: boolean
  className?: string
}) {
  return (
    <PopToggle
      on={joined}
      onToggle={onToggle}
      labelOn={size === 'lg' ? t('อยู่ในห้องแล้ว', "You're in") : t('เข้าแล้ว', 'Joined')}
      labelOff={size === 'lg' ? t('เข้าห้องนี้', 'Join this room') : t('เข้าห้อง', 'Join')}
      ariaLabel={t(`เข้าห้อง${room.name}`, `Join ${room.name}`)}
      compact={compact}
      size={size}
      quiet={quiet}
      className={className}
    />
  )
}

/**
 * Who reacted to something of mine: "เหมือนกัน!" on a message, an answer or a story, or
 * "ฉันด้วย" on a post. Display only (you can't react to your own words). Faces for people we
 * know, a count for anyone else.
 */
export function ReactedBadge({ ids, kind = 'same', className = '' }: { ids?: string[]; kind?: 'same' | 'metoo'; className?: string }) {
  const people = usePeople()
  const blocked = useMoshi((s) => s.blocked)
  const reduce = useReducedMotion()
  const list = (ids ?? []).filter((id) => !blocked.includes(id))
  if (!list.length) return null
  const byId = new Map(people.map((u) => [u.id, u]))
  const known = list.map((id) => byId.get(id)).filter((u): u is User => !!u)
  const n = list.length
  const [a, b] = known
  const who = !a
    ? t(`อีก ${n} คน`, `${n} ${n === 1 ? 'person' : 'people'}`)
    : n === 1
      ? a.name
      : n === 2 && b
        ? t(`${a.name} กับ ${b.name} `, `${a.name} and ${b.name}`)
        : t(`${a.name} และอีก ${n - 1} คน`, `${a.name} and ${n - 1} more`)
  // the phrase itself never breaks across lines, only between the names
  const said = kind === 'same' ? t('ก็เหมือนกัน!', 'said “Same!”') : t('บอกว่า “ฉันด้วย!”', 'said “Me too!”')
  const p = MOCHI[kind === 'same' ? 'butter' : 'mint']
  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, scale: 0.6, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={spring.bouncy}
      className={`inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-[1.25rem] py-1 pr-3 pl-1.5 text-xs leading-snug font-semibold text-ink ${className}`}
      style={{ background: p.base, boxShadow: `inset 0 -2px 0 ${p.shade}` }}
    >
      {known.length > 0 ? (
        <AvatarStack people={known.map((u) => ({ id: u.id, color: u.color, face: 'happy' as const }))} size={20} max={3} className="shrink-0" />
      ) : (
        <Hand size={14} strokeWidth={2.4} aria-hidden className="ml-1 shrink-0" />
      )}
      <span className="min-w-0">
        {who}
        {t('', ' ')}
        <span className="whitespace-nowrap">{said}</span>
      </span>
    </motion.span>
  )
}

/** "เหมือนกัน!" reaction — raise a hand with the others. */
export function SameToggle({
  on,
  onToggle,
  people = [],
  count,
  className = '',
}: {
  on: boolean
  onToggle: () => void
  people?: StackPerson[]
  /** show a number instead of faces (daily-question answers) */
  count?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const p = MOCHI.butter
  const total = count ?? people.length
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      whileTap={{ scale: 0.88 }}
      initial={false}
      animate={{ scale: on && !reduce ? [1, 1.16, 1] : 1 }}
      transition={{ duration: 0.4, ease: ease.out }}
      className={`relative inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-ink transition-colors after:absolute after:-inset-y-1.5 after:inset-x-0 ${
        on ? '' : 'bg-white shadow-[0_2px_0_var(--color-line)] ring-1 ring-line/70 hover:bg-cream'
      } ${className}`}
      style={on ? { background: p.base, boxShadow: `inset 0 -2px 0 ${p.shade}` } : undefined}
    >
      {count === undefined && people.length > 0 && <AvatarStack people={people} size={18} max={3} />}
      <motion.span
        className="inline-flex"
        animate={on && !reduce ? { rotate: [0, -18, 14, 0] } : { rotate: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Hand size={14} strokeWidth={2.4} aria-hidden />
      </motion.span>
      {t('เหมือนกัน!', 'Same!')}
      {count !== undefined && total > 0 && <span className="tabular-nums">{total}</span>}
      {count === undefined && total > 0 && <span className="sr-only">{t(`มี ${total} คนกดแล้ว`, `${total} ${total === 1 ? 'person' : 'people'} tapped this`)}</span>}
    </motion.button>
  )
}
