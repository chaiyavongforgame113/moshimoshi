import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Sparkle, type LucideIcon } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { MochiStage, View3D } from '@/components/three'
import { MOCHI } from '@/lib/colors'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'

/** `.zone-icon` colours for a bubble that sits outside a Zone (MASTER §7.2). */
export function toneVars(tone: MochiColor): CSSProperties {
  const p = MOCHI[tone]
  return { '--zone': p.base, '--zone-shade': p.shade, '--zone-light': p.light, '--zone-ink': p.ink } as CSSProperties
}

/**
 * Toggle chip of the ชวนเล่น steps, the same look as the foundation Chip toggle (white pill with a
 * little lip; selected = puffy pastel + check), but it fills its grid cell and lets a long label
 * wrap to a second line instead of cutting it.
 */
export function PickChip({
  selected,
  onClick,
  color = 'butter',
  icon,
  children,
  label,
  className = '',
}: {
  selected: boolean
  onClick: () => void
  color?: MochiColor
  icon?: ReactNode
  children: ReactNode
  /** accessible name when the visible text isn't enough */
  label?: string
  className?: string
}) {
  const p = MOCHI[color]
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.92 }}
      // springs only take two keyframes, so the select pop is a short tween
      animate={{ scale: selected ? [1, 1.08, 1] : 1, transition: { duration: 0.38, ease: 'easeOut' } }}
      transition={spring.bouncy}
      className={`relative inline-flex min-h-11 max-w-full min-w-0 items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-center font-display text-[15px] leading-snug font-semibold text-ink transition-[background-color,box-shadow] duration-150 ${
        selected ? '' : 'bg-white shadow-[0_2px_0_var(--color-line)] ring-1 ring-line/70 hover:bg-cream'
      } ${className}`}
      style={selected ? { background: p.base, color: p.ink, boxShadow: `inset 0 -2.5px 0 ${p.shade}, inset 0 1.5px 0 rgb(255 255 255 / 0.6)` } : undefined}
    >
      {selected ? <Check size={16} strokeWidth={3} className="shrink-0" aria-hidden /> : icon}
      {children}
    </motion.button>
  )
}

/**
 * A radio-like option card (MASTER §7.6): white with a lip, selected = butter-light + butter-shade
 * ring + a check that pops in. `stack` puts the icon over the words (two equal cards side by side).
 */
export function OptionTile({
  selected,
  onClick,
  tone,
  Icon,
  label,
  sub,
  stack = false,
  className = '',
}: {
  selected: boolean
  onClick: () => void
  tone: MochiColor
  Icon: LucideIcon
  label: ReactNode
  sub?: ReactNode
  stack?: boolean
  className?: string
}) {
  const reduce = useReducedMotion()
  const check = (
    <AnimatePresence initial={false}>
      {selected && (
        <motion.span
          key="on"
          aria-hidden
          initial={reduce ? false : { scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0 }}
          transition={spring.bouncy}
          className={`absolute inline-flex size-6 items-center justify-center rounded-full bg-butter-shade text-ink ${stack ? 'top-2.5 right-2.5' : '-top-2 -right-1.5 ring-2 ring-white'}`}
        >
          <Check size={14} strokeWidth={3.2} />
        </motion.span>
      )}
    </AnimatePresence>
  )
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      animate={reduce ? undefined : { scale: selected ? [1, 1.04, 1] : 1, transition: { duration: 0.34, ease: 'easeOut' } }}
      transition={spring.bouncy}
      className={`relative flex h-full w-full min-w-0 rounded-xl transition-[background-color,box-shadow] duration-150 ${
        stack ? 'min-h-28 flex-col items-center justify-center gap-2 px-3 py-3.5 text-center' : 'min-h-14 items-center gap-2.5 py-2 pr-2.5 pl-2 text-left'
      } ${
        selected
          ? 'bg-butter-light shadow-[0_2px_0_var(--color-butter-shade)] ring-2 ring-butter-shade'
          : 'bg-white shadow-[0_2px_0_var(--color-line)] ring-1 ring-line/70 hover:bg-cream'
      } ${className}`}
    >
      <motion.span
        aria-hidden
        className="zone-icon"
        style={toneVars(tone)}
        animate={reduce || !selected ? { rotate: 0 } : { rotate: [0, -12, 10, 0] }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <Icon size={20} strokeWidth={2.4} />
      </motion.span>
      <span className={`min-w-0 ${stack ? '' : 'flex-1'}`}>
        <span className={`block font-display leading-snug font-semibold text-ink ${stack ? 'text-base' : 'text-[15px]'}`}>{label}</span>
        {sub && <span className={`block text-xs leading-snug text-ink-soft ${stack ? 'mt-0.5 text-balance' : ''}`}>{sub}</span>}
      </span>
      {check}
    </motion.button>
  )
}

/**
 * Little Mochi beside a speech bubble (the bubble's tail points at the mascot). The 3D box is never
 * covered: the bubble sits next to it, not on it (MASTER §11).
 */
