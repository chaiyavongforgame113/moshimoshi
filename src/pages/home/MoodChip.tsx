import { motion, useReducedMotion, type Variants } from 'motion/react'
import { Check } from 'lucide-react'
import { MOCHI } from '@/lib/colors'
import { spring } from '@/lib/motion'
import type { Mood } from '@/lib/types'
import { MOOD_BY_KEY } from './moods'

/**
 * One mood: a puffy square bubble in the mood's colour with its word under it (one or two
 * centred lines), in a 5-column grid. Picking it wiggles; the picked one gets a check.
 * `on` left out = a plain reply (the chat), not a toggle.
 */
export function MoodChip({ mood, on, onPick, variants }: { mood: Mood; on?: boolean; onPick: () => void; variants?: Variants }) {
  const reduce = useReducedMotion()
  const m = MOOD_BY_KEY[mood]
  const p = MOCHI[m.color]
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      onClick={onPick}
      variants={variants}
      whileHover={reduce ? undefined : { y: -3 }}
      whileTap={{ scale: 0.9 }}
      transition={spring.bouncy}
      className="flex min-w-0 flex-col items-center gap-1.5 rounded-[1.25rem] pt-1 pb-0.5"
    >
      <motion.span
        animate={reduce ? undefined : on ? { rotate: [0, -10, 10, 0], scale: [1, 1.12, 1] } : { rotate: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative inline-flex aspect-square w-full max-w-[3.25rem] items-center justify-center rounded-[1.125rem] text-ink sm:max-w-14"
        style={{
          background: `radial-gradient(circle at 32% 24%, rgb(255 255 255 / 0.6), transparent 50%), ${on ? p.base : p.light}`,
          boxShadow: on
            ? `inset 0 -4px 0 ${p.shade}, inset 0 2px 0 rgb(255 255 255 / 0.7), 0 10px 18px -10px ${p.shade}`
            : `inset 0 -3px 0 ${p.base}, inset 0 2px 0 rgb(255 255 255 / 0.8)`,
        }}
      >
        <m.Icon size={24} strokeWidth={on ? 2.6 : 2.3} aria-hidden />
        {on && (
          <motion.span
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={spring.bouncy}
            aria-hidden
            className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-white text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70"
          >
            <Check size={12} strokeWidth={3.4} />
          </motion.span>
        )}
      </motion.span>
      <span className={`max-w-full text-center font-display text-xs leading-tight text-balance ${on ? 'font-bold text-ink' : 'font-semibold text-ink-soft'}`}>
        {m.label}
      </span>
    </motion.button>
  )
}
