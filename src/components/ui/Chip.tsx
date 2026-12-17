import { motion } from 'motion/react'
import { Check, Gem } from 'lucide-react'
import type { ReactNode } from 'react'
import { CATEGORY_COLOR, MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MochiColor, Tag } from '@/lib/types'

interface ChipProps {
  children: ReactNode
  color?: MochiColor
  selected?: boolean
  onClick?: () => void
  icon?: ReactNode
  /** lg = 44px tall, for chips that are the main tap target (mood pickers etc.) */
  size?: 'sm' | 'md' | 'lg'
  /** let a long label wrap onto more lines (the pill grows) instead of cutting it off with … */
  wrap?: boolean
  className?: string
}

const SIZING = {
  sm: 'px-2.5 text-xs gap-1',
  md: 'px-3.5 text-sm gap-1.5',
  lg: 'px-4 text-[15px] gap-1.5',
}
// one line at a fixed height, or (wrap) at least that tall
const HEIGHT = {
  sm: { line: 'h-7 whitespace-nowrap', wrap: 'min-h-7 py-0.5' },
  md: { line: 'h-9 whitespace-nowrap', wrap: 'min-h-9 py-1' },
  lg: { line: 'h-11 whitespace-nowrap', wrap: 'min-h-11 py-1' },
}
// invisible hit area so smaller toggle chips still get a 44px touch target
const HIT = {
  sm: 'after:absolute after:inset-x-0 after:-inset-y-2',
  md: 'after:absolute after:inset-x-0 after:-inset-y-1',
  lg: '',
}

/** Pill chip. Static when no onClick; a toggle button (aria-pressed) when it has one. */
export function Chip({ children, color = 'cream', selected, onClick, icon, size = 'md', wrap, className = '' }: ChipProps) {
  const p = MOCHI[color]
  const sizing = `${SIZING[size]} ${HEIGHT[size][wrap ? 'wrap' : 'line']}`
  const label = wrap ? 'min-w-0 leading-snug text-balance' : 'min-w-0 truncate'
  // selected: a puffy pastel with a lit top; unselected toggle: a white pill with a little toy lip; static: a flat tint
  const style = selected
    ? { background: p.base, color: p.ink, borderColor: p.shade, boxShadow: `inset 0 -2px 0 ${p.shade}, inset 0 1.5px 0 rgb(255 255 255 / 0.6)` }
    : onClick
      ? { background: 'var(--color-card)', color: 'var(--color-ink)', borderColor: 'var(--color-line)', boxShadow: '0 2px 0 var(--color-line)' }
      : { background: p.light, color: 'var(--color-ink)', borderColor: 'transparent' }
  const cls = `inline-flex max-w-full shrink-0 items-center rounded-full border font-medium ${sizing} ${className}`
  if (!onClick) {
    return (
      <span className={cls} style={style}>
        {icon}
        <span className={label}>{children}</span>
      </span>
    )
  }
  return (
    <motion.button
      type="button"
      aria-pressed={!!selected}
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      // springs only take two keyframes, so the select pop is a short tween
      animate={{ scale: selected ? [1, 1.08, 1] : 1, transition: { duration: 0.38, ease: 'easeOut' } }}
      transition={spring.bouncy}
      className={`${cls} relative transition-colors ${HIT[size]}`}
      style={style}
    >
      {selected ? <Check size={14} strokeWidth={3} /> : icon}
      <span className={label}>{children}</span>
    </motion.button>
  )
}

/** Interest tag chip coloured by category; `rare` adds a little gem. */
export function TagChip({
  tag,
  selected,
  onClick,
  rare,
  size = 'md',
}: {
  tag: Tag
  selected?: boolean
  onClick?: () => void
  rare?: boolean
  size?: 'sm' | 'md' | 'lg'
}) {
  return (
    <Chip
      color={CATEGORY_COLOR[tag.category]}
      selected={selected}
      onClick={onClick}
      size={size}
      icon={rare ? <Gem size={12} strokeWidth={2.6} aria-label={t('หายาก', 'Rare')} /> : undefined}
    >
      {tag.label}
    </Chip>
  )
}
