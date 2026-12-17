import { motion, useReducedMotion } from 'motion/react'
import { Clock3, Users } from 'lucide-react'
import { KineticText } from '@/components/motion'
import { Avatar, RoomIcon } from '@/components/ui'
import { MochiStage, View3D } from '@/components/three'
import { usePeople } from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { dateLocale, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { Room } from '@/lib/types'
import { AvatarStack, JoinButton, PresenceLine } from '../bits'

// The painted card has a round "porthole" cut out with a CSS mask; the room's
// 3D mochi lives in that hole (the WebGL canvas sits behind the DOM).
const PORTHOLE = 'radial-gradient(circle var(--r) at calc(100% - var(--c)) var(--c), transparent calc(var(--r) - 1px), #000 var(--r))'

/** `still`: a clip is on in the room, so no 3D scene beside the video (battery): a drawn mochi instead. */
export function RoomHero({ room, joined, onToggleJoin, still = false }: { room: Room; joined: boolean; onToggleJoin: () => void; still?: boolean }) {
  const reduce = useReducedMotion()
  const p = MOCHI[room.color]
  const people = usePeople()
  const hosts = room.hostIds.map((id) => people.find((u) => u.id === id)).filter((u) => !!u)
  const members = room.memberCount + (joined ? 1 : 0)
  return (
    <section
      aria-labelledby="room-title"
      className="relative isolate overflow-hidden rounded-[1.75rem] shadow-[var(--shadow-clay)] [--c:72px] [--r:57px] max-[359px]:[--c:62px] max-[359px]:[--r:48px] sm:[--c:94px] sm:[--r:74px]"
    >
      <div
        aria-hidden
        className="grain absolute inset-0 -z-10"
        style={{ background: `linear-gradient(150deg, ${p.light} 0%, ${p.base} 58%, ${p.shade} 125%)`, maskImage: PORTHOLE, WebkitMaskImage: PORTHOLE }}
      >
        {/* radio waves rippling out from the room icon */}
        <svg className="absolute -top-24 -left-24 size-[26rem] text-white" viewBox="0 0 200 200" fill="none">
          {[30, 52, 74, 96].map((r, i) => (
            <motion.circle
              key={r}
              cx="70"
              cy="70"
              r={r}
              stroke="currentColor"
              strokeWidth="1.6"
              initial={{ opacity: 0.35 - i * 0.07 }}
              animate={reduce ? undefined : { opacity: [0.1, 0.4 - i * 0.07, 0.1] }}
              transition={{ duration: 3.2, repeat: Infinity, delay: i * 0.45, ease: 'easeInOut' }}
            />
          ))}
        </svg>
      </div>

      {/* porthole with the room's mochi */}
      <div className="absolute top-[calc(var(--c)_-_var(--r))] right-[calc(var(--c)_-_var(--r))] size-[calc(var(--r)*2)]">
        {still ? (
          <span className="flex size-full items-center justify-center rounded-full" style={{ background: `radial-gradient(circle at 40% 35%, #fff, ${p.light} 70%)` }}>
            <Avatar color={room.color} size={84} face="happy" label={t(`น้องโมชิประจำห้อง${room.name}`, `${room.name}'s little Mochi`)} />
          </span>
        ) : (
          <View3D className="size-full rounded-full" label={t(`น้องโมชิประจำห้อง${room.name}โบกมือทักทาย`, `${room.name}'s little Mochi waving hello`)}>
            <MochiStage color={room.color} expression="happy" zoom={1.2} />
          </View3D>
        )}
        <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-full border-[3px] border-white shadow-[inset_0_6px_14px_rgb(59_38_34/0.12)]" />
        {/* a sticker on the frame, centred under the mochi (beside it, it ran into a long room name) */}
        <motion.span
          aria-hidden
          initial={{ opacity: 0, scale: 0.6, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ ...spring.bouncy, delay: 0.6 }}
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 font-display text-sm font-semibold whitespace-nowrap text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)]"
        >
          {t('โมชิโมชิ~', 'Moshi moshi~')}
        </motion.span>
      </div>

      <div className="relative p-5 sm:p-7">
        {/* keeps the porthole and its sticker clear: the name and tagline wrap around it, then take the full width below */}
        <span aria-hidden className="float-right h-[calc(var(--c)+var(--r)+0.25rem)] w-[calc(var(--c)+var(--r)-0.5rem)]" />
        <div>
          <motion.span
            className="inline-flex"
            animate={reduce ? undefined : { y: [0, -5, 0], rotate: [0, -3, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <RoomIcon room={room} size={72} />
          </motion.span>
          <h2 id="room-title" className="mt-3 font-display text-[1.75rem] leading-tight font-bold max-[359px]:text-2xl sm:text-4xl" style={{ color: p.ink }}>
            <KineticText text={room.name} delay={0.2} />
          </h2>
          <p className="mt-1 font-semibold" style={{ color: p.ink }}>
            {room.tagline}
          </p>
        </div>
        <p className="mt-3 max-w-xl text-[15px]" style={{ color: p.ink }}>
          {room.vibe}
        </p>

        {/* the room at a glance: two even cells (flat white on the pastel), under the next event across the top when
            nobody is on (who's on now is in the top bar already) */}
        <ul className="clear-both mt-4 grid grid-cols-2 gap-2">
          {room.onlineCount === 0 && (
            <li className="col-span-2 flex min-h-11 items-center rounded-[1.25rem] bg-white px-3.5 py-2">
              <PresenceLine room={room} />
            </li>
          )}
          <li className="flex flex-col justify-center rounded-[1.25rem] bg-white px-3.5 py-2 max-[359px]:px-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <Users size={14} strokeWidth={2.4} aria-hidden />
              {t('สมาชิก', 'Members')}
            </span>
            <span className="font-display text-[1.0625rem] leading-snug max-[359px]:text-base font-semibold text-ink tabular-nums">
              {t(`${members.toLocaleString('th-TH')} คน`, members.toLocaleString(dateLocale()))}
            </span>
          </li>
          <li className="flex flex-col justify-center rounded-[1.25rem] bg-white px-3.5 py-2 max-[359px]:px-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <Clock3 size={14} strokeWidth={2.4} aria-hidden />
              {t('คึกคักช่วง', 'Busiest')}
            </span>
            <span className="font-display text-[1.0625rem] leading-snug max-[359px]:text-base font-semibold [overflow-wrap:anywhere] text-ink tabular-nums">{room.primeTime}</span>
          </li>
        </ul>

        {/* phones: the hosts, then the one main button across the card; side by side from 640px */}
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {hosts.length > 0 ? (
            <div className="flex min-w-0 items-center gap-3">
              <AvatarStack
                people={hosts.map((h) => ({ id: h.id, color: h.color, face: 'happy' as const }))}
                size={44}
                ring
                label={t(`พี่โมชิ ${hosts.map((h) => h.name).join(' และ ')}`, `${hosts.length === 1 ? 'Mochi host' : 'Mochi hosts'} ${hosts.map((h) => h.name).join(' and ')}`)}
              />
              <div className="min-w-0 leading-snug" style={{ color: p.ink }}>
                <p className="font-display font-semibold">
                  {t('พี่โมชิ', hosts.length === 1 ? 'Mochi host' : 'Mochi hosts')} {hosts.map((h) => h.name).join(' · ')}
                </p>
                <p className="text-sm">{t('คอยดูแลให้ห้องนี้อบอุ่นเสมอ', 'Keeping this room warm and cozy')}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm font-semibold" style={{ color: p.ink }}>
              {t('ห้องนี้อบอุ่นได้เพราะทุกคนช่วยกันดูแลนะ', 'This room stays warm because everyone looks out for each other')}
            </p>
          )}
          <JoinButton room={room} joined={joined} onToggle={onToggleJoin} size="lg" className="w-full sm:w-auto" />
        </div>
      </div>
    </section>
  )
}
