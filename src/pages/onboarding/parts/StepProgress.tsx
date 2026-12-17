import { motion, useReducedMotion } from 'motion/react'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'

/**
 * One pressed track (a well) with a warm fill that slides along as the questions go by, and a
 * thin notch between questions so it still reads "3 of 11". The fill moves with a transform only.
 * `step` is 0-based; `done` fills it all.
 */
export function StepProgress({ step, total, label, done = false }: { step: number; total: number; label: string; done?: boolean }) {
  const reduce = useReducedMotion()
  const now = done ? total : step + 1
  return (
    <div
      role="progressbar"
      aria-label={t('ความคืบหน้า', 'Progress')}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={now}
      aria-valuetext={done ? t('ครบทุกข้อแล้ว', 'All questions done') : t(`ข้อที่ ${now} จาก ${total}: ${label}`, `Question ${now} of ${total}: ${label}`)}
      className="relative h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]"
    >
      <motion.span
        className="absolute inset-0 rounded-full bg-linear-to-r from-peach to-coral shadow-[inset_0_2px_0_rgb(255_255_255/0.55)]"
        initial={false}
        animate={{ x: `${(now / total) * 100 - 100}%` }}
        transition={reduce ? { duration: 0 } : spring.soft}
      />
      {Array.from({ length: total - 1 }, (_, i) => (
        <span key={i} className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-cream" style={{ left: `${((i + 1) / total) * 100}%` }} aria-hidden />
      ))}
    </div>
  )
}
