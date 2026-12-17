import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Dices, Palette, Shirt, SmilePlus } from 'lucide-react'
import { useState } from 'react'
import type { MochiExpression } from '@/components/three'
import { Avatar, tabId, tabPanelId, Tabs, type TabItem } from '@/components/ui'
import { MOCHI, MOCHI_COLORS } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { fadeUp, spring } from '@/lib/motion'
import type { StepProps } from '../model'
import { ACCESSORY_LABEL, ACCESSORY_OPTIONS, COLOR_LABEL, FACE_LABEL, FACE_OPTIONS } from '../options'
import { Pill } from '../parts/Pill'
import { StageBox } from '../parts/StageBox'

const pickOther = <T,>(list: readonly T[], current: T): T => {
  const rest = list.filter((x) => x !== current)
  return rest[Math.floor(Math.random() * rest.length)] ?? current
}

type Part = 'color' | 'face' | 'accessory'

/** Native radios underneath (arrow keys work), puffy visuals on top. */
const radioCls = 'peer sr-only'
const focusRing = 'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus'
/** the selected face or accessory: butter, sliding from one to the next */
const picked = 'absolute inset-0 rounded-[1.25rem] bg-butter-light ring-2 ring-butter-shade shadow-[var(--shadow-puffy)]'

/**
 * 3 · dress up the mochi. One group of options at a time (สี / หน้า / ของแต่ง) under the
 * live 3D preview, so the whole screen fits a phone without scrolling. Every group's panel is the
 * same height, so switching tabs never resizes the mochi.
 */
