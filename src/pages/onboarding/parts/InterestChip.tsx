import { AnimatePresence, motion } from 'motion/react'
import { Check, Star } from 'lucide-react'
import { CATEGORY_COLOR, MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { Tag } from '@/lib/types'
import { keyPop } from './hooks'

interface InterestChipProps {
  tag: Tag
  selected: boolean
  /** starred as "รักมาก" on the next screen: a little star sits on the corner */
  loved: boolean
  onToggle: () => void
  className?: string
}

/**
 * Interest toggle, one cell of an even grid (the Chip recipe): a white pill with a little lip and
 * a dot in its group's colour; picked = puffy in that colour with a check. Tap again to drop it.
 */
export function InterestChip({ tag, selected, loved, onToggle, className = '' }: InterestChipProps) {
  const p = MOCHI[CATEGORY_COLOR[tag.category]]
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      aria-label={loved ? t(`${tag.label} (รักมาก)`, `${tag.label} (Love it)`) : tag.label}
      onClick={onToggle}
      whileTap={{ scale: 0.92 }}
      animate={{ scale: selected ? [1, 1.08, 1] : 1, transition: keyPop }}
      transition={spring.bouncy}
      className={`relative flex min-h-12 w-full min-w-0 items-center justify-center gap-1.5 rounded-[1.375rem] border px-3 py-1.5 text-center font-display text-[15px] leading-[1.3] font-medium select-none ${
        selected ? '' : 'border-line bg-white text-ink hover:bg-cream'
      } ${className}`}
      style={
        selected
          ? { background: p.base, color: p.ink, borderColor: p.shade, boxShadow: `inset 0 -2px 0 ${p.shade}, inset 0 1.5px 0 rgb(255 255 255 / 0.6)` }
          : { boxShadow: '0 2px 0 var(--color-line)' }
      }
    >
      {selected ? (
        <Check size={15} strokeWidth={3} className="shrink-0" aria-hidden />
      ) : (
        <span className="size-2 shrink-0 rounded-full" style={{ background: p.shade }} aria-hidden />
      )}
      <span className="min-w-0 text-balance wrap-break-word">{tag.label}</span>
      <AnimatePresence>
        {loved && (
          <motion.span
            key="star"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={spring.bouncy}
            className="absolute -top-2 -right-1.5 grid size-6 place-items-center rounded-full bg-butter-shade text-ink ring-2 ring-white"
            aria-hidden
          >
            <Star size={12} fill="currentColor" strokeWidth={0} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
