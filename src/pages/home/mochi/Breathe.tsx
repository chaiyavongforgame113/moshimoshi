import { motion, useReducedMotion } from 'motion/react'
import { Check, SkipForward } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Avatar, Button } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { L, t, tx, type Txt } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { toneVars } from '../Block'

type Pattern = '444' | '478'
type PhaseId = 'in' | 'hold' | 'out'

const PATTERNS: Record<Pattern, { name: Txt; full: Txt; steps: { id: PhaseId; secs: number }[] }> = {
  '444': {
    name: L('สบายๆ', 'Easy'),
    full: L('หายใจเข้า 4 กลั้น 4 ออก 4', 'In for 4, hold for 4, out for 4'),
    steps: [
      { id: 'in', secs: 4 },
      { id: 'hold', secs: 4 },
      { id: 'out', secs: 4 },
    ],
  },
  '478': {
    name: L('ผ่อนคลายลึก', 'Deep calm'),
    full: L('หายใจเข้า 4 กลั้น 7 ออก 8', 'In for 4, hold for 7, out for 8'),
    steps: [
      { id: 'in', secs: 4 },
      { id: 'hold', secs: 7 },
      { id: 'out', secs: 8 },
    ],
  },
}

const PHASE: Record<PhaseId, Txt> = {
  in: L('หายใจเข้า…', 'Breathe in…'),
  hold: L('กลั้นไว้…', 'Hold…'),
  out: L('หายใจออก…', 'Breathe out…'),
}

/** how big Mochi is at the end of each phase */
const SCALE: Record<PhaseId, number> = { in: 1.28, hold: 1.28, out: 0.9 }

const TOTAL = 60

/**
 * "พักใจ 1 นาที": Mochi puffs up as you breathe in and settles as you breathe out,
 * for 60 seconds, in a 4-4-4 or 4-7-8 rhythm. With reduced motion Mochi stays
 * still and the count does the guiding. Skip any time.
 */
export function Breathe({ onEnd }: { onEnd: (skipped: boolean) => void }) {
  const reduce = useReducedMotion()
  const titleId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const box = useRef<HTMLElement>(null)
  const [pattern, setPattern] = useState<Pattern>('444')
  // whole seconds since the start, and the second the current rhythm began
  const [elapsed, setElapsed] = useState(0)
  const [from, setFrom] = useState(0)
  const endRef = useRef(onEnd)
  useEffect(() => {
    endRef.current = onEnd
  })

  // the whole exercise into view, clear of the sticky header and the tab bar (html scroll-padding)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    box.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [reduce])

  useEffect(() => {
    const start = performance.now()
    const timer = window.setInterval(() => {
      const s = Math.min(TOTAL, Math.floor((performance.now() - start) / 1000))
      setElapsed(s)
      if (s >= TOTAL) {
        window.clearInterval(timer)
        endRef.current(false)
      }
    }, 250)
    return () => window.clearInterval(timer)
  }, [])

  const { steps } = PATTERNS[pattern]
  const cycle = steps.reduce((sum, s) => sum + s.secs, 0)
  const into = (elapsed - from) % cycle
  let acc = 0
  let phase = steps[0]
  for (const s of steps) {
    if (into < acc + s.secs) {
      phase = s
      break
    }
    acc += s.secs
  }
  const count = phase.secs - (into - acc)
  const left = TOTAL - elapsed

  const choose = (p: Pattern) => {
    if (p === pattern) return
    setPattern(p)
    setFrom(elapsed)
  }

  return (
    <section ref={box} aria-labelledby={titleId} className="tile mx-auto w-full max-w-sm overflow-hidden p-4 text-center sm:p-5" style={toneVars('lavender')}>
      <h3 id={titleId} ref={heading} tabIndex={-1} className="font-display text-[1.1875rem] font-semibold outline-none">
        {t('พักใจ 1 นาที', 'A 1-minute breather')}
      </h3>

      <div role="group" aria-label={t('จังหวะหายใจ', 'Breathing rhythm')} className="mt-3 grid grid-cols-2 gap-2">
        {(Object.keys(PATTERNS) as Pattern[]).map((p) => {
          const on = p === pattern
          return (
            <motion.button
              key={p}
              type="button"
              aria-pressed={on}
              aria-label={tx(PATTERNS[p].full)}
              onClick={() => choose(p)}
              whileTap={{ scale: 0.94 }}
              transition={spring.bouncy}
              className={`relative flex min-h-13 min-w-0 flex-col items-center justify-center rounded-[1.25rem] px-2 py-1.5 font-display text-ink transition-[background-color,box-shadow] ${
                on ? 'bg-butter-light ring-2 ring-butter-shade' : 'bg-white ring-1 ring-line/70'
              }`}
            >
              {on && (
                <span aria-hidden className="absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-butter-shade text-ink">
                  <Check size={10} strokeWidth={3.6} />
                </span>
              )}
              <span className="text-base leading-tight font-bold tabular-nums">{p.split('').join('-')}</span>
              <span className="text-xs leading-tight font-semibold text-ink-soft">{tx(PATTERNS[p].name)}</span>
            </motion.button>
          )
        })}
      </div>

      <div className="relative mx-auto mt-2 grid size-40 place-items-center" aria-hidden>
        <motion.span
          className="absolute size-36 rounded-full"
          style={{ background: `radial-gradient(circle, ${MOCHI.lavender.light} 0%, ${MOCHI.sky.light} 60%, transparent 72%)` }}
          animate={{ scale: reduce ? 1 : SCALE[phase.id] * 0.95 }}
          transition={{ duration: reduce ? 0 : phase.secs, ease: 'easeInOut' }}
        />
        <motion.div
          className="relative drop-shadow-[0_14px_18px_rgb(201_92_64/0.22)]"
          animate={{ scale: reduce ? 1 : SCALE[phase.id] }}
          transition={{ duration: reduce ? 0 : phase.secs, ease: 'easeInOut' }}
        >
          <Avatar color="peach" size={92} face={phase.id === 'out' ? 'sleepy' : 'smile'} />
        </motion.div>
      </div>

      {/* what to do now, and the seconds left in it, on one line */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <p aria-live="polite" className="font-display text-xl font-semibold">
          {tx(PHASE[phase.id])}
        </p>
        <p
          aria-hidden
          className={`grid shrink-0 place-items-center rounded-full bg-lavender-light font-display font-semibold text-ink tabular-nums shadow-[inset_0_-3px_0_var(--color-lavender)] ${reduce ? 'size-14 text-3xl' : 'size-11 text-2xl'}`}
        >
          {count}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div
          role="progressbar"
          aria-label={t('เวลาพักใจ', 'Breather time')}
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={elapsed}
          aria-valuetext={t(`เหลือ ${left} วินาที`, `${left} seconds left`)}
          className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]"
        >
          <span className="block h-full origin-left rounded-full bg-linear-to-r from-lavender to-lavender-shade transition-transform duration-300" style={{ transform: `scaleX(${elapsed / TOTAL})` }} />
        </div>
        <p className="shrink-0 text-sm text-ink-soft tabular-nums">{t(`เหลือ ${left} วินาที`, `${left} s left`)}</p>
      </div>

      <Button variant="secondary" onClick={() => onEnd(true)} icon={<SkipForward size={18} aria-hidden />} block className="mt-4">
        {t('ข้ามไปก่อน', 'Skip for now')}
      </Button>
    </section>
  )
}
