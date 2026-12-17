import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeftRight, Clock3, Hand, Hash, MapPin, Users, Wifi } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar, Chip } from '@/components/ui'
import { useRoom } from '@/data/hooks'
import { tagOf } from '@/data/tags'
import { CATEGORY_COLOR } from '@/lib/colors'
import { displayName, known, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { User } from '@/lib/types'
import { roomLabel } from '@/pages/home/greeting'
import { toneVars } from './bits'
import type { IntentDraft } from './draft'
import { ROLE_BY_KEY, TEMPLATE_BY_KEY, whenText } from './templates'

/** One fact that pops when its answer changes (keyed by the answer, so a new one mounts fresh). */
function Fact({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div key={id} initial={reduce ? false : { opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={spring.bouncy} className={`min-w-0 ${className}`}>
      {children}
    </motion.div>
  )
}

/**
 * The board card as others will see it (the ชวนเล่น preview): the same shape as the people tab's
 * InviteCard: me, a speech bubble tinted by the topic, the facts as equal chips, then the
 * lookalike "ฉันด้วย".
 */
export function IntentCard({ intent, me, className = '' }: { intent: IntentDraft; me: User; className?: string }) {
  const tpl = TEMPLATE_BY_KEY[intent.template]
  const role = ROLE_BY_KEY[intent.role]
  const tag = tagOf(intent.tagId)
  const room = useRoom(intent.roomId)
  const tone = tag ? CATEGORY_COLOR[tag.category] : tpl.color
  const bubble = toneVars(tone)

  return (
    // white and flat, not `.card`: inside the wizard zone a card turns into a tinted tile, and this
    // must look like the white board card others will see
    <article className={`flex flex-col rounded-xl bg-white p-4 ring-1 ring-line/70 ${className}`}>
      <header className="mb-3 flex items-center gap-3">
        <Avatar color={me.color} size={44} face="happy" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink">{displayName(me.name)}</p>
          <p className="truncate text-xs text-ink-soft">
            {room ? `${roomLabel(room.name)} · ` : ''}
            {t('เมื่อกี้', 'Just now')}
          </p>
        </div>
      </header>

      {/* what I said, as a speech bubble from me, tinted by the topic */}
      <div className="relative rounded-xl bg-[var(--zone-light)] p-3.5 transition-[background-color] duration-300" style={bubble}>
        <span aria-hidden className="absolute -top-1.5 left-4 size-4 rotate-45 rounded-[4px] bg-[var(--zone-light)] transition-[background-color] duration-300" />
        {/* wraps instead of cutting: on a narrow phone the # tag moves to its own line */}
        <div className="relative flex min-w-0 flex-wrap items-center gap-2">
          <span className="zone-icon size-8 rounded-[0.75rem]" aria-hidden>
            <tpl.Icon size={16} strokeWidth={2.4} />
          </span>
          <span className="grow font-display text-sm font-semibold text-ink">{tpl.label}</span>
          {/* white, so it still reads on a bubble tinted with its own category colour */}
          <span className="inline-flex h-7 max-w-full shrink-0 items-center gap-0.5 rounded-full bg-white px-2.5 text-xs font-semibold text-ink shadow-[0_1px_0_var(--color-line)]">
            {tag && <Hash size={13} strokeWidth={2.6} aria-hidden className="shrink-0" />}
            <span className="truncate">{tag ? tag.label : t('ยังไม่ได้เลือกกิจกรรม', 'No activity yet')}</span>
          </span>
        </div>
        <p className={`relative mt-2 font-display text-[1.0625rem] leading-normal break-words ${intent.text ? 'text-ink' : 'text-ink-soft'}`}>
          {intent.text || t('ข้อความของเราจะขึ้นตรงนี้…', 'Your words will show up here…')}
        </p>
      </div>

      {/* equal chips from 360px (stacked below): when (the longest, a date never cut) takes a full row,
          where and role share the next, spots left (hosting) a full row under them */}
      <div className="mt-2.5 grid gap-2 min-[360px]:grid-cols-2">
        <Fact id={`when-${intent.when}-${intent.whenLabel ?? ''}`} className="min-[360px]:col-span-2">
          <Chip color="lavender" icon={<Clock3 size={15} strokeWidth={2.4} aria-hidden />} className="w-full justify-center">
            {whenText(intent.when, intent.whenLabel)}
          </Chip>
        </Fact>
        <Fact id={`mode-${intent.mode}-${intent.province ?? ''}`}>
          {intent.mode === 'online' ? (
            <Chip color="mint" icon={<Wifi size={15} strokeWidth={2.4} aria-hidden />} className="w-full justify-center">
              {t('ออนไลน์', 'Online')}
            </Chip>
          ) : (
            <Chip color="peach" icon={<MapPin size={15} strokeWidth={2.4} aria-hidden />} className="w-full justify-center">
              {known(intent.province) ?? t('เจอตัว', 'In person')}
            </Chip>
          )}
        </Fact>
        <Fact id={`role-${role.key}`}>
          <Chip color={role.color} icon={<role.Icon size={15} strokeWidth={2.4} aria-hidden />} className="w-full justify-center">
            {role.label}
          </Chip>
        </Fact>
        {intent.role === 'host' && intent.slots ? (
          <Fact id={`slots-${intent.slots}`} className="min-[360px]:col-span-2">
            <Chip color="butter" icon={<Users size={15} strokeWidth={2.4} aria-hidden />} className="w-full justify-center">
              {t(`ขาดอีก ${intent.slots} คน`, `${intent.slots} more ${intent.slots === 1 ? 'spot' : 'spots'} open`)}
            </Chip>
          </Fact>
        ) : null}
      </div>

      {(intent.give || intent.want) && (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-cream-2 p-3 text-sm">
          {intent.give && (
            <span>
              <span className="text-ink-soft">{t('ให้ได้ ', 'Can offer ')}</span>
              <b className="font-semibold text-ink">{known(intent.give)}</b>
            </span>
          )}
          {intent.give && intent.want && <ArrowLeftRight size={15} className="text-ink-soft" aria-label={t('แลกกับ', 'in exchange for')} />}
          {intent.want && (
            <span>
              <span className="text-ink-soft">{t('อยากได้ ', 'Wants ')}</span>
              <b className="font-semibold text-ink">{known(intent.want)}</b>
            </span>
          )}
        </p>
      )}

      <footer className="mt-3.5 flex items-center justify-between gap-3 border-t border-line/70 pt-3.5">
        <span className="min-w-0 text-xs text-ink-soft">
          {t('ยังไม่มีใครกด', 'No one yet.')} <span className="inline-block">{t('เป็นคนแรกเลย', 'Be the first!')}</span>
        </span>
        {/* lookalike of the real button others will tap */}
        <span aria-hidden className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-coral px-4 font-display text-sm font-semibold whitespace-nowrap text-ink shadow-[var(--shadow-puffy)]">
          <Hand size={16} /> {t('ฉันด้วย', 'Me too!')}
        </span>
      </footer>
    </article>
  )
}