export function StepMochi({ draft, update, desktop, expression, pulse, say }: StepProps & { expression: MochiExpression; pulse: number; say: string | null }) {
  const [part, setPart] = useState<Part>('color')
  const reduce = useReducedMotion()

  const shuffle = () =>
    update((d) => ({
      color: pickOther(MOCHI_COLORS, d.color),
      face: pickOther(FACE_OPTIONS.map((f) => f.id), d.face),
      accessory: pickOther(ACCESSORY_OPTIONS.map((a) => a.id), d.accessory),
    }))

  const tabs: TabItem<Part>[] = [
    { key: 'color', label: t('สี', 'Color'), icon: <Palette size={16} aria-hidden /> },
    { key: 'face', label: t('หน้า', 'Face'), icon: <SmilePlus size={16} aria-hidden /> },
    { key: 'accessory', label: t('ของแต่ง', 'Accessory'), icon: <Shirt size={16} aria-hidden /> },
  ]
  const current = part === 'color' ? COLOR_LABEL[draft.color] : part === 'face' ? FACE_LABEL[draft.face] : ACCESSORY_LABEL[draft.accessory]
  const groupLabel = tabs.find((x) => x.key === part)?.label ?? ''

  return (
    <div className="flex flex-1 flex-col gap-3">
      {!desktop && (
        <motion.div variants={fadeUp} className="flex min-h-20 flex-1 flex-col justify-center">
          <StageBox color={draft.color} expression={expression} accessory={draft.accessory} name={draft.name} pulse={pulse} heightClass="min-h-20 flex-1 max-h-[18rem]" say={say} />
        </motion.div>
      )}

      <motion.div variants={fadeUp} className="shrink-0">
        <Tabs items={tabs} value={part} onChange={setPart} idBase="ob-mochi" />
      </motion.div>

      <motion.div variants={fadeUp} id={tabPanelId('ob-mochi', part)} role="tabpanel" aria-labelledby={tabId('ob-mochi', part)} className="card shrink-0 p-3 sm:p-4">
        <div className="mb-1 flex min-h-11 items-center justify-between gap-2 pl-1">
          {/* the current choice wraps under the group's name on a narrow card instead of being cut off */}
          <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 font-display text-base leading-snug font-semibold text-ink">
            <span className="shrink-0">{groupLabel}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={spring.soft}
                className="min-w-0 font-body text-sm font-medium text-ink-soft"
              >
                · {current}
              </motion.span>
            </AnimatePresence>
          </p>
          <Pill onClick={shuffle} icon={<Dices size={16} aria-hidden />} color="butter">
            {t('สุ่มให้หน่อย', 'Surprise me')}
          </Pill>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={part}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={spring.soft}
            className="flex min-h-[7.5rem] items-center justify-center"
          >
            {part === 'color' && (
              // 4 + 3, centered: big round swatches that fit 320px too
              <div role="radiogroup" aria-label={t('สีตัว', 'Color')} className="flex max-w-[15.25rem] flex-wrap justify-center gap-x-3 gap-y-2.5">
                {MOCHI_COLORS.map((c) => {
                  const p = MOCHI[c]
                  const on = draft.color === c
                  return (
                    <label key={c} className="relative size-13 cursor-pointer">
                      <input type="radio" name="ob-color" value={c} checked={on} onChange={() => update({ color: c })} className={radioCls} />
                      <motion.span
                        tabIndex={-1}
                        whileTap={{ scale: 0.86 }}
                        whileHover={{ y: -2 }}
                        transition={spring.bouncy}
                        className={`grid size-full place-items-center rounded-full ${focusRing}`}
                        style={{
                          background: `radial-gradient(circle at 35% 30%, white 0%, ${p.light} 26%, ${p.base} 68%, ${p.shade} 100%)`,
                          boxShadow: `inset 0 -3px 0 ${p.shade}, 0 8px 16px -8px ${p.shade}`,
                        }}
                      >
                        <AnimatePresence>
                          {on && (
                            <motion.span key="check" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.bouncy} style={{ color: p.ink }}>
                              <Check size={20} strokeWidth={3} aria-hidden />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.span>
                      {on && <motion.span layoutId="ob-swatch-ring" transition={spring.soft} className="pointer-events-none absolute -inset-1 rounded-full border-[3px] border-ink" />}
                      <span className="sr-only">{COLOR_LABEL[c]}</span>
                    </label>
                  )
                })}
              </div>
            )}

            {part === 'face' && (
              <div role="radiogroup" aria-label={t('หน้าตา', 'Face')} className="grid w-full max-w-[17rem] grid-cols-3 gap-2">
                {FACE_OPTIONS.map((f) => {
                  const on = draft.face === f.id
                  return (
                    <label key={f.id} className="relative cursor-pointer" title={f.label}>
                      <input type="radio" name="ob-face" value={f.id} checked={on} onChange={() => update({ face: f.id })} className={radioCls} />
                      <motion.span tabIndex={-1} whileTap={{ scale: 0.9 }} transition={spring.bouncy} className={`relative flex h-14 items-center justify-center rounded-[1.25rem] ${focusRing}`}>
                        {on && <motion.span layoutId="ob-face-bg" transition={spring.soft} className={picked} />}
                        <span className="relative">
                          <Avatar color={draft.color} size={44} face={f.id} />
                        </span>
                      </motion.span>
                      <span className="sr-only">{f.label}</span>
                    </label>
                  )
                })}
              </div>
            )}

            {part === 'accessory' && (
              <div role="radiogroup" aria-label={t('ของแต่งตัว', 'Accessory')} className="grid w-full grid-cols-5 gap-0.5">
                {ACCESSORY_OPTIONS.map(({ id, label, Icon }) => {
                  const on = draft.accessory === id
                  return (
                    <label key={id} className="relative cursor-pointer">
                      <input type="radio" name="ob-accessory" value={id} checked={on} onChange={() => update({ accessory: id })} className={radioCls} />
                      <motion.span
                        tabIndex={-1}
                        whileTap={{ scale: 0.88 }}
                        transition={spring.bouncy}
                        className={`relative flex min-h-[6.5rem] flex-col items-center justify-center gap-1.5 rounded-[1.25rem] px-0 py-2 ${focusRing}`}
                      >
                        {on && <motion.span layoutId="ob-acc-bg" transition={spring.soft} className={picked} />}
                        <span
                          className="relative grid size-11 place-items-center rounded-[1rem] transition-colors duration-200"
                          style={{
                            background: on ? MOCHI.lavender.base : MOCHI.lavender.light,
                            color: MOCHI.lavender.ink,
                            boxShadow: on ? `inset 0 -3px 0 ${MOCHI.lavender.shade}, inset 0 2px 0 rgb(255 255 255 / 0.7)` : 'inset 0 2px 4px rgb(201 120 90 / 0.1)',
                          }}
                        >
                          <Icon size={20} strokeWidth={2.3} aria-hidden />
                        </span>
                        <span className="relative w-full text-center font-display text-xs leading-[1.3] font-semibold wrap-break-word text-ink">{label}</span>
                      </motion.span>
                    </label>
                  )
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
