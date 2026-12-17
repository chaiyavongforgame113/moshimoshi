import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { useId } from 'react'
import { MOCHI, MOCHI_COLORS } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { COLOR_NAME } from '@/pages/people/lib'

/**
 * Mochi colour picker: real radio inputs, seven equal puffy circles in equal cells (44px+ targets).
 * The picked one pops a little bigger, gets a white gap and a ring in its own shade, and a check.
 * The cells wrap and centre: `cell` sets each one's width (a seventh = one row; a quarter = 4 + 3).
 */
export function ColorSwatches({
  value,
  onChange,
  legend,
  size = 40,
  cell = 'basis-[calc(100%/7)]',
  className = '',
}: {
  value: MochiColor
  onChange: (c: MochiColor) => void
  legend: string
  size?: number
  /** each cell's width class */
  cell?: string
  className?: string
}) {
  const name = useId()
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap justify-center">
        {MOCHI_COLORS.map((c) => {
          const p = MOCHI[c]
          const on = value === c
          return (
            <label
              key={c}
              className={`relative flex min-w-0 cursor-pointer items-center justify-center ${cell}`}
              style={{ height: Math.max(44, size + 14) }}
            >
              <input type="radio" name={name} value={c} checked={on} onChange={() => onChange(c)} className="peer sr-only" />
              <motion.span
                tabIndex={-1}
                aria-hidden
                whileTap={{ scale: 0.85 }}
                animate={{ scale: on ? 1.14 : 1 }}
                transition={spring.bouncy}
                className="flex items-center justify-center rounded-full peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-focus"
                style={{
                  width: size,
                  height: size,
                  background: `radial-gradient(circle at 35% 30%, white 0%, ${p.light} 30%, ${p.base} 70%, ${p.shade} 100%)`,
                  boxShadow: on
                    ? `0 0 0 2.5px white, 0 0 0 5px ${p.shade}, inset 0 -3px 0 ${p.shade}`
                    : `inset 0 -3px 0 ${p.shade}, 0 3px 6px -3px ${p.shade}`,
                }}
              >
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span key="on" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={spring.bouncy} className="inline-flex">
                      <Check size={Math.round(size * 0.46)} strokeWidth={3.2} color={p.ink} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
              <span className="sr-only">{t(`สี${COLOR_NAME[c]}`, COLOR_NAME[c])}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
