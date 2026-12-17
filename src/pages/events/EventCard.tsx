// The event card every screen shares: a pastel date square (day + time), the room, the title,
// where it is now (a live countdown), who's going, and one button for that moment
// (ไปด้วย → เข้าห้องเลย → ดูแชท).
import { motion, useReducedMotion } from 'motion/react'
import { CalendarX, DoorOpen, Hourglass, MessagesSquare, Repeat } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { TiltCard, TiltGlare } from '@/components/motion'
import { ButtonLink, RoomIcon } from '@/components/ui'
import { useEventAttendees, useRoom } from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { eventChatVisible, eventPhase, eventPhaseLabel, eventWhenLabel, formatCountdown, formatSpan, msUntilClose, msUntilOpen } from '@/lib/events'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { EventPhase, MochiColor, Session, User } from '@/lib/types'
import { AvatarStack, type StackPerson } from '@/pages/rooms/bits'
import { durationLabel, eventPath, useEventHref, useEventsNow, whenParts } from './lib'
import { RsvpButton, useRsvp } from './Rsvp'

// the whole card opens the event through its stretched title link; buttons sit above it (z-10)
const stretched = "outline-none after:absolute after:inset-0 after:z-[5] after:rounded-[inherit] after:content-['']"
const focusRing = 'has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus'
// pressing the card (its title link) squishes it a little; pressing its button doesn't
const pressable = 'transition-[scale] duration-150 ease-squish has-[h3_a:active]:scale-[0.985]'

/**
 * Pulsing "on air" dot for an open event (still under reduced motion). `still`: no pulse, for a
 * second dot on the same screen (one pulse in view: the phase badge's).
 */
export function OpenDot({ className = '', still = false }: { className?: string; still?: boolean }) {
  return (
    <span className={`relative inline-flex size-2.5 shrink-0 ${className}`} aria-hidden>
      {!still && <span className="absolute inset-0 rounded-full bg-success/50 motion-safe:animate-ping" />}
      <span className="relative inline-flex size-2.5 rounded-full bg-success" />
    </span>
  )
}

const DATE_SIZE = {
  // every size keeps its own shape, centred beside the title (it never stretches into a pillar)
  sm: { box: 'w-16 min-h-16', day: 'text-xs', time: 'text-base' },
  md: { box: 'w-[4.25rem] min-h-[4.75rem]', day: 'text-xs', time: 'text-lg' },
  lg: { box: 'w-20 min-h-[5.5rem]', day: 'text-sm', time: 'text-[1.375rem]' },
} as const

// the sm/md band has 56–60px for text: English "Tomorrow" (59px) and "Yesterday" (60px) don't fit at 13px
const SHORT_DAY: Record<string, string> = { Tomorrow: 'Tmrw', Yesterday: 'Yest.' }

/**
 * The little calendar page of an event: its day on a pastel band ("วันนี้", "ศุกร์", "21 พ.ย."),
 * the start time big under it, in the room's colour (flat cream once it's over). A live dot while open.
 */
