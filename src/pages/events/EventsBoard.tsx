// The rooms page's "อีเวนต์" tab: open now, coming up, and (folded away) what ended today.
import { AnimatePresence, motion } from 'motion/react'
import { CalendarCheck2, CalendarClock, CalendarHeart, ChevronDown, Radio } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { ShowMore, Zone, zoneAction } from '@/components/ui'
import { t } from '@/lib/i18n'
import { fadeUp, spring } from '@/lib/motion'
import type { MochiColor, Room, Session } from '@/lib/types'
import { roomMatches } from '@/pages/rooms/roomData'
import { EventCard } from './EventCard'
import type { EventGroups } from './lib'

/** events a section shows before "ดูเพิ่ม" */
const FIRST = 4

/** The events a search keeps: by the event's title, or its room by name, tagline or tag. */
export function eventsMatching(events: readonly Session[], rooms: readonly Room[], query: string): readonly Session[] {
  const q = query.trim().toLowerCase()
  if (!q) return events
  const byId = new Map(rooms.map((r) => [r.id, r]))
  return events.filter((s) => {
    const room = byId.get(s.roomId)
    return s.title.toLowerCase().includes(q) || (!!room && roomMatches(room, q))
  })
}

/**
 * Event results split by phase. `empty` shows when nothing is open or coming up. `action` (the
 * all / mine toggle) sits in the first title row, so it is always there, empty state included.
 */
export function EventsBoard({ groups, query, mine, empty, action }: { groups: EventGroups; query: string; mine: boolean; empty: ReactNode; action?: ReactNode }) {
  const [showEnded, setShowEnded] = useState(false)
  const endedId = useId()

  const { open, upcoming, endedToday } = groups
  const nothing = !open.length && !upcoming.length
  // a new scope fades its cards in (and starts short again); the title rows and the toggle stay put
  const scope = mine ? 'mine' : 'all'

  return (
    // under 360px the icon bubbles give their room to the titles (the first title row holds the toggle)
    <div className="space-y-4 max-[359px]:[&>.zone>.zone-head_.zone-icon]:hidden">
      {nothing &&
        (action ? (
          <Zone bare tone="lavender" icon={<CalendarHeart size={20} strokeWidth={2.4} />} title={t('อีเวนต์', 'Events')} action={action}>
            {empty}
          </Zone>
        ) : (
          empty
        ))}
      {open.length > 0 && (
        <Section
          tone="mint"
          icon={<Radio size={20} strokeWidth={2.4} />}
          title={t('เปิดอยู่ตอนนี้', 'Open now')}
          note={t(`${open.length} อีเวนต์ · เข้าได้เลย`, `${open.length} ${open.length === 1 ? 'event' : 'events'} · join now`)}
          action={action}
          list={open}
          listKey={`open:${scope}:${query}`}
          scope={scope}
        />
      )}
      {upcoming.length > 0 && (
        <Section
          tone="lavender"
          icon={<CalendarClock size={20} strokeWidth={2.4} />}
          title={t('กำลังจะเปิด', 'Coming up')}
          note={mine ? undefined : t('กดไปด้วยไว้ ถึงเวลาแล้วห้องจะเปิดเอง', "Say you're going. The room opens by itself on time")}
          action={open.length ? undefined : action}
          list={upcoming}
          listKey={`soon:${scope}:${query}`}
          scope={scope}
        />
      )}
      {endedToday.length > 0 && (
        // folded away: the title row stays, its pill opens the list
        <Zone
          bare
          tone="sky"
          icon={<CalendarCheck2 size={20} strokeWidth={2.4} />}
          title={t('จบแล้ววันนี้', 'Ended today')}
          note={t('แชทอ่านย้อนหลังได้ 24 ชั่วโมงหลังจบ', 'Chats stay readable for 24 hours after the end')}
          bodyClassName={showEnded ? '' : 'pt-0'}
          action={
            <button type="button" aria-expanded={showEnded} aria-controls={endedId} onClick={() => setShowEnded((v) => !v)} className={zoneAction}>
              <span>{showEnded ? t('ซ่อน', 'Hide') : t(`ดู (${endedToday.length})`, `Show (${endedToday.length})`)}</span>
              <span className="sr-only">{t('อีเวนต์ที่จบแล้ววันนี้', 'events that ended today')}</span>
              <motion.span animate={{ rotate: showEnded ? 180 : 0 }} transition={spring.soft} className="inline-flex" aria-hidden>
                <ChevronDown size={18} strokeWidth={2.4} />
              </motion.span>
            </button>
          }
        >
          <div id={endedId}>
            <AnimatePresence initial={false}>
              {showEnded && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }} transition={spring.soft}>
                  <List list={endedToday} listKey={`ended:${scope}:${query}`} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Zone>
      )}
    </div>
  )
}

/** A phase's title row on the page, its event cards under it (cards, so no zone card around them). */
function Section({
  tone,
  icon,
  title,
  note,
  action,
  list,
  listKey,
  scope,
}: {
  tone: MochiColor
  icon: ReactNode
  title: string
  note?: string
  action?: ReactNode
  list: Session[]
  listKey: string
  scope: string
}) {
  return (
    <Zone bare tone={tone} icon={icon} title={title} note={note} action={action}>
      <List list={list} listKey={listKey} scope={scope} />
    </Zone>
  )
}

/** `scope`: fade the cards in when it changes (the folded ended list has its own reveal) */
function List({ list, listKey, scope }: { list: Session[]; listKey: string; scope?: string }) {
  const cards = (
    // a new search or scope starts short again
    <ShowMore
      key={listKey}
      items={list}
      initial={FIRST}
      getKey={(s) => s.id}
      listClassName="grid gap-3 md:grid-cols-2 md:gap-4 md:[&>li:last-child:nth-child(odd)]:col-span-2"
      itemClassName="min-w-0"
      moreLabel={(n) => t(`ดูอีเวนต์เพิ่ม (อีก ${n})`, `Show more events (${n} more)`)}
      render={(s, i) => <EventCard session={s} index={i} />}
    />
  )
  return scope ? (
    <motion.div key={scope} variants={fadeUp} initial="hidden" animate="show">
      {cards}
    </motion.div>
  ) : (
    cards
  )
}
