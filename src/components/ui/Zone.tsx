import { useId, type CSSProperties, type ReactNode } from 'react'
import { MOCHI } from '@/lib/colors'
import type { MochiColor } from '@/lib/types'

/** A link or button in a zone's title band: the small white pill (the same recipe as a secondary Button). */
export const zoneAction =
  'inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-3.5 font-display text-sm font-semibold text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70 transition-[scale,background-color] duration-150 ease-squish hover:bg-cream active:scale-95'

export interface ZoneProps {
  title?: ReactNode
  /** small icon in a coloured bubble before the title */
  icon?: ReactNode
  /** a short line under the title */
  note?: ReactNode
  /** trailing link or buttons in the title row */
  action?: ReactNode
  /** the whole title band, for something other than a title (tabs): replaces title, icon and note */
  head?: ReactNode
  /** the zone's colour: its icon bubble, the tint under its title, the glow in its top corner and its tiles */
  tone?: MochiColor
  /** id for the title (the section is labelled by it); one is made up when left out */
  id?: string
  children: ReactNode
  className?: string
  /** extra classes for the content area */
  bodyClassName?: string
  /** a title row over the content with no card of its own: for a list whose items are cards */
  bare?: boolean
}

/**
 * One area of a page: a soft clay card with a coloured icon bubble and a tint under the title,
 * then the content. A page reads as a few calm blocks instead of one long mix, so it's obvious
 * where each topic starts and ends.
 */
export function Zone({ title, icon, note, action, head, tone = 'peach', id, children, className = '', bodyClassName = '', bare }: ZoneProps) {
  const auto = useId()
  const titleId = id ?? `zone${auto.replace(/:/g, '')}`
  const p = MOCHI[tone]
  const style = { '--zone': p.base, '--zone-shade': p.shade, '--zone-light': p.light, '--zone-ink': p.ink } as CSSProperties
  return (
    <section aria-labelledby={title && !head ? titleId : undefined} className={`zone ${bare ? 'zone-bare' : ''} ${className}`} style={style}>
      {head ? (
        <header className="zone-head">{head}</header>
      ) : (title || action) && (
        <header className="zone-head">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <span className="zone-icon" aria-hidden>
                {icon}
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="font-display text-[1.1875rem] leading-snug font-semibold text-ink sm:text-xl">
                  {title}
                </h2>
              )}
              {note && <p className="text-xs leading-snug text-ink-soft sm:text-sm">{note}</p>}
            </div>
          </div>
          {action && <div className="flex shrink-0 items-center">{action}</div>}
        </header>
      )}
      <div className={`zone-body ${bodyClassName}`}>{children}</div>
    </section>
  )
}