export function DateBlock({
  session,
  now,
  tone,
  size = 'md',
  className = '',
}: {
  session: Session
  now: number
  tone: MochiColor
  size?: keyof typeof DATE_SIZE
  className?: string
}) {
  const phase = eventPhase(session, now)
  const muted = phase === 'closed' || phase === 'cancelled'
  const p = MOCHI[muted ? 'cream' : tone]
  const { day, time } = whenParts(eventWhenLabel(session.startsAt, now))
  const s = DATE_SIZE[size]
  const short = size !== 'lg' && SHORT_DAY[day]
  const look = {
    background: muted ? 'var(--color-cream-2)' : p.light,
    // a neutral hairline, not a coloured frame (MASTER §5: a coloured ring means selected)
    boxShadow: `inset 0 0 0 1px rgb(241 221 208 / 0.7), inset 0 -3px 0 rgb(59 38 34 / 0.06), 0 6px 12px -8px ${p.shade}`,
  } as CSSProperties
  return (
    <span className={`relative flex shrink-0 self-center ${s.box} ${className}`}>
      <span className="flex w-full flex-col overflow-hidden rounded-[1.25rem] text-center" style={look}>
        <span
          className={`block truncate px-1 pt-1.5 pb-0.5 font-display leading-normal font-semibold ${s.day}`}
          style={{ background: muted ? 'var(--color-cream-3)' : p.base, color: muted ? 'var(--color-ink-soft)' : p.ink }}
        >
          {short ? (
            <>
              <span aria-hidden>{short}</span>
              <span className="sr-only">{day}</span>
            </>
          ) : (
            day
          )}
        </span>
        <span className={`flex flex-1 items-center justify-center px-1 py-1 font-display leading-none font-bold text-ink tabular-nums ${s.time}`}>{time}</span>
      </span>
      {phase === 'open' && (
        // still: the phase badge beside every date square carries the pulse
        <span className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-white shadow-[var(--shadow-clay)]">
          <OpenDot still />
        </span>
      )}
    </span>
  )
}

/**
 * Where the event is now, with its countdown: "เปิดในอีก 1 ชม. 20 นาที", "เปิดอยู่ · เหลืออีก 35 นาที",
 * "จบแล้ว", "ยกเลิกแล้ว". Re-render it with useEventsNow (the minute ticks and the phase flips).
 * `countdown={false}`: just the phase ("ยังไม่เริ่ม", "เปิดอยู่ตอนนี้"), on a screen that shows the time left elsewhere.
 * `short`: the phone form for a card's narrow column ("อีก 1 ชม. 20 นาที", "เหลือ 35 นาที"); the hourglass or live dot says which.
 */
export function PhaseBadge({
  session,
  now,
  size = 'sm',
  countdown = true,
  short = false,
  className = '',
}: {
  session: Session
  now: number
  size?: 'sm' | 'md'
  countdown?: boolean
  short?: boolean
  className?: string
}) {
  const phase = eventPhase(session, now)
  const span = formatSpan(phase === 'open' ? msUntilClose(session, now) : msUntilOpen(session, now))
  const line = !countdown
    ? eventPhaseLabel(phase)
    : short && phase === 'open'
      ? t(`เหลือ ${span}`, `${span} left`)
      : short && phase === 'upcoming'
        ? t(`อีก ${span}`, `In ${span}`)
        : formatCountdown(session, now)
  const box = size === 'md' ? 'min-h-9 px-3.5 text-sm gap-2' : 'min-h-7 px-2.5 text-xs gap-1.5'
  const look: Record<EventPhase, string> = {
    open: 'bg-mint text-ink shadow-[inset_0_-2px_0_rgb(59_38_34/0.12),inset_0_1.5px_0_rgb(255_255_255/0.6)]',
    upcoming: 'bg-lavender-light text-ink',
    closed: 'bg-cream-3 text-ink-soft',
    cancelled: 'bg-cream-3 text-ink-soft',
  }
  const icon =
    phase === 'open' ? (
      <OpenDot />
    ) : phase === 'upcoming' ? (
      <Hourglass size={size === 'md' ? 15 : 13} strokeWidth={2.4} aria-hidden className="shrink-0" />
    ) : phase === 'cancelled' ? (
      <CalendarX size={size === 'md' ? 15 : 13} strokeWidth={2.4} aria-hidden className="shrink-0" />
    ) : null
  return (
    <span className={`inline-flex max-w-full items-center rounded-full py-1 font-display leading-tight font-semibold ${box} ${look[phase]} ${className}`}>
      {icon}
      <span className="min-w-0 [overflow-wrap:anywhere]">{phase === 'open' && countdown && !short ? t(`เปิดอยู่ · ${line}`, `Open · ${line}`) : line}</span>
    </span>
  )
}

