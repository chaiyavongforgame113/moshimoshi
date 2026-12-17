import { motion, useReducedMotion } from 'motion/react'
import { Bell, CalendarClock, ChevronRight, Radio } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Avatar, ButtonLink, IconButton, Sheet } from '@/components/ui'
import { useDataReady, useEvents } from '@/data/hooks'
import { eventPhase, eventWhenLabel } from '@/lib/events'
import { t } from '@/lib/i18n'
import { useMoshi } from '@/lib/store'
import { liveOrSoon, useEventHref, useEventsNow } from '@/pages/events/lib'
import { toneVars } from './Block'

export function EventNotifications() {
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  const ready = useDataReady()
  const sessions = useEvents()
  const going = useMoshi((s) => s.going)
  const saved = useMemo(() => sessions.filter((session) => going.includes(session.id)), [sessions, going])
  const now = useEventsNow(saved)
  const events = liveOrSoon(saved, now)
  const href = useEventHref()
  const close = () => setOpen(false)
  const any = events.length > 0

  return (
    <>
      <IconButton className="relative" label={t('การแจ้งเตือนอีเวนต์', 'Event notifications')} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {/* a little ring when something's coming up */}
        <motion.span
          aria-hidden
          className="inline-flex origin-top"
          animate={any && !reduce ? { rotate: [0, -16, 13, -9, 5, 0] } : { rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.8, ease: 'easeInOut' }}
        >
          <Bell size={20} strokeWidth={2.3} />
        </motion.span>
        {any && <span aria-hidden className="absolute top-2 right-2 size-2.5 rounded-full bg-coral ring-2 ring-white" />}
      </IconButton>
      <Sheet open={open} onClose={close} title={t('อีเวนต์ของเรา', 'Your events')} width={400}>
        {any ? (
          <ul className="card divide-y divide-line/70 px-4">
            {events.map((session) => {
              const live = eventPhase(session, now) === 'open'
              return (
                <li key={session.id}>
                  <Link
                    to={href(session, now)}
                    onClick={close}
                    className="flex min-h-16 items-center gap-3 py-3 transition-[scale] duration-150 ease-squish active:scale-[0.98]"
                  >
                    <span className="zone-icon" style={toneVars(live ? 'mint' : 'lavender')} aria-hidden>
                      {live ? <Radio size={20} strokeWidth={2.4} /> : <CalendarClock size={20} strokeWidth={2.4} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink">{session.title}</span>
                      <span className="flex items-center gap-1.5 text-sm text-ink-soft">
                        {live && <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />}
                        <span className="truncate">
                          {live ? t('เปิดแล้ว เข้าไปได้เลย', 'Live now · Join event') : eventWhenLabel(session.startsAt, now)}
                        </span>
                      </span>
                    </span>
                    <ChevronRight size={20} strokeWidth={2.4} className="shrink-0 text-ink-soft" aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <Avatar color="lavender" size={88} face={ready ? 'sleepy' : 'smile'} />
            <p className="max-w-xs font-display text-lg leading-snug font-semibold text-ink">
              {ready ? t('ยังไม่มีอีเวนต์ที่เราจะไป', 'You have no upcoming events yet.') : t('กำลังโหลดอีเวนต์…', 'Loading events…')}
            </p>
          </div>
        )}
        <ButtonLink
          to="/app/rooms?tab=my-events"
          onClick={close}
          variant="secondary"
          size="lg"
          block
          icon={<CalendarClock size={20} aria-hidden />}
          className="mt-4"
        >
          {t('ดูอีเวนต์ของเรา', 'See my events')}
        </ButtonLink>
      </Sheet>
    </>
  )
}
