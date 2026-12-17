import { motion, useReducedMotion } from 'motion/react'
import { MapPin, Pencil, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui'
import { MochiStage, View3D } from '@/components/three'
import { MOCHI } from '@/lib/colors'
import { displayName, known, t } from '@/lib/i18n'
import { lifeStageIcon, lifeStageLabel, sharedLifeStages } from '@/lib/lifeStages'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { User } from '@/lib/types'
import { COLOR_NAME, statusLabel } from '../lib'
import { Rings } from './Rings'

/**
 * Profile avatar and intro, with inline life-stage editing for the owner. Someone else's profile
 * also gets a status pill under the mochi, and `actions` (the page's main buttons) under the
 * intro: beside the mochi from `md`.
 */
export function ProfileHero({
  user,
  owner,
  actions,
}: {
  user: User
  owner?: { editLife?: () => void; avatarControls: ReactNode }
  actions?: ReactNode
}) {
  const reduce = useReducedMotion()
  const p = MOCHI[user.color]
  return (
    <section
      aria-label={owner ? t('เกี่ยวกับเรา', 'About me') : t(`เกี่ยวกับ${user.name}`, `About ${user.name}`)}
      className="relative grid items-center gap-4 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-x-6"
    >
      {/* from md the mochi column spans the bubble's row and the actions' row (when there are actions) */}
      <div className={`relative ${actions ? 'md:row-span-2' : ''}`}>
        {/* its own box, so the rings centre on the mochi, not on the stage plus the pill under it */}
        <div className="relative">
          {user.isOnline && <Rings color={p.shade} size={180} speed={3.2} />}
          <View3D
            // short phones (320×640): a smaller stage keeps the main button above the tab bar (Thai, a two-line bio)
            className={`h-52 w-full sm:h-60 ${owner ? '[@media(max-height:700px)]:h-40' : '[@media(max-height:700px)]:h-36'}`}
            cursor={t('ลากเล่นได้', 'Drag to play')}
            label={owner
              ? t('โมชิของเรา แตะเพื่อบีบเล่นได้', 'My Mochi. Tap to give it a squish')
              : t(`น้องโมชิสี${COLOR_NAME[user.color]}ของ${user.name} แตะเพื่อบีบเล่นได้`, `${user.name}'s ${COLOR_NAME[user.color]} Mochi. Tap to give it a squish`)}
          >
            <MochiStage color={user.color} expression={owner || user.isOnline ? 'smile' : 'sleepy'} accessory={owner ? user.accessory : undefined} />
          </View3D>
        </div>
        {owner ? owner.avatarControls : (
          // a name tag over the stage's bottom edge (the cloud): where they are now
          <div className="relative z-10 -mt-5 flex justify-center">
            <motion.span
              initial={reduce ? false : { opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...spring.bouncy, delay: 0.1 }}
              className="inline-flex h-9 max-w-full items-center gap-2 rounded-full bg-white px-3.5 text-sm font-semibold text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)]"
            >
              <span aria-hidden className="relative flex size-2.5 shrink-0">
                {user.isOnline && <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-50" />}
                <span className={`relative size-2.5 rounded-full ${user.isOnline ? 'bg-success' : 'bg-ink-faint'}`} />
              </span>
              <span className="truncate">{statusLabel(user)}</span>
            </motion.span>
          </div>
        )}
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring.bouncy, delay: 0.15 }}
        className="card relative min-w-0 p-4 sm:p-5"
      >
        {/* bubble tail, beside the mochi from md; on phones the pill under the mochi sits where it would point, so none */}
        <span aria-hidden className="absolute top-10 -left-2 hidden size-5 rotate-45 rounded-[5px] bg-white md:block" />
        {owner && (
          <div className="relative mb-3">
            <h2 className="font-display text-xl font-semibold">{displayName(user.name)}</h2>
            <p className="flex items-center gap-1 text-sm text-ink-soft"><MapPin size={14} aria-hidden /> {known(user.province)}</p>
          </div>
        )}
        <p className="relative text-xs font-semibold text-ink-soft">{owner ? t('แนะนำตัว', 'About me') : t(`${user.name}แนะนำตัว`, `${user.name}'s intro`)}</p>
        <p className="relative mt-1 text-[1.0625rem] leading-relaxed break-words text-ink">
          {user.bio || (owner ? t('ยังไม่ได้เขียนแนะนำตัว', 'Add a short intro when you edit your profile.') : t(`${user.name}ยังไม่ได้เขียนแนะนำตัว ลองทักไปถามดูสิ`, `${user.name} hasn't written an intro yet. Say hi and ask!`))}
        </p>
        <LifeStages user={user} own={!!owner} onEdit={owner?.editLife} />
      </motion.div>

      {actions && <div className="min-w-0">{actions}</div>}
    </section>
  )
}

/** Life-stage chips, with shared stages highlighted on someone else's profile. */
function LifeStages({ user, own, onEdit }: { user: User; own: boolean; onEdit?: () => void }) {
  const mine = useMoshi((s) => s.me.lifeStages)
  const stages = user.lifeStages ?? []
  if (!stages.length && !onEdit) return null
  const shared = new Set(own ? [] : sharedLifeStages(stages, mine))
  const p = MOCHI[user.color]
  return (
    <div className="relative mt-3 border-t border-line/70 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="text-xs font-semibold text-ink-soft">{own ? t('ช่วงชีวิตตอนนี้', 'Life stage') : t('ช่วงชีวิตตอนนี้', 'Where they are in life')}</p>
        {onEdit && (
          // a white pill like the other "แก้" buttons on my profile, so it reads as a button, not a value
          <Button
            size="sm"
            variant="secondary"
            icon={stages.length ? <Pencil size={16} strokeWidth={2.4} aria-hidden /> : <Plus size={16} strokeWidth={2.4} aria-hidden />}
            onClick={onEdit}
            aria-label={t('แก้ช่วงชีวิต', 'Edit life stage')}
            className="min-h-11"
          >
            {stages.length ? t('แก้', 'Edit') : t('บอกช่วงชีวิต', 'Add life stage')}
          </Button>
        )}
      </div>
      {stages.length > 0 && <ul className="mt-2 flex flex-wrap gap-1.5">
        {stages.map((v) => {
          const same = shared.has(v)
          const Icon = lifeStageIcon(v)
          return (
            <li
              key={v}
              className="inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-sm text-ink [overflow-wrap:anywhere]"
              style={same ? { background: p.light, boxShadow: `inset 0 0 0 1.5px ${p.shade}` } : { background: 'var(--color-cream-2)' }}
            >
              <Icon size={16} strokeWidth={2.4} aria-hidden className="shrink-0" />
              <span className="min-w-0">{lifeStageLabel(v)}</span>
              {same && (
                <span className="shrink-0 rounded-full bg-white px-2 text-xs font-semibold whitespace-nowrap">{t('เหมือนเรา', 'Same as you')}</span>
              )}
            </li>
          )
        })}
      </ul>}
    </div>
  )
}