/** People going (me first when I am), for an AvatarStack. */
function crowdOf(attendees: User[], myId: string): StackPerson[] {
  return attendees.map((u) => ({ id: u.id, color: u.color, face: u.id === myId ? ('happy' as const) : undefined }))
}

/** "12 คนจะไป", or "มาด้วยกัน 12 คน" once it's over. */
function countLine(count: number, phase: EventPhase): string {
  if (phase === 'closed') return t(`มาด้วยกัน ${count} คน`, `${count} came`)
  if (phase === 'open') return t(`${count} คนมาแล้ว`, `${count} here`)
  return t(`${count} คนจะไป`, `${count} going`)
}

/**
 * The one button for this moment, or nothing (a cancelled event, a chat that's hidden now). Quiet
 * looks on purpose: cards sit in lists and on home, next to the screen's own main button.
 */
function ActionFor({
  session,
  phase,
  now,
  going,
  onRsvp,
  href,
  compact = false,
}: {
  session: Session
  phase: EventPhase
  now: number
  going: boolean
  onRsvp: () => void
  href: string
  compact?: boolean
}) {
  if (phase === 'upcoming') return <RsvpButton session={session} going={going} onToggle={onRsvp} quiet compact={compact} />
  const buttonClass = `relative z-10 h-11 shrink-0 ${compact ? 'max-md:w-11 max-md:gap-0 max-md:px-0' : ''}`
  const labelClass = compact ? 'max-md:sr-only' : undefined
  if (phase === 'open')
    return (
      <ButtonLink to={href} variant="secondary" size="sm" icon={<DoorOpen size={17} strokeWidth={2.4} aria-hidden />} className={buttonClass}>
        <span className={labelClass}>{t('เข้าห้องเลย', 'Go in now')}</span>
        <span className="sr-only">{t(` ${session.title}`, `: ${session.title}`)}</span>
      </ButtonLink>
    )
  if (phase === 'closed' && eventChatVisible(session, now))
    return (
      <ButtonLink to={eventPath(session.id)} variant="secondary" size="sm" icon={<MessagesSquare size={16} strokeWidth={2.4} aria-hidden />} className={buttonClass}>
        <span className={labelClass}>{t('ดูแชท', 'See the chat')}</span>
        <span className="sr-only">{t(` ${session.title}`, `: ${session.title}`)}</span>
      </ButtonLink>
    )
  return null
}

/**
 * One event. `card`: full details and attendee avatars.
 * `compact`: a shorter row for home and pinned events. `eyebrow` replaces the room name.
 */
