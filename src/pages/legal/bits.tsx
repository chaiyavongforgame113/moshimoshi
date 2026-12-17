import { Scale } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { getLang, t } from '@/lib/i18n'

/** Lawyer review mode: dev builds, or any build opened with ?review (e.g. /privacy?review). */
export function useReviewNotes() {
  const { search } = useLocation()
  return import.meta.env.DEV || new URLSearchParams(search).has('review')
}

/**
 * Thai or English version of a clause that mixes text with elements (placeholders, links).
 * Call while rendering, like t(); plain-text clauses use t() itself.
 */
export const tn = (th: ReactNode, en: ReactNode): ReactNode => (getLang() === 'en' ? en : th)

/** Paragraph with the extra line height Thai legal text needs (16px / 1.8, the first one sits right under the title). */
export function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-base leading-[1.8] text-ink first:mt-0">{children}</p>
}

/** A sub-heading inside a section: a short bar in the section's colour, then the words. */
export function Sub({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-6 flex items-center gap-2.5 font-display text-[1.0625rem] leading-snug font-semibold text-ink first:mt-0">
      <span aria-hidden className="h-5 w-1.5 shrink-0 rounded-full bg-[var(--zone-shade,var(--color-peach))]" />
      {children}
    </h3>
  )
}

/** Bullets (or numbers) in the section's colour, 16px / 1.8. */
export function List({ children, ordered }: { children: ReactNode; ordered?: boolean }) {
  const cls = `mt-3 space-y-2 pl-6 text-base leading-[1.8] text-ink marker:font-bold marker:text-[var(--zone-shade,var(--color-ink-soft))] ${ordered ? 'list-decimal' : 'list-disc'}`
  return ordered ? <ol className={cls}>{children}</ol> : <ul className={cls}>{children}</ul>
}

/** Something still to fill in before launch, e.g. the company name. Rendered as a yellow [placeholder]. */
export function Ph({ children }: { children: ReactNode }) {
  return <mark className="rounded-md bg-butter px-1 py-0.5 text-ink [box-decoration-break:clone]">[{children}]</mark>
}

/** A point for the reviewing lawyer, shown only in review mode. Remove these once the text is final. Stays Thai in both languages. */
export function Note({ children }: { children: ReactNode }) {
  if (!useReviewNotes()) return null
  return (
    <div role="note" className="mt-4 flex gap-2.5 rounded-[1.25rem] bg-lavender-light p-3.5 text-sm leading-relaxed text-ink">
      <Scale size={17} className="mt-0.5 shrink-0 text-ink-soft" aria-hidden />
      <p>
        <b className="font-semibold">ถึงทนาย: </b>
        {children}
      </p>
    </div>
  )
}

/** A row of the "what for / which data / on what basis" list (a table would be cramped on phones). */
export function Basis({ purpose, data, basis }: { purpose: ReactNode; data: ReactNode; basis: ReactNode }) {
  return (
    <li className="tile p-4">
      <p className="font-display text-base leading-snug font-semibold text-ink">{purpose}</p>
      {/* phones: each label sits on its own line above its value; wider: a label column */}
      <dl className="mt-3 grid gap-x-4 gap-y-1 text-[15px] leading-[1.75] sm:grid-cols-[8rem_1fr] sm:gap-y-2">
        <dt className="text-xs font-semibold text-ink-soft sm:pt-0.5 sm:text-sm">{t('ข้อมูลที่ใช้', 'Data used')}</dt>
        <dd className="text-ink">{data}</dd>
        <dt className="mt-2 text-xs font-semibold text-ink-soft sm:mt-0 sm:pt-0.5 sm:text-sm">{t('ฐานทางกฎหมาย', 'Legal basis')}</dt>
        <dd className="text-ink">{basis}</dd>
      </dl>
    </li>
  )
}
