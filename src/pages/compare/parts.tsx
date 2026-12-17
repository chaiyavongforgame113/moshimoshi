import { motion, useReducedMotion } from 'motion/react'
import { useId } from 'react'
import { Link } from 'react-router'
import { Avatar } from '@/components/ui'
import { MOCHI, SIGNAL_GRADIENT } from '@/lib/colors'
import { ease } from '@/lib/motion'
import type { SignalLevel, User } from '@/lib/types'
import type { WaveArchetype } from '@/lib/waveCard'

/** A soft wave drawn between two mochis (decorative); warmer the stronger the signal. */
export function WaveLine({ level = 3, className = '' }: { level?: SignalLevel; className?: string }) {
  const reduce = useReducedMotion()
  const id = `w${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={SIGNAL_GRADIENT[0]} />
          <stop offset="1" stopColor={SIGNAL_GRADIENT[level - 1]} />
        </linearGradient>
      </defs>
      <motion.path
        d="M4 20 Q16 6 28 20 T52 20 T76 20 T100 20 T116 20"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="4"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.1, ease: ease.out }}
      />
    </svg>
  )
}

/**
 * One side of a comparison: the mochi, the name (a link to their profile when given) and their
 * wave. Both sides share the row equally (flex-1, at most 12rem) and the name line is always 44px tall, so the
 * two halves mirror each other whether or not the name is a link.
 */
export function Side({ user, name, archetype, to }: { user: Pick<User, 'color' | 'face'>; name: string; archetype?: WaveArchetype; to?: string }) {
  const tone = archetype ? MOCHI[archetype.tone] : undefined
  const label = <span className="block max-w-full truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink sm:text-lg">{name}</span>
  return (
    // capped from sm, so on a wide screen the two mochis stay close to the wave instead of drifting apart
    <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:max-w-48">
      <span className="motion-safe:animate-float">
        <span className="block sm:hidden">
          <Avatar color={user.color} face={user.face ?? 'happy'} size={84} />
        </span>
        <span className="hidden sm:block">
          <Avatar color={user.color} face={user.face ?? 'happy'} size={108} />
        </span>
      </span>
      {to ? (
        <Link
          to={to}
          className="mt-1 flex min-h-11 w-full min-w-0 items-center justify-center rounded-full px-1 underline-offset-4 transition-[scale] duration-150 ease-squish hover:underline active:scale-95"
        >
          {label}
        </Link>
      ) : (
        <span className="mt-1 flex min-h-11 w-full min-w-0 items-center justify-center px-1">{label}</span>
      )}
      {archetype && tone && (
        <span
          className="line-clamp-3 max-w-full rounded-[0.875rem] px-2.5 py-1 text-xs leading-snug font-semibold break-words"
          style={{ background: tone.light, color: tone.ink, boxShadow: `inset 0 -2px 0 ${tone.base}` }}
        >
          {archetype.emoji} {archetype.title}
        </span>
      )}
    </div>
  )
}
