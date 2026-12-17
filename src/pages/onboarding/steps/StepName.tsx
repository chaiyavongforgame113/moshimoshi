import { motion } from 'motion/react'
import type { MochiExpression } from '@/components/three'
import { t } from '@/lib/i18n'
import { fadeUp } from '@/lib/motion'
import { NAME_MAX, type StepProps } from '../model'
import { StageBox } from '../parts/StageBox'

/** 1 · the nickname. The mochi below wears it on a name tag as it's typed. */
export function StepName({ draft, update, desktop, expression, pulse }: StepProps & { expression: MochiExpression; pulse: number }) {
  const len = draft.name.length
  return (
    <div className="flex flex-1 flex-col gap-4">
      {!desktop && (
        // the mochi takes the room that's left, so the screen is full but nothing scrolls
        <motion.div variants={fadeUp} className="flex min-h-32 flex-1 flex-col justify-center">
          <StageBox color={draft.color} expression={expression} accessory={draft.accessory} name={draft.name} pulse={pulse} heightClass="min-h-32 flex-1 max-h-[21rem]" />
        </motion.div>
      )}

      <motion.div variants={fadeUp} className="shrink-0">
        <label htmlFor="ob-name" className="sr-only">
          {t('ชื่อเล่น', 'Nickname')}
        </label>
        <div className="relative">
          <input
            id="ob-name"
            value={draft.name}
            onChange={(e) => update({ name: e.target.value.slice(0, NAME_MAX) })}
            maxLength={NAME_MAX}
            autoComplete="nickname"
            enterKeyHint="next"
            autoFocus={desktop}
            placeholder={t('เช่น ต้นข้าว, มิว, Ploy', 'e.g. Mew, Ploy, Kai')}
            aria-describedby="ob-name-hint"
            className="h-15 w-full rounded-full bg-white pr-20 pl-6 font-display text-xl text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] transition-shadow outline-none placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus"
          />
          <span className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 rounded-full bg-cream-2 px-2 py-0.5 text-xs font-semibold text-ink-soft tabular-nums" aria-hidden>
            {len}/{NAME_MAX}
          </span>
        </div>
        <p id="ob-name-hint" className="mt-2 px-4 text-center text-sm text-balance text-ink-soft">
          {t('ชื่อที่อยากให้เพื่อนเรียก ไม่ต้องเป็นชื่อจริงก็ได้', "The name you'd like friends to use. It doesn't have to be your real one")}
        </p>
      </motion.div>
    </div>
  )
}
