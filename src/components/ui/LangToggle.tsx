import { motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { getLang, setLang, useLang, type Lang } from '@/lib/i18n'
import { spring } from '@/lib/motion'

const OPTIONS: { lang: Lang; label: string; name: string }[] = [
  { lang: 'th', label: 'ไทย', name: 'ภาษาไทย' },
  { lang: 'en', label: 'EN', name: 'English' },
]

/** Which toggle (in page order) had focus when the language changed, so the remounted one can take it back. */
let pendingFocus: { index: number; lang: Lang } | null = null

/**
 * ไทย | EN pill. The page re-renders in the new language right after the
 * pill slides over (switching remounts the route tree, this button included).
 */
export function LangToggle({ className = '', size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  const lang = useLang()
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(lang)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!pendingFocus) return
    const group = document.querySelectorAll('[data-lang-toggle]')[pendingFocus.index]
    group?.querySelector<HTMLButtonElement>(`button[lang="${pendingFocus.lang}"]`)?.focus()
    pendingFocus = null
  }, [])

  const pick = (next: Lang) => {
    if (next === shown) return
    setShown(next)
    const el = root.current
    const index = el?.contains(document.activeElement) ? [...document.querySelectorAll('[data-lang-toggle]')].indexOf(el) : -1
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (next === getLang()) return
      pendingFocus = index >= 0 ? { index, lang: next } : null
      setLang(next)
    }, 240)
  }

  const h = size === 'sm' ? 'h-9' : 'h-11'
  // segments are 28px (sm) / 36px tall: an invisible strip above and below makes each tap area 44px
  const hit = size === 'sm' ? 'after:absolute after:inset-x-0 after:-inset-y-2' : 'after:absolute after:inset-x-0 after:-inset-y-1'
  return (
    <div
      ref={root}
      role="group"
      aria-label="ภาษา / Language"
      data-lang-toggle
      className={`relative inline-flex shrink-0 items-center rounded-full bg-cream-2 p-1 shadow-[inset_0_2px_4px_rgb(201_120_90/0.12),inset_0_-1px_0_rgb(255_255_255/0.8)] ${h} ${className}`}
    >
      {OPTIONS.map((o) => {
        const on = shown === o.lang
        return (
          <button
            key={o.lang}
            type="button"
            lang={o.lang}
            aria-pressed={on}
            aria-label={o.name}
            onClick={() => pick(o.lang)}
            className={`relative h-full min-w-11 rounded-full px-2.5 font-display text-sm font-bold transition-[color,scale] duration-150 ease-squish active:scale-95 ${hit} ${on ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
          >
            {on && (
              <motion.span
                layoutId={`lang-pill-${id}`}
                className="absolute inset-0 rounded-full bg-white shadow-[inset_0_-2px_0_rgb(201_120_90/0.12),0_6px_14px_-8px_rgb(201_92_64/0.5)]"
                transition={spring.soft}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