export function MochiSays({
  color,
  expression,
  label,
  big = false,
  children,
}: {
  color: MochiColor
  expression: 'happy' | 'talk'
  label: string
  /** a 112px mascot (Tune) instead of 80px (the composer); 80px on a short screen too, so what's under it fits */
  big?: boolean
  children: ReactNode
}) {
  const reduce = useReducedMotion()
  return (
    <div className="flex items-center gap-3">
      <View3D className={`shrink-0 ${big ? 'size-28 sm:size-32 [@media(max-height:700px)]:size-20' : 'size-20 sm:size-24'}`} label={label}>
        <MochiStage color={color} expression={expression} zoom={big ? 0.95 : 0.85} />
      </View3D>
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.85, x: -8 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        transition={{ ...spring.bouncy, delay: 0.15 }}
        // phones: the bubble fills the row; wider screens: it hugs its words instead of a long empty pill
        className="relative min-w-0 flex-1 origin-left rounded-[1.5rem] bg-white px-4 py-3 shadow-[var(--shadow-clay)] sm:flex-initial"
      >
        <span aria-hidden className="absolute top-1/2 -left-1.5 size-4 -translate-y-1/2 rotate-45 rounded-[4px] bg-white" />
        <div className="relative">{children}</div>
      </motion.div>
    </div>
  )
}

const SPARKS = [
  { left: '6%', top: '18%', size: 22, color: MOCHI.butter.shade, delay: 0.2 },
  { left: '14%', top: '68%', size: 14, color: MOCHI.pink.shade, delay: 0.35 },
  { left: '86%', top: '22%', size: 18, color: MOCHI.mint.shade, delay: 0.28 },
  { left: '92%', top: '62%', size: 24, color: MOCHI.lavender.shade, delay: 0.45 },
]
const CONFETTI_COLORS = [MOCHI.butter.shade, MOCHI.pink.shade, MOCHI.mint.shade, MOCHI.lavender.shade, MOCHI.sky.shade, MOCHI.peach.shade]
// one burst of 16 pieces all around Mochi, a little longer upwards
const CONFETTI = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 2 ? 0.18 : 0)
  const d = 96 + (i % 3) * 26
  return { x: Math.cos(a) * d * 1.25, y: Math.sin(a) * d - 24, color: CONFETTI_COLORS[i % CONFETTI_COLORS.length], round: i % 3 === 0, spin: (i % 2 ? 1 : -1) * (160 + i * 12) }
})

/**
 * The celebration around a 3D mochi (posted, round done): sparkles at the sides (never over the
 * mascot) and, unless motion is reduced, one burst of confetti and a ring from `at`. Put it inside
 * the `relative` box that holds the View3D.
 */
export function Celebrate({ at = 'top-[55%] left-1/2' }: { at?: string }) {
  const reduce = useReducedMotion()
  return (
    <>
      {!reduce && (
        <span aria-hidden className={`pointer-events-none absolute ${at}`}>
          {/* a ring that pops out from Mochi (an outline only, so the mascot stays visible) */}
          <motion.span
            className="absolute -top-20 -left-20 size-40 rounded-full border-[3px] border-butter-shade"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.5], opacity: [0, 0.9, 0] }}
            transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
          />
          {CONFETTI.map((c, i) => (
            <motion.span
              key={i}
              className={`absolute -top-1.5 -left-1.5 ${c.round ? 'size-3 rounded-full' : 'h-2.5 w-3.5 rounded-[3px]'}`}
              style={{ background: c.color }}
              initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
              animate={{ x: c.x, y: [0, c.y, c.y + 40], scale: [0, 1.1, 0.8], opacity: [0, 1, 1, 0], rotate: c.spin }}
              transition={{ duration: 1.3, delay: 0.25 + (i % 4) * 0.03, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </span>
      )}
      {SPARKS.map((s, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="pointer-events-none absolute"
          style={{ left: s.left, top: s.top, color: s.color }}
          initial={{ scale: 0, rotate: -90, opacity: 0 }}
          animate={reduce ? { scale: 1, rotate: 0, opacity: 1 } : { scale: [0, 1.3, 1], rotate: 0, opacity: 1, y: [0, -6, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 0.9, delay: s.delay, ease: 'easeOut' }}
        >
          <Sparkle size={s.size} fill="currentColor" strokeWidth={1.5} />
        </motion.span>
      ))}
    </>
  )
}

/** phones: an odd last chip in a two-column grid takes the whole row (no half-empty row) */
export const oddSpan = 'max-md:[&>:last-child:nth-child(odd)]:col-span-2'

/** Shared field look (MASTER §7.8): a white well with a soft inner shadow, the focus colour ring. */
export const fieldClass =
  'block w-full min-h-12 rounded-[1.25rem] bg-white px-4 py-3 text-base text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] outline-none transition-shadow placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus'
