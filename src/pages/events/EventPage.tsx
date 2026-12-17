import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CalendarX, ChevronLeft, Clock, DoorOpen, Hourglass, PartyPopper, Repeat, RotateCw, Settings2, Users } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { MochiStage, View3D } from '@/components/three'
import { Avatar, Button, ButtonLink, IconButton, RoomIcon, ShowMore, Zone, zoneAction } from '@/components/ui'
import {
  retrySessionLoad,
  useCanManageEvents,
  useEventAttendees,
  useEvents,
  usePerson,
  useRoom,
  useServerFeatures,
  useSession,
  useSessionStatus,
} from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { eventPhase, eventWhenLabel, findNextInSeries, formatCountdown, nextRound } from '@/lib/events'
import { useNow } from '@/lib/hooks'
import { displayName, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { EventPhase, MochiColor, Room, Session, User } from '@/lib/types'
import { PageSkeleton } from '@/pages/people/Skeleton'
import { AvatarStack } from '@/pages/rooms/bits'
import { DateBlock, EventCard, OpenDot, PhaseBadge } from './EventCard'
import { EventChat, Note } from './EventChat'
import { durationLabel, useEventsNow } from './lib'
import { ManageEventSheet, manageOptions } from './ManageEvent'
import { RsvpButton, useRsvp } from './Rsvp'

const MIN = 60_000
const HOUR = 60 * MIN

/**
 * /app/events/:sessionId: one event through its whole life. Before: a big countdown with Little
 * Mochi, "ไปด้วย" and who's going. While open: the event's chat. After: the thread (read-only,
 * then hidden 24 hours on), a thank-you and next week's round. Cancelled: a gentle note.
 * The page switches by itself right at the start and end times.
 */
export default function EventPage() {
  const { sessionId } = useParams()
  const session = useSession(sessionId)
  const status = useSessionStatus(sessionId)
  if (session) return <EventView key={session.id} session={session} />
  if (status === 'failed' && sessionId) return <EventLoadFailed sessionId={sessionId} />
  return status === 'loading' ? <PageSkeleton label={t('กำลังเปิดอีเวนต์…', 'Opening the event…')} /> : <EventNotFound />
}

function EventView({ session }: { session: Session }) {
  const now = useEventsNow([session])
  const phase = eventPhase(session, now)
  const room = useRoom(session.roomId)
  const tone: MochiColor = room?.color ?? 'lavender'

  return (
    <div className="pb-4">
      <TopBar session={session} room={room} phase={phase} now={now} />
      <PhaseAnnouncer phase={phase} />
      <Hero session={session} room={room} now={now} />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={phase}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
          transition={spring.soft}
        >
          {phase === 'upcoming' && <Upcoming session={session} tone={tone} />}
          {phase === 'open' && <EventChat session={session} room={room} phase={phase} now={now} />}
          {phase === 'closed' && <Closed session={session} room={room} now={now} />}
          {phase === 'cancelled' && <Cancelled session={session} room={room} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

// ------------------------------------------------------------------ header

function goBack(navigate: ReturnType<typeof useNavigate>, fallback: string) {
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  if (idx > 0) navigate(-1)
  else navigate(fallback)
}

/** Back, the room it's in, and (while open) the time left, always in view. */
function TopBar({ session, room, phase, now }: { session: Session; room?: Room; phase: EventPhase; now: number }) {
  const navigate = useNavigate()
  return (
    <div className="safe-top sticky top-0 z-30 -mx-4 mb-4 flex min-h-[4.25rem] items-center gap-3 bg-cream px-4 pb-2.5 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-cream after:to-transparent lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-8 lg:after:hidden">
      <IconButton label={t('ย้อนกลับ', 'Back')} onClick={() => goBack(navigate, room ? `/app/rooms/${room.id}` : '/app/rooms?tab=events')}>
        <ChevronLeft size={22} />
      </IconButton>
      {/* a chat-header block: room badge, its name, and (while open) the time left under it; the
          whole block is the room link (stretched), so the name keeps the full width */}
      <div className="relative flex min-h-11 min-w-0 items-center gap-2 rounded-full py-0.5 pr-2 transition-[scale] duration-150 ease-squish has-[a:active]:scale-95 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus">
        {room && <RoomIcon room={room} size={34} />}
        <div className="min-w-0">
          {room && (
            <Link
              to={`/app/rooms/${room.id}`}
              className="block truncate font-display text-[15px] leading-snug font-semibold text-ink outline-none after:absolute after:inset-0 after:rounded-full after:content-['']"
              aria-label={t(`ไปที่ห้อง${room.name}`, `Go to ${room.name}`)}
            >
              {room.name}
            </Link>
          )}
          {phase === 'open' && (
            <p className="flex items-center gap-1.5 text-xs leading-snug font-semibold text-ink-soft">
              {/* still: the hero's phase badge carries the one pulse */}
              <OpenDot still />
              <span className="truncate tabular-nums">{formatCountdown(session, now)}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/** Says out loud when the event opens, ends or is called off while the page is open (not every minute). */
function PhaseAnnouncer({ phase }: { phase: EventPhase }) {
  const first = useRef(phase)
  const [said, setSaid] = useState('')
  useEffect(() => {
    if (phase === first.current) return
    first.current = phase
    setSaid(
      phase === 'open'
        ? t('อีเวนต์เปิดแล้ว คุยกันได้เลย', 'The event is open. Start chatting')
        : phase === 'closed'
          ? t('อีเวนต์จบแล้ว แชทอ่านได้อย่างเดียว', 'The event has ended. The chat is read-only now')
          : phase === 'cancelled'
            ? t('อีเวนต์นี้ยกเลิกแล้ว', 'This event was canceled')
            : '',
    )
  }, [phase])
  return (
    <p className="sr-only" aria-live="polite">
      {said}
    </p>
  )
}

function Hero({ session, room, now }: { session: Session; room?: Room; now: number }) {
  const features = useServerFeatures()
  const canManage = useCanManageEvents(session.roomId)
  const host = usePerson(session.hostId)
  const [managing, setManaging] = useState(false)
  const tone: MochiColor = room?.color ?? 'lavender'
  const p = MOCHI[tone]
  const can = manageOptions(session, now)
  const hostName = host?.name ?? session.hostName
  const manage = canManage && features.events && (can.cancel || can.stop) && (
    <button type="button" onClick={() => setManaging(true)} aria-haspopup="dialog" className={`${zoneAction} ml-auto`}>
      <Settings2 size={16} strokeWidth={2.4} aria-hidden />
      {t('จัดการ', 'Manage')}
    </button>
  )
  return (
    <section aria-labelledby="event-title" className="card relative isolate overflow-hidden p-4 sm:p-5">
      <span aria-hidden className="pointer-events-none absolute -top-24 -right-20 -z-10 size-64 rounded-full" style={{ background: `radial-gradient(closest-side, ${p.base}, transparent)` }} />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-20 -z-10 size-56 rounded-full"
        style={{ background: `radial-gradient(closest-side, ${MOCHI.butter.light}, transparent)` }}
      />
      {/* the same order as an event card: date square and title, where it is now, then the rest */}
      <div className="flex items-stretch gap-3.5">
        <DateBlock session={session} now={now} tone={tone} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <h1 id="event-title" className="font-display text-2xl leading-snug font-bold text-balance [overflow-wrap:anywhere] text-ink min-[400px]:text-[1.625rem] lg:text-3xl">
            {session.title}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} strokeWidth={2.4} aria-hidden className="shrink-0" />
              {durationLabel(session.durationMin)}
            </span>
            {session.repeatsWeekly && (
              <span className="inline-flex items-center gap-1.5">
                <Repeat size={15} strokeWidth={2.4} aria-hidden className="shrink-0" />
                {t('ทุกสัปดาห์', 'Every week')}
              </span>
            )}
          </p>
        </div>
      </div>
      {/* the phase only: the time left lives in one place, the big countdown before it opens and the sticky
          top bar while open (still in view once the hero scrolls away under the chat) */}
      <div className="mt-3.5">
        <PhaseBadge session={session} now={now} size="md" countdown={false} />
      </div>
      {session.description && <p className="mt-3 text-base leading-relaxed whitespace-pre-line [overflow-wrap:anywhere] text-ink-soft">{session.description}</p>}
      {(hostName || manage) && (
        <div className="tile mt-4 flex min-h-16 items-center gap-3 px-3 py-2.5">
          {hostName && (
            <>
              {host ? (
                <Avatar color={host.color} size={40} face="happy" />
              ) : (
                <span className="zone-icon" style={{ '--zone': p.base, '--zone-ink': p.ink, '--zone-shade': p.shade } as CSSProperties} aria-hidden>
                  <Users size={20} strokeWidth={2.4} />
                </span>
              )}
              <p className="min-w-0 flex-1">
                <span className="block text-xs leading-snug text-ink-soft">{t('ชวนคุยโดย', 'Hosted by')}</span>
                <span className="block truncate font-display text-[1.0625rem] leading-normal font-semibold text-ink">{hostName}</span>
              </p>
            </>
          )}
          {manage}
        </div>
      )}
      <ManageEventSheet session={managing ? session : null} onClose={() => setManaging(false)} />
    </section>
  )
}

// ------------------------------------------------------------------ before it opens

function Upcoming({ session, tone }: { session: Session; tone: MochiColor }) {
  const rsvp = useRsvp()
  const going = rsvp.isGoing(session.id)
  return (
    <>
      {/* see-through tray: the mascot's 3D is drawn behind the page, so nothing opaque may sit over it */}
      <Zone
        tone={tone}
        className="mt-4 bg-transparent"
        icon={<Hourglass size={20} strokeWidth={2.4} />}
        title={t('อีกนิดเดียวก็เปิดแล้ว', 'Opening soon')}
        note={
          <span className="inline-flex items-center gap-1">
            <DoorOpen size={14} strokeWidth={2.4} aria-hidden className="shrink-0" />
            {t('ห้องจะเปิดเองตอนถึงเวลา', 'The room opens by itself when it’s time')}
          </span>
        }
      >
        {/* from 640px the mascot and the countdown sit side by side, centred as one group (no empty right half) */}
        <div className="grid items-center gap-2 sm:grid-cols-[11rem_auto] sm:justify-center sm:gap-6">
          <View3D
            className="mx-auto h-32 w-36 sm:h-44 sm:w-44"
            label={t('น้องโมชิ รอเปิดอีเวนต์อย่างตื่นเต้น', 'Little Mochi, excited for the event to start')}
          >
            <MochiStage color={tone} expression={going ? 'happy' : 'wow'} zoom={0.92} deco />
          </View3D>
          <div className="min-w-0 text-center sm:text-left">
            <Countdown session={session} />
          </div>
        </div>
        <div className="mt-4 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-center sm:gap-4">
          <RsvpButton session={session} going={going} onToggle={() => rsvp.toggle(session)} size="lg" className="w-full sm:w-auto" />
          <p className="text-center text-sm text-ink-soft sm:text-left" aria-live="polite">
            {going
              ? t('ไว้เจอกันนะ! ถึงเวลาแล้วกลับมาที่หน้านี้ได้เลย', 'See you there! Come back to this page when it starts')
              : t('กดไปด้วยไว้ จะได้รู้ว่ามีใครรออยู่บ้าง', "Tap I'm going so others know you'll be there")}
          </p>
        </div>
        {rsvp.sheet}
      </Zone>
      <WhoIsGoing session={session} />
    </>
  )
}

/** Big friendly tiles: days / hours / minutes, and seconds in the last hour. */
function Countdown({ session }: { session: Session }) {
  const reduce = useReducedMotion()
  const start = Date.parse(session.startsAt)
  const [fast, setFast] = useState(() => start - Date.now() <= HOUR)
  const now = useNow(fast ? 1000 : 30_000, fast ? start : start - HOUR)
  const left = Math.max(0, start - now)
  if (!fast && left <= HOUR) setFast(true)

  let tiles: { value: number; unit: string }[]
  if (fast) {
    tiles = [
      { value: Math.floor(left / MIN), unit: t('นาที', 'min') },
      { value: Math.floor((left % MIN) / 1000), unit: t('วินาที', 'sec') },
    ]
  } else {
    // whole minutes rounded up, like the countdown line
    const mins = Math.ceil(left / MIN)
    const d = Math.floor(mins / 1440)
    const h = Math.floor((mins % 1440) / 60)
    tiles = [
      ...(d ? [{ value: d, unit: t('วัน', d === 1 ? 'day' : 'days') }] : []),
      { value: h, unit: t('ชม.', 'hr') },
      { value: mins % 60, unit: t('นาที', 'min') },
    ]
  }

  return (
    <div>
      <p className="font-display text-sm font-semibold text-ink-soft">{t('เปิดในอีก', 'Opens in')}</p>
      {/* the tiles are for the eyes; the line below them is what a screen reader reads */}
      <div aria-hidden className="mt-2 flex justify-center gap-2 sm:justify-start">
        {tiles.map((tile) => (
          <span
            key={tile.unit}
            className="tile flex w-[4.75rem] flex-col items-center px-2 py-2"
          >
            <span className="relative flex h-10 items-center overflow-hidden font-display text-4xl leading-none font-bold text-ink tabular-nums">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={tile.value}
                  initial={reduce ? false : { y: '-60%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { y: '60%', opacity: 0 }}
                  transition={spring.bouncy}
                  className="inline-block"
                >
                  {String(tile.value).padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="mt-0.5 text-xs font-semibold text-ink-soft">{tile.unit}</span>
          </span>
        ))}
      </div>
      <p className="sr-only">{formatCountdown(session, now)}</p>
    </div>
  )
}

/** Who said "ไปด้วย" (me first), a few at a time. */
function WhoIsGoing({ session }: { session: Session }) {
  const attendees = useEventAttendees(session.id)
  const myId = useMoshi((s) => s.me.id)
  const going = useMoshi((s) => s.going.includes(session.id))
  const count = session.going + (going ? 1 : 0)
  // people I can't see (blocked, or outside what this app knows) still count
  const unseen = Math.max(0, count - attendees.length)
  return (
    <Zone
      tone="mint"
      className="mt-4"
      icon={<Users size={20} strokeWidth={2.4} />}
      title={t('ใครจะไปบ้าง', "Who's going")}
      note={count > 0 ? t(`${count} คนจะไป`, `${count} going`) : undefined}
    >
      {attendees.length === 0 ? (
        <p className="tile flex min-h-14 items-center gap-3 px-3.5 py-2.5 text-sm text-ink-soft">
          <Avatar color="mint" size={40} face={unseen > 0 ? 'happy' : 'wink'} />
          <span className="min-w-0">
            {unseen > 0
              ? t(`มี ${unseen} คนจะไป`, `${unseen} going`)
              : t('ยังไม่มีใครกดไปด้วยเลย กด “ไปด้วย” ด้านบนเป็นคนแรกนะ', "Nobody's said they're going yet. Tap “I'm going” above to be the first")}
          </span>
        </p>
      ) : (
        <>
          <ShowMore
            items={attendees}
            initial={6}
            getKey={(u) => u.id}
            // the last row is never half empty: a lone last tile spans the row; from md (3 across, on a 6-column grid)
            // a last pair splits the row into two equal halves
            listClassName="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 md:grid-cols-6 min-[360px]:max-md:[&>li:last-child:nth-child(odd)]:col-span-2 md:[&>li]:col-span-2 md:[&>li:last-child:nth-child(3n+1)]:col-span-6 md:[&>li:last-child:nth-child(3n+2)]:col-span-3 md:[&>li:nth-last-child(2):nth-child(3n+1)]:col-span-3"
            itemClassName="min-w-0"
            moreLabel={(n) => t(`ดูคนที่จะไปเพิ่ม (อีก ${n})`, `Show more (${n} more)`)}
            render={(u) => <PersonChip user={u} me={u.id === myId} />}
          />
          {unseen > 0 && <p className="mt-3 text-center text-sm text-ink-soft">{t(`และอีก ${unseen} คน`, `and ${unseen} more`)}</p>}
        </>
      )}
    </Zone>
  )
}

function PersonChip({ user: u, me }: { user: User; me: boolean }) {
  const body = (
    <>
      <Avatar color={u.color} size={36} face={me ? 'happy' : undefined} online={me ? undefined : u.isOnline} />
      <span className="min-w-0 truncate font-display text-[15px] font-semibold text-ink">{me ? t('เรา', 'You') : displayName(u.name)}</span>
    </>
  )
  const box = 'tile flex h-full min-h-14 min-w-0 items-center gap-2.5 px-2.5 py-2'
  return me ? (
    <span className={`${box} ring-2 ring-butter-shade`}>{body}</span>
  ) : (
    <Link to={`/app/people/${u.id}`} className={`${box} transition-[scale,background-color] duration-150 ease-squish hover:bg-mint-light active:scale-[0.97]`}>
      {body}
    </Link>
  )
}

// ------------------------------------------------------------------ after it ends

function Closed({ session, room, now }: { session: Session; room?: Room; now: number }) {
  const features = useServerFeatures()
  const attendees = useEventAttendees(session.id)
  const going = useMoshi((s) => s.going.includes(session.id))
  const myId = useMoshi((s) => s.me.id)
  const count = session.going + (going ? 1 : 0)
  return (
    <>
      <Zone tone="mint" className="mt-4" icon={<PartyPopper size={20} strokeWidth={2.4} />} title={t('จบแล้ว ขอบคุณที่มาร่วม', 'That’s a wrap. Thanks for coming')}>
        <div className="tile flex items-center gap-3 p-3.5">
          <Avatar color="mint" size={56} face="happy" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg leading-snug font-semibold text-ink">
              {count > 0 ? t(`มาด้วยกัน ${count} คน`, `${count} ${count === 1 ? 'person' : 'people'} came`) : t('ขอบคุณที่แวะมานะ', 'Thanks for stopping by')}
            </p>
            {attendees.length > 0 && (
              <AvatarStack people={attendees.map((u) => ({ id: u.id, color: u.color, face: u.id === myId ? ('happy' as const) : undefined }))} size={28} max={6} className="mt-1" />
            )}
          </div>
        </div>
        <NextRound session={session} room={room} now={now} />
      </Zone>
      {/* no event chats on this database yet: nothing to read back, and NextRound already leads to the room */}
      {features.events && <EventChat session={session} room={room} phase="closed" now={now} />}
    </>
  )
}

/**
 * "รอบหน้า ศุกร์ 21:00 [ไปด้วย]" for a weekly event (past any week that was called off); otherwise
 * back to the room.
 */
function NextRound({ session, room, now }: { session: Session; room?: Room; now: number }) {
  const events = useEvents({ roomId: session.roomId })
  const { next, later, skipped } = nextRound(session, events, now)
  if (next)
    return (
      <div className="mt-3">
        <EventCard session={next} variant="compact" showRoom={false} eyebrow={t('รอบหน้า', 'Next round')} />
      </div>
    )
  if (later)
    return (
      <p className="tile mt-3 flex items-center gap-3 px-3.5 py-3 text-sm text-ink">
        <span className="zone-icon" aria-hidden>
          <Repeat size={20} strokeWidth={2.4} />
        </span>
        <span className="min-w-0">
          {skipped.length > 0 &&
            t(`รอบ ${eventWhenLabel(skipped[0].startsAt, now)} งดนะ · `, `No round on ${eventWhenLabel(skipped[0].startsAt, now)} · `)}
          {skipped.length > 0
            ? t(`รอบถัดไป ${eventWhenLabel(later.startsAt, now)} · กดไปด้วยได้เร็วๆ นี้`, `Next one ${eventWhenLabel(later.startsAt, now)} · RSVPs open soon`)
            : t(`รอบหน้า ${eventWhenLabel(later.startsAt, now)} · กดไปด้วยได้เร็วๆ นี้`, `Next round ${eventWhenLabel(later.startsAt, now)} · RSVPs open soon`)}
        </span>
      </p>
    )
  if (!room) return null
  return (
    <ButtonLink to={`/app/rooms/${room.id}`} size="lg" icon={<DoorOpen size={20} strokeWidth={2.4} aria-hidden />} className="mt-4 w-full sm:w-auto">
      {t('กลับไปคุยในห้อง', 'Back to the room chat')}
    </ButtonLink>
  )
}

function Cancelled({ session, room }: { session: Session; room?: Room }) {
  const events = useEvents({ roomId: session.roomId })
  const next = findNextInSeries(session, events)
  return (
    <>
      <Zone tone="cream" className="mt-4" icon={<CalendarX size={20} strokeWidth={2.4} />} title={t('อีเวนต์นี้ยกเลิกแล้ว', 'This event was canceled')}>
        <Note
          face="sleepy"
          color="cream"
          title={t('รอบนี้ไม่ได้จัดแล้วนะ', "This one isn't happening")}
          body={t('ไม่เป็นไรนะ ยังมีเพื่อนๆ คุยกันในห้องอยู่ แวะไปทักกันได้เลย', 'No worries, friends are still chatting in the room. Pop in and say hi')}
        >
          {room && (
            <ButtonLink to={`/app/rooms/${room.id}`} size="lg" icon={<DoorOpen size={20} strokeWidth={2.4} aria-hidden />} className="mt-4 w-full sm:w-auto">
              {t('กลับไปที่ห้อง', 'Back to the room')}
            </ButtonLink>
          )}
        </Note>
        {next && (
          <div className="mt-1">
            <EventCard session={next} variant="compact" showRoom={false} eyebrow={t('รอบหน้า', 'Next round')} />
          </div>
        )}
      </Zone>
    </>
  )
}

// ------------------------------------------------------------------ couldn't load / not found

/** Fetching the event didn't get through (offline): one way on, try again. A reconnect retries by itself. */
function EventLoadFailed({ sessionId }: { sessionId: string }) {
  const [trying, setTrying] = useState(false)
  // a new try is on its way: the page goes back to its skeleton by itself, so this only guards double taps
  useEffect(() => {
    if (!trying) return
    const id = window.setTimeout(() => setTrying(false), 1500)
    return () => window.clearTimeout(id)
  }, [trying])
  return (
    <div className="flex min-h-[70dvh] items-center py-6">
      <div className="card flex w-full flex-col items-center gap-3 px-6 py-8 text-center">
        <motion.span className="inline-flex" initial={{ rotate: -8, y: 10, opacity: 0 }} animate={{ rotate: 0, y: 0, opacity: 1 }} transition={spring.bouncy}>
          <Avatar color="peach" size={104} face="sleepy" />
        </motion.span>
        <h1 className="font-display text-xl font-semibold text-balance">{t('ยังเปิดอีเวนต์นี้ไม่ได้', "We couldn't open this event")}</h1>
        <p className="max-w-xs text-ink-soft" role="status">
          {t('เน็ตอาจหลุดไปแป๊บนึง ลองใหม่อีกทีนะ พอต่อเน็ตได้จะลองให้เองด้วย', 'The connection may have dropped for a moment. Try again, or it will retry once you’re back online')}
        </p>
        <Button
          size="lg"
          className="mt-2 w-full sm:w-auto"
          icon={<RotateCw size={18} strokeWidth={2.6} aria-hidden />}
          disabled={trying}
          onClick={() => {
            setTrying(true)
            retrySessionLoad(sessionId)
          }}
        >
          {t('ลองอีกครั้ง', 'Try again')}
        </Button>
      </div>
    </div>
  )
}

function EventNotFound() {
  return (
    <div className="flex min-h-[70dvh] items-center py-6">
      <div className="card flex w-full flex-col items-center gap-3 px-6 py-8 text-center">
        <motion.span className="inline-flex" initial={{ rotate: -8, y: 10, opacity: 0 }} animate={{ rotate: 0, y: 0, opacity: 1 }} transition={spring.bouncy}>
          <Avatar color="lavender" size={104} face="sleepy" />
        </motion.span>
        <h1 className="font-display text-xl font-semibold text-balance">{t('ไม่เจออีเวนต์นี้เลย', "We can't find this event")}</h1>
        <p className="max-w-xs text-ink-soft">
          {t('อีเวนต์นี้อาจถูกลบไปพร้อมห้อง หรือลิงก์พิมพ์ผิดไปนิดนึง ยังมีอีเวนต์อื่นรออยู่นะ', 'It may have gone with its room, or the link has a tiny typo. Other events are waiting')}
        </p>
        <ButtonLink to="/app/rooms?tab=events" size="lg" className="mt-2 w-full sm:w-auto" icon={<ChevronLeft size={18} strokeWidth={2.6} aria-hidden />}>
          {t('ไปดูอีเวนต์อื่น', 'See other events')}
        </ButtonLink>
      </div>
    </div>
  )
}
