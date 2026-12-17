import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { MOCHI } from '@/lib/colors'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { keyPop } from './hooks'

interface PillProps {
  children: ReactNode
  onClick: () => void
  /** omit for plain action pills; true/false makes it a toggle (aria-pressed) */
  selected?: boolean
  color?: MochiColor
  icon?: ReactNode
  ariaLabel?: string
  className?: string
}

/**
 * 44px pill used for toggles and helper actions across the onboarding steps (the Chip recipe):
 * a white pill with a little toy lip, selected = puffy pastel.
 */
export function Pill({ children, onClick, selected, color = 'peach', icon, ariaLabel, className = '' }: PillProps) {
  const p = MOCHI[color]
  const on = !!selected
  return (
    <motion.button
      type="button"
      aria-pressed={selected === undefined ? undefined : on}
      aria-label={ariaLabel}
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      animate={{ scale: on ? [1, 1.07, 1] : 1, transition: keyPop }}
      transition={spring.bouncy}
      className={`inline-flex min-h-11 max-w-full shrink-0 items-center gap-1.5 rounded-full border px-4 font-display text-sm font-semibold whitespace-nowrap text-ink transition-colors ${
        on ? '' : 'border-line bg-white hover:bg-cream'
      } ${className}`}
      style={
        on
          ? { background: p.base, color: p.ink, borderColor: p.shade, boxShadow: `inset 0 -2px 0 ${p.shade}, inset 0 1.5px 0 rgb(255 255 255 / 0.6)` }
          : { boxShadow: '0 2px 0 var(--color-line)' }
      }
    >
      {icon}
      {children}
    </motion.button>
  )
}
