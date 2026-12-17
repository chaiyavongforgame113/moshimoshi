import { motion } from 'motion/react'
import { ChevronRight, DoorOpen, Download, MessageCircle, MoonStar, Radio, type LucideIcon } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { Link, Navigate, NavLink, useLocation, useOutlet } from 'react-router'
import { RouteTransition } from '@/components/motion'
import { Avatar, RoomIcon } from '@/components/ui'
import { useChats, useDataMode, useDataReady, useEvents, useRooms } from '@/data/hooks'
import { eventPhase, formatCountdown } from '@/lib/events'
import { useInstallPrompt, useIsDesktop, useMediaQuery } from '@/lib/hooks'
import { displayName, L, loc, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { Room, Session } from '@/lib/types'
import { useEventHref, useEventsNow } from '@/pages/events/lib'
import { InstallSheet } from './InstallSheet'
import { TabTip, useTabTip } from './TabTip'

interface NavItem {
  to: string
  label: string
  /** compact label for the phone tab bar */
  short?: string
  Icon: LucideIcon
  end?: boolean
  /** other sections that live under this tab, so it stays lit there (an event under Rooms) */
  also?: string[]
}

const NAV: NavItem[] = [
  loc<NavItem>({ to: '/app', label: L('โมชิของเรา', 'My Moshi'), Icon: MoonStar, end: true }),
  loc<NavItem>({ to: '/app/rooms', label: L('ห้อง', 'Rooms'), Icon: DoorOpen, also: ['/app/events'] }),
  loc<NavItem>({ to: '/app/people', label: L('คนคลื่นเดียวกัน', 'Same wavelength'), short: L('คลื่นเดียวกัน', 'Wavelength'), Icon: Radio, also: ['/app/compare', '/app/tune'] }),
  loc<NavItem>({ to: '/app/chats', label: L('แชท', 'Chats'), Icon: MessageCircle }),
]

/** The tab you are under: its own pages (all of them, or only itself with `end`) and its `also` sections. */
function isTabOn({ to, end, also = [] }: NavItem, pathname: string): boolean {
  const path = pathname.replace(/(.)\/+$/, '$1')
  return [to, ...also].some((p) => path === p || (!end && path.startsWith(`${p}/`)))
}

/*
 * Enter-only page transition: the new page renders in the same commit as the
 * location change, so ScrollRestoration measures (and restores into) the new
 * page instead of the outgoing one. RouteTransition adds the circular wipe
 * from the tap point on top of the shared page fade.
 */
function AnimatedOutlet() {
  const location = useLocation()
  const outlet = useOutlet()
  return <RouteTransition routeKey={location.pathname}>{outlet}</RouteTransition>
}

/** Unread 1:1 messages across all chats (badge on the แชท tab). */
function useUnread() {
  const chats = useChats()
  return chats.reduce((n, c) => n + c.unread, 0)
}

/**
 * Live mode: the 20+ check happens in onboarding, so a signed-in profile that
 * never passed it (not onboarded, no birth year) is sent there first.
 */
function useNeedsAgeCheck() {
  const mode = useDataMode()
  const ready = useDataReady()
  const onboarded = useMoshi((s) => s.onboarded)
  const birthYear = useMoshi((s) => s.me.birthYear)
  return mode === 'live' && ready && !onboarded && !birthYear
}

export function AppShell() {
  const needsAgeCheck = useNeedsAgeCheck()
  const desktop = useIsDesktop()
  // the right rail only once the content column keeps its full width beside it
  const wide = useMediaQuery('(min-width: 1440px)')
  const location = useLocation()
  // full-screen pages (a 1:1 chat or a room, each with its own composer, on phones) hide the bottom bar
  const immersive = !desktop && /^\/app\/(chats|rooms)\/[^/]+$/.test(location.pathname)
  // first visit to a main tab: one line from Little Mochi above the page
  const [tip, dismissTip] = useTabTip()

  if (needsAgeCheck) return <Navigate to="/onboarding" replace />

  return (
    <div className="relative z-10 min-h-dvh">
      {desktop ? (
        <div className="mx-auto flex max-w-[1440px] gap-6 px-6">
          <Sidebar />
          {/* same variables as the phone <main>, so a `sticky bottom-[var(--dock-bottom)]` bar docks here too */}
          <main className="min-w-0 flex-1 pb-[var(--nav-space)]" style={{ '--nav-space': '4rem', '--dock-bottom': '1.25rem' } as CSSProperties}>
            <div className="mx-auto max-w-3xl">
              <TabTip tip={tip} onDismiss={dismissTip} />
              <AnimatedOutlet />
            </div>
          </main>
          {/* the rail's column stays reserved, so pages never shift sideways when an event goes live */}
          {wide && <RightRail />}
        </div>
      ) : (
        <>
          <main
            className="px-4 pb-[var(--nav-space)]"
            // room for the tab bar under the page, and where a page's chat composer docks above it.
            // The bar is 68px + max(12px, inset), so the gaps stay 24px and 12px on phones with a home bar too.
            style={
              {
                '--nav-space': immersive ? '0px' : 'calc(5.75rem + max(0.75rem, env(safe-area-inset-bottom)))',
                '--dock-bottom': immersive ? 'max(0.75rem, env(safe-area-inset-bottom))' : 'calc(5rem + max(0.75rem, env(safe-area-inset-bottom)))',
              } as CSSProperties
            }
          >
            <TabTip tip={tip} onDismiss={dismissTip} />
            <AnimatedOutlet />
          </main>
          {!immersive && <BottomNav />}
        </>
      )}
    </div>
  )
}

// ------------------------------------------------------------------ mobile
function BottomNav() {
  const unread = useUnread()
  const { pathname } = useLocation()
  return (
    // a cream fade behind the bar, so cards scrolling under it melt away instead of peeking through the gaps
    <nav
      aria-label={t('เมนูหลัก', 'Main menu')}
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-3 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:-z-10 before:h-[calc(100%+1rem)] before:bg-linear-to-t before:from-cream before:from-40% before:to-transparent max-[359px]:px-2"
    >
      <div className="relative mx-auto grid max-w-md grid-cols-4 items-center rounded-[1.75rem] bg-white px-1.5 py-1.5 shadow-[var(--shadow-clay),0_18px_40px_-18px_rgb(201_92_64/0.45)] ring-1 ring-white">
        {NAV.map((n) => (
          <TabLink key={n.to} item={n} on={isTabOn(n, pathname)} badge={n.to === '/app/chats' ? unread : undefined} />
        ))}
      </div>
    </nav>
  )
}

/** One tab: a butter pill slides behind the icon of the open tab, and the icon gives a little hop. */
function TabLink({ item, on, badge }: { item: NavItem; on: boolean; badge?: number }) {
  return (
    <Link
      to={item.to}
      aria-current={on ? 'page' : undefined}
      className="group relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold"
    >
      <span className="relative flex h-8 w-14 items-center justify-center">
        {on && (
          <motion.span
            layoutId="tab-bg"
            className="absolute inset-0 rounded-full bg-butter shadow-[inset_0_-2px_0_rgb(59_38_34/0.12),inset_0_1.5px_0_rgb(255_255_255/0.7)]"
            transition={spring.soft}
          />
        )}
        <motion.span
          key={on ? 'on' : 'off'}
          initial={on ? { y: 0, scale: 0.8, rotate: -12 } : false}
          animate={{ y: 0, scale: 1, rotate: 0 }}
          transition={spring.bouncy}
          className="relative inline-flex transition-[scale] duration-150 ease-squish group-active:scale-90"
        >
          <item.Icon size={22} strokeWidth={on ? 2.6 : 2.1} className="text-ink" />
          {!!badge && (
            <span className="absolute -top-1.5 -right-3 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 font-display text-[11px] leading-none text-ink ring-2 ring-white">
              {badge > 99 ? '99+' : badge}
              <span className="sr-only">{t(' ข้อความใหม่', badge === 1 ? ' new message' : ' new messages')}</span>
            </span>
          )}
        </motion.span>
      </span>
      {/* never cut: a long label may spill a few px into its neighbours' empty margins at 320px */}
      <span className={`relative font-display whitespace-nowrap ${on ? 'font-bold text-ink' : 'text-ink-soft'}`}>{item.short ?? item.label}</span>
    </Link>
  )
}

// ------------------------------------------------------------------ desktop
function Sidebar() {
  const me = useMoshi((s) => s.me)
  const unread = useUnread()
  const install = useInstallPrompt()
  const [installOpen, setInstallOpen] = useState(false)
  const { pathname } = useLocation()
  return (
    <aside className="sticky top-0 flex h-dvh w-64 shrink-0 flex-col py-6">
      <Link to="/" className="flex items-center gap-2.5 px-2" aria-label={t('moshimoshi หน้าแรก', 'moshimoshi home')}>
        <img src="/logo.svg" alt="" className="size-11 rounded-[1rem] shadow-[var(--shadow-clay)]" />
        <span className="font-display text-2xl font-bold tracking-tight">moshimoshi</span>
      </Link>
      <nav aria-label={t('เมนูหลัก', 'Main menu')} className="mt-8 flex flex-col gap-1">
        {NAV.map((n) => {
          const on = isTabOn(n, pathname)
          return (
            <Link key={n.to} to={n.to} aria-current={on ? 'page' : undefined} className="relative flex h-12 items-center gap-3 rounded-2xl px-4 font-display font-semibold">
              {on && <motion.span layoutId="side-bg" className="absolute inset-0 rounded-2xl bg-white shadow-[var(--shadow-clay)]" transition={spring.soft} />}
              <n.Icon size={22} strokeWidth={on ? 2.6 : 2} className="relative text-ink" />
              <span className={`relative ${on ? 'text-ink' : 'text-ink-soft'}`}>{n.label}</span>
              {n.to === '/app/chats' && !!unread && (
                <span className="relative ml-auto inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-coral px-2 text-xs text-ink">
                  {unread}
                  <span className="sr-only">{t(' ข้อความใหม่', unread === 1 ? ' new message' : ' new messages')}</span>
                </span>
              )}
            </Link>
          )
        })}
      </nav>
      <div className="mt-auto space-y-3">
        {!install.installed && (
          <button
            type="button"
            onClick={() => setInstallOpen(true)}
            className="card flex w-full items-center gap-3 p-3 text-left transition-[scale] duration-150 ease-squish active:scale-[0.98]"
          >
            <span className="flex size-10 items-center justify-center rounded-[1rem] bg-mint">
              <Download size={20} />
            </span>
            <span className="text-sm leading-snug">
              <b className="font-display">{t('ติดตั้งแอป', 'Install the app')}</b>
              <br />
              <span className="text-ink-soft">{t('เปิดไว บนหน้าจอโฮม', 'Opens fast from your home screen')}</span>
            </span>
          </button>
        )}
        <NavLink to="/app/me" className="flex items-center gap-3 rounded-3xl p-2 hover:bg-white/60">
          <Avatar color={me.color} size={44} face="happy" online />
          <span className="min-w-0">
            <span className="block truncate font-display font-semibold">{displayName(me.name)}</span>
            <span className="block truncate text-xs text-ink-soft">{t('ดูโปรไฟล์ของเรา', 'View my profile')}</span>
          </span>
        </NavLink>
      </div>
      <InstallSheet open={installOpen} onClose={() => setInstallOpen(false)} />
    </aside>
  )
}

/** live events the rail lists before "ดูทั้งหมด" */
const RAIL_EVENTS = 3

/** the busiest live event first */
const byBusiest = (a: Session, b: Session) => b.going - a.going

/**
 * Wide screens only: a compact "อีเวนต์ที่เปิดอยู่ตอนนี้" card while something is open, nothing
 * otherwise (home already lists events, so the card sits out there; an event's own page doesn't
 * list itself). The column itself always stays, so the page keeps the same place between the
 * sidebar and it. Each row goes straight into the event, with the time it has left.
 */
function RightRail() {
  const events = useEvents()
  const rooms = useRooms()
  // flips right when an event opens or closes
  const now = useEventsNow(events)
  const hrefOf = useEventHref()
  const { pathname } = useLocation()
  const home = pathname.replace(/\/$/, '') === '/app'
  const here = /^\/app\/events\/([^/]+)/.exec(pathname)?.[1]
  const live = useMemo(
    () =>
      events
        .filter((s) => s.id !== here && eventPhase(s, now) === 'open')
        .sort(byBusiest)
        .map((s) => ({ s, room: rooms.find((r) => r.id === s.roomId) }))
        .filter((x): x is { s: Session; room: Room } => !!x.room),
    [events, rooms, now, here],
  )

  if (home || !live.length) return <div aria-hidden className="w-80 shrink-0" />

  return (
    <aside aria-labelledby="rail-live" className="sticky top-0 flex h-dvh w-80 shrink-0 flex-col py-8">
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring.soft} className="card p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="rail-live" className="flex min-w-0 items-center gap-2 font-display text-[1.1875rem] leading-snug font-semibold">
            <span className="relative flex size-2.5 shrink-0" aria-hidden>
              <span className="absolute inline-flex size-full rounded-full bg-success opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-success" />
            </span>
            {t('อีเวนต์ที่เปิดอยู่ตอนนี้', 'Live events now')}
          </h2>
          {live.length > RAIL_EVENTS && (
            <Link
              to="/app/rooms?tab=events"
              className="inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-full px-2 text-sm font-semibold text-ink-soft underline-offset-4 hover:underline"
            >
              {t('ดูทั้งหมด', 'See all')}
              <ChevronRight size={16} aria-hidden />
            </Link>
          )}
        </div>
        <ul className="mt-3 space-y-2">
          {live.slice(0, RAIL_EVENTS).map(({ s, room }) => (
            <li key={s.id}>
              <Link to={hrefOf(s, now)} className="tile flex items-center gap-3 p-3 transition-colors hover:bg-cream-2">
                <RoomIcon room={room} size={40} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{s.title}</span>
                  <span className="block truncate text-xs text-ink-soft">
                    {room.name} · {formatCountdown(s, now)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </motion.section>
    </aside>
  )
}
