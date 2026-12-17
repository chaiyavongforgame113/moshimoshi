import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { useAuth } from '@/lib/auth'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { fadeUp, stagger } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { KineticTitle } from './kinetic'

export { graphemes } from './kinetic'
export { TiltCard, useTilt } from './fx'
export { scrollToSection } from './smoothScroll'

/**
 * The second CTA next to "เริ่มเลย". Demo: try the app as is. Live: the app needs an
 * account, so it says what actually happens (sign in, or straight in when signed in).
 */
export function useTryCta(): { to: string; label: string } {
  const { status } = useAuth()
  if (status === 'demo') return { to: '/app', label: t('ลองเล่นก่อน', 'Try it first') }
  if (status === 'signedIn') return { to: '/app', label: t('ไปที่แอป', 'Go to the app') }
  // short enough to share a two-button row with "เริ่มเลย" on a 320px phone
  return { to: '/login?next=%2Fapp', label: t('เข้าสู่ระบบ', 'Sign in') }
}

/** A tone's glossy icon bubble (MASTER §7.2) outside a Zone. */
export const toneVars = (c: MochiColor) =>
  ({ '--zone': MOCHI[c].base, '--zone-ink': MOCHI[c].ink, '--zone-shade': MOCHI[c].shade, '--zone-light': MOCHI[c].light }) as CSSProperties

/** Small white pill label above section titles, with the section's tone in a round icon bubble. */
export function Eyebrow({ icon, children, tone = 'butter' }: { icon?: ReactNode; children: ReactNode; tone?: MochiColor }) {
  return (
    <span className="inline-flex h-10 items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-1.5 font-display text-sm font-semibold text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70">
      <span className="zone-icon size-7 rounded-full" style={toneVars(tone)} aria-hidden>
        {icon}
      </span>
      {children}
    </span>
  )
}

/** Eyebrow + big kinetic title + intro copy, revealed with a soft stagger when scrolled into view. */
export function SectionIntro({
  eyebrow,
  icon,
  tone,
  title,
  children,
  center,
  id,
  className = '',
}: {
  id?: string
  eyebrow: string
  icon?: ReactNode
  tone?: MochiColor
  title: string
  children?: ReactNode
  center?: boolean
  className?: string
}) {
  return (
    <motion.div
      variants={stagger(0.08)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      // phones: always centred, so every section starts on the page's middle line
      className={`${center ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl max-md:mx-auto max-md:text-center'} ${className}`}
    >
      <motion.div variants={fadeUp}>
        <Eyebrow icon={icon} tone={tone}>
          {eyebrow}
        </Eyebrow>
      </motion.div>
      <KineticTitle
        inherit
        id={id}
        text={title}
        className="mt-3 font-display text-[1.875rem] leading-[1.35] font-bold tracking-tight min-[400px]:text-[2.125rem] sm:mt-4 sm:text-5xl lg:text-[3.6rem] lg:leading-[1.25]"
      />
      {children && (
        <motion.p variants={fadeUp} className="mt-2 text-base text-pretty text-ink-soft sm:mt-3 sm:text-lg">
          {children}
        </motion.p>
      )}
    </motion.div>
  )
}

/** Washi-tape strip for the stationery look. */
export function Tape({ color = 'butter', className = '' }: { color?: MochiColor; className?: string }) {
  const p = MOCHI[color]
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute z-20 h-6 w-20 rounded-[3px] shadow-[0_2px_4px_rgb(59_38_34/0.08)] ${className}`}
      style={{ background: `repeating-linear-gradient(-45deg, ${p.light} 0 7px, ${p.base} 7px 14px)` }}
    />
  )
}

/** Four-point twinkle star doodle. */
export function Twinkle({ className = '', color = 'var(--color-butter)' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 0C13 7 17 11 24 12 17 13 13 17 12 24 11 17 7 13 0 12 7 11 11 7 12 0Z" fill={color} />
    </svg>
  )
}

/** Hand-drawn squiggle used as a decorative divider. */
export function Squiggle({ className = '', color = 'var(--color-coral)' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 16" fill="none" className={className} aria-hidden>
      <path d="M2 9c10-8 18 8 28 0s18 8 28 0 18 8 28 0 18 8 28 0" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
}

/** Pastel gradient made from a mochi palette (keeps raw hex out of components). */
export const softGradient = (c: MochiColor, angle = 160) => `linear-gradient(${angle}deg, ${MOCHI[c].light} 0%, white 70%)`