export function EventCard({
  session,
  variant = 'card',
  showRoom = true,
  eyebrow,
  index = 0,
}: {
  session: Session
  variant?: 'card' | 'compact'
  showRoom?: boolean
  eyebrow?: ReactNode
  /** place in a list (a small stagger as cards appear) */
  index?: number
}) {
  const now = useEventsNow([session])
  const phase = eventPhase(session, now)
  const room = useRoom(session.roomId)
  const attendees = useEventAttendees(session.id)
  const myId = useMoshi((s) => s.me.id)
  const rsvp = useRsvp()
  const going = rsvp.isGoing(session.id)
  const count = session.going + (going ? 1 : 0)
  const reduce = useReducedMotion()
  const tone: MochiColor = room?.color ?? 'lavender'
  const p = MOCHI[tone]
  const muted = phase === 'cancelled' || phase === 'closed'
  const href = useEventHref()(session, now)
  const homeRow = variant === 'compact' && showRoom
  const action = <ActionFor session={session} phase={phase} now={now} going={going} onRsvp={() => rsvp.toggle(session)} href={href} compact={homeRow} />
  const title = (
    <Link to={href} className={stretched}>
      {session.title}
    </Link>
  )
  // the room's name with its little badge (or the caller's eyebrow instead)
  const top = eyebrow ? (
    <p className="truncate text-xs font-semibold text-ink-soft">{eyebrow}</p>
  ) : (
    showRoom &&
    room && (
      <p className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-ink-soft">
        <RoomIcon room={room} size={20} />
        <span className="min-w-0 truncate">{room.name}</span>
      </p>
    )
  )

  if (variant === 'compact') {
    return (
      <article
        className={`card relative isolate flex items-center gap-x-3 gap-y-2.5 overflow-hidden p-3 ${homeRow ? 'min-h-[5.5rem]' : 'flex-wrap'} ${pressable} ${focusRing}`}
      >
        <DateBlock session={session} now={now} tone={tone} size="sm" />
        <div className={`min-w-0 ${homeRow ? 'flex-1' : 'flex-[999_1_9rem]'}`}>
          {top}
          <h3
            className={`font-display text-[1.0625rem] font-semibold [overflow-wrap:anywhere] ${muted ? 'text-ink-soft' : 'text-ink'} ${homeRow ? 'line-clamp-1 leading-snug' : 'line-clamp-2 leading-snug'}`}
          >
            {title}
          </h3>
          <p className={`mt-1 flex min-w-0 items-center gap-x-2 gap-y-1 text-xs text-ink-soft ${homeRow ? '' : 'flex-wrap'}`}>
            <PhaseBadge session={session} now={now} short className={homeRow ? 'min-w-0 [&>span:last-child]:truncate' : undefined} />
            {count > 0 && <span className="shrink-0">{countLine(count, phase)}</span>}
          </p>
        </div>
        {/* beside the title when it fits; otherwise a full-width row of its own (it only grows once it's alone) */}
        {action && <span className={`ml-auto flex shrink-0 ${homeRow ? '' : 'grow *:flex-1'}`}>{action}</span>}
        {rsvp.sheet}
      </article>
    )
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring.soft, delay: Math.min(index, 4) * 0.05 }}
      className="h-full"
    >
      <TiltCard className="h-full" max={5} glare={false}>
        <article className={`card group relative isolate flex h-full flex-col overflow-hidden p-4 ${pressable} ${focusRing}`}>
          <TiltGlare />
          {/* soft room-coloured glow in the corner (a whisper, like a zone's: colour is the 10%) */}
          {!muted && (
            <span
              aria-hidden
              className="pointer-events-none absolute -top-16 -right-16 -z-10 size-44 rounded-full transition-[scale] duration-500 group-hover:scale-110"
              style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${p.base} 45%, transparent), transparent)` }}
            />
          )}

          <div className="flex items-stretch gap-3.5">
            <DateBlock session={session} now={now} tone={tone} />
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
              {top}
              <h3 className={`line-clamp-2 font-display text-[1.0625rem] leading-snug font-semibold [overflow-wrap:anywhere] ${muted ? 'text-ink-soft' : 'text-ink'}`}>{title}</h3>
              <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-ink-soft">
                <span>{durationLabel(session.durationMin)}</span>
                {session.repeatsWeekly && (
                  <span className="inline-flex items-center gap-1">
                    · <Repeat size={13} strokeWidth={2.4} aria-hidden /> {t('ทุกสัปดาห์', 'Weekly')}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <PhaseBadge session={session} now={now} />
          </div>

          <div className="mt-auto pt-3">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 border-t border-line/70 pt-3">
              <span className="flex min-w-0 flex-[1_1_7rem] items-center gap-2">
                {attendees.length > 0 && <AvatarStack people={crowdOf(attendees, myId)} size={28} max={3} className="shrink-0" />}
                <span className="truncate text-sm leading-snug font-semibold text-ink">
                  {count > 0 ? countLine(count, phase) : phase === 'upcoming' ? t('เป็นคนแรกที่ไปไหม', 'Be the first to go') : ''}
                </span>
              </span>
              {/* the smallest phones: the button gets its own full-width row */}
              {action && <span className="ml-auto flex shrink-0 max-[359px]:w-full max-[359px]:*:flex-1">{action}</span>}
            </div>
          </div>
        </article>
      </TiltCard>
      {rsvp.sheet}
    </motion.div>
  )
}
