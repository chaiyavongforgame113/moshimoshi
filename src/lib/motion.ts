import type { Transition, Variants } from 'motion/react'

// Shared motion tokens — use these instead of ad-hoc numbers.
export const spring = {
  /** default UI spring: anything that slides (sheets, sliding tab and nav pills, page content) */
  soft: { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 } satisfies Transition,
  /** playful pop (overshoots ~20%): presses, chips, badges, selection pops; never for a slide */
  bouncy: { type: 'spring', stiffness: 520, damping: 17, mass: 0.7 } satisfies Transition,
  /** slow drift: hero copy, big reveals */
  gentle: { type: 'spring', stiffness: 120, damping: 20, mass: 1 } satisfies Transition,
}

export const ease = {
  out: [0.22, 1, 0.36, 1] as const,
  squish: [0.34, 1.56, 0.64, 1] as const,
}

/** squishy press feedback for any tappable surface */
export const press = {
  whileHover: { y: -2, scale: 1.02 },
  whileTap: { scale: 0.94, y: 1 },
  transition: spring.bouncy,
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: spring.soft },
}

export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: spring.bouncy },
}

export const stagger = (gap = 0.06, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})

// fade and rise only: a full-page blur on every route change is costly on mid-range phones
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 14 },
  enter: { opacity: 1, y: 0, transition: spring.soft },
  exit: { opacity: 0, y: -8, transition: { duration: 0.16, ease: ease.out } },
}
