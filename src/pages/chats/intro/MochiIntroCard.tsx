import { motion, useReducedMotion } from 'motion/react'
import { Avatar } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { User } from '@/lib/types'
import { useMochiReasons, whereLine } from '@/pages/people/intro'
import { MochiReasonList } from '@/pages/people/IntroReasons'

/**
 * Mochi's intro in an intro chat, from my side: who we both are (a mochi, a name, where each of us
 * is in life) and 2–3 reasons the waves line up. Each person's device writes its own, from what it
 * can see, so nobody can put words in Mochi's mouth.
 */
export function MochiIntroCard({ them, isNew }: { them: User; isNew: boolean }) {
  const reduce = useReducedMotion()
  const me = useMoshi((s) => s.me)
  const reasons = useMochiReasons(them.id)
  return (
    <motion.div
      initial={reduce || !isNew ? false : { opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring.bouncy}
      className="card w-full p-4"
    >
      <p className="font-display text-[1.0625rem] leading-snug font-semibold break-words text-ink">
        {t(`โมชิขอแนะนำ ${them.name} ให้รู้จักนะ`, `Meet ${them.name}!`)}
      </p>
      {/* the two of us side by side */}
      <ul className="mt-3 grid grid-cols-2 gap-2">
        <PersonTile user={them} title={them.name} />
        <PersonTile user={me} title={t('เธอ', 'You')} />
      </ul>
      <p className="mt-3.5 font-display text-sm font-semibold text-ink-soft">{t('ทำไมโมชิว่าคลื่นตรงกัน', 'Why Mochi thinks your waves line up')}</p>
      <MochiReasonList reasons={reasons} className="mt-1.5" />
    </motion.div>
  )
}

function PersonTile({ user, title }: { user: Pick<User, 'color' | 'lifeStages' | 'province'>; title: string }) {
  const p = MOCHI[user.color]
  return (
    <li className="flex min-w-0 flex-col items-center gap-1 rounded-[1.25rem] px-2.5 pt-3 pb-2.5 text-center shadow-[inset_0_2px_4px_rgb(201_120_90/0.08)]" style={{ background: p.light }}>
      <Avatar color={user.color} size={44} face="happy" />
      <span className="block max-w-full truncate font-display text-[15px] font-semibold text-ink">{title}</span>
      <span className="block text-xs leading-snug break-words text-ink-soft">{whereLine(user)}</span>
    </li>
  )
}
