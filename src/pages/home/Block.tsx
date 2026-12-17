import { AnimatePresence, motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { Reveal } from '@/components/motion'
import { Zone, zoneAction } from '@/components/ui/Zone'
import { MOCHI } from '@/lib/colors'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'

/** Home section: one framed zone (title band + content), softly revealed when it scrolls into view. */
export function Block({
  id,
  title,
  icon,
  note,
  action,
  tone,
  children,
  className = '',
  zoneClassName = '',
  bodyClassName = '',
}: {
  id: string
  title: ReactNode
  icon?: ReactNode
  note?: ReactNode
  action?: ReactNode
  tone?: MochiColor
  children: ReactNode
  className?: string
  /** extra classes for the zone itself */
  zoneClassName?: string
  /** extra classes for the zone's content area */
  bodyClassName?: string
}) {
  return (
    <Reveal margin="0px 0px -60px 0px" className={className}>
      <Zone id={id} title={title} icon={icon} note={note} action={action} tone={tone} className={`h-full ${zoneClassName}`} bodyClassName={bodyClassName}>
        {children}
      </Zone>
    </Reveal>
  )
}

/** Number that rolls up/down when it changes (counts, RSVPs). */
export function AnimatedNumber({ value, className = '' }: { value: number; className?: string }) {
  return (
    <span className={`relative inline-flex overflow-hidden tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '-70%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '70%', opacity: 0 }}
          transition={spring.bouncy}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** "See all" link in a zone's title band (its words hide on narrow phones, the icon stays). */
export const seeAllClass = zoneAction

/** A tone's zone variables, for a `.zone-icon` bubble or a `.tile` outside a Zone (MASTER §7.2). */
export function toneVars(tone: MochiColor): CSSProperties {
  const p = MOCHI[tone]
  return { '--zone': p.base, '--zone-shade': p.shade, '--zone-light': p.light, '--zone-ink': p.ink } as CSSProperties
}
