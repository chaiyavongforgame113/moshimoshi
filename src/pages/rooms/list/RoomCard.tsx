import { motion } from 'motion/react'
import { ChevronRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { TiltCard, TiltGlare } from '@/components/motion'
import { RoomIcon, TagChip } from '@/components/ui'
import { usePeople } from '@/data/hooks'
import { TAG_BY_ID } from '@/data/tags'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { Room, RoomWatch, Session, User } from '@/lib/types'
import { OpenDot } from '@/pages/events/EventCard'
import { useEventHref } from '@/pages/events/lib'
import { AvatarStack, HostBadge, JoinButton, PresenceLine } from '../bits'
import { kindredMembers, roomMembers, sharedRoomTags } from '../roomData'
import { WatchingBadge } from '../watch/WatchBits'

interface CardProps {
  room: Room
  me: User
  joined: boolean
  onToggle: () => void
  /** an event open in this room right now: a small live badge that goes straight in */
  openEvent?: Session
  /** a clip the room is watching together right now: "กำลังดูด้วยกัน" */
  watching?: RoomWatch
}

// Whole card is clickable through the stretched title link; buttons sit above it (z-10).
const stretched =
  "outline-none after:absolute after:inset-0 after:z-[5] after:rounded-[inherit] after:content-['']"

/** "N คนที่ชอบเรื่องเดียวกับเรา" as a small pill in the room's own tint. */
function KindredPill({ room, me }: { room: Room; me: User }) {
  const kindred = kindredMembers(room.id, me, usePeople())
  const shared = sharedRoomTags(room, me)
  const p = MOCHI[room.color]
  return (
    <span
      className="inline-flex h-7 min-w-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-ink"
      // a cream room's own tint is near white on the card: it takes the warm well colour instead
      style={{ background: room.color === 'cream' ? 'var(--color-cream-2)' : p.light }}
    >
      <Sparkles size={14} strokeWidth={2.4} className="shrink-0" style={{ color: p.ink }} aria-hidden />
      <span className="truncate">
        {kindred.length > 0 ? (
          <>
            <b className="font-display">{kindred.length}</b>
            {t(' คนที่ชอบเรื่องเดียวกับเรา', kindred.length === 1 ? ' person loves what you love' : ' people love what you love')}
          </>
        ) : shared.length > 0 ? (
          t(`มี ${TAG_BY_ID[shared[0]]?.label} ที่เราชอบด้วย`, `Also on your profile: ${TAG_BY_ID[shared[0]]?.label}`)
        ) : (
          t('ห้องใหม่ เพื่อนใหม่ ลองแวะไปทักดูนะ', 'New room, new friends. Pop in and say hi')
        )}
      </span>
    </span>
  )
}

/**
 * A room in the list, compact: who/what (icon, name, tagline; host and topics from md), then how
 * lively it is (presence · faces), then why it's for me with the join toggle in the thumb corner.
 */
export function RoomCard({ room, me, joined, onToggle, openEvent, watching }: CardProps) {
  const p = MOCHI[room.color]
  const members = roomMembers(room.id, usePeople())
  const shared = sharedRoomTags(room, me)
  const tags = [...shared, ...room.tags.filter((t) => !shared.includes(t))].slice(0, 3)
  const eventHref = useEventHref()
  return (
    <TiltCard className="h-full" glare={false}>
      {/* tabIndex -1: whileTap would make the card itself a tab stop that does nothing (the room's link is the stop) */}
      <motion.article
        tabIndex={-1}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={spring.bouncy}
        className="card group relative isolate flex h-full flex-col overflow-hidden p-3.5 transition-shadow hover:shadow-[var(--shadow-lift)] has-[h3_a:focus-visible]:outline-3 has-[h3_a:focus-visible]:outline-offset-2 has-[h3_a:focus-visible]:outline-focus md:p-4"
      >
        <TiltGlare />
        {/* the room's colour glows softly from the top corner (like a zone's), a little more on hover */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-14 -right-14 -z-10 size-40 rounded-full transition-[scale] duration-500 ease-out group-hover:scale-125"
          style={{ background: `radial-gradient(closest-side, color-mix(in srgb, ${p.base} 75%, transparent), transparent)` }}
        />

        {/* name and tagline get the full width: a long one wraps to a second line rather than losing its end */}
        <div className="flex items-center gap-3">
          <RoomIcon room={room} size={48} />
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 font-display text-[1.0625rem] font-semibold text-ink">
              <Link to={`/app/rooms/${room.id}`} className={stretched} data-cursor={t('แวะดูห้อง', 'Peek in')}>
                {room.name}
              </Link>
            </h3>
            <p className="line-clamp-2 text-sm text-ink-soft">{room.tagline}</p>
          </div>
        </div>

        {/* wider screens: the host and the topics (mine first, marked) on one line; chips that don't fit wrap out of sight,
            so cards side by side keep the same rows */}
        {(tags.length > 0 || room.hostIds.length > 0) && (
          <div className="mt-3 hidden max-h-7 flex-wrap gap-1.5 overflow-hidden md:flex">
            <HostBadge userId={room.hostIds[0]} withName={false} />
            {tags.map((id) => TAG_BY_ID[id] && <TagChip key={id} tag={TAG_BY_ID[id]} selected={shared.includes(id)} size="sm" />)}
          </div>
        )}

        {(openEvent || watching) && (
          // WatchingBadge brings its own top margin; the gap here spaces both badges evenly
          <div className="mt-3 space-y-2 [&>p]:mt-0">
            {openEvent && (
              // above the card's own link (z-10): this one goes straight into the event
              <Link
                to={eventHref(openEvent)}
                className="relative z-10 flex min-h-11 items-center gap-2.5 rounded-[1.25rem] bg-mint-light py-2 pr-3 pl-2 text-sm text-ink transition-[scale,background-color] duration-150 ease-squish hover:bg-[color-mix(in_srgb,var(--color-mint-light),var(--color-mint)_25%)] active:scale-[0.98]"
              >
                {/* the same shape as the watching badge under it */}
                <span aria-hidden className="inline-flex size-7 shrink-0 items-center justify-center rounded-[0.625rem] bg-white">
                  <OpenDot />
                </span>
                <span className="min-w-0 flex-1 truncate">
                  <b className="font-display">{t('อีเวนต์เปิดอยู่', 'Event open')}</b> · {openEvent.title}
                </span>
                <ChevronRight size={16} strokeWidth={2.4} aria-hidden className="shrink-0" />
              </Link>
            )}
            {watching && <WatchingBadge watch={watching} />}
          </div>
        )}

        {/* how lively: who's talking now · faces of members */}
        <div className="mt-auto flex min-h-7 items-center justify-between gap-3 pt-3">
          <PresenceLine room={room} className="min-w-0" />
          {members.length > 0 && <AvatarStack people={members} size={26} max={4} className="shrink-0" />}
        </div>

        {/* why it's for me · join (the white pill; "เข้าแล้ว" in mint once in) */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <KindredPill room={room} me={me} />
          {/* the smallest phones: a round + / check (its words stay for screen readers), so the reason keeps its end */}
          <JoinButton room={room} joined={joined} onToggle={onToggle} size="sm" compact="xs" quiet />
        </div>
      </motion.article>
    </TiltCard>
  )
}
