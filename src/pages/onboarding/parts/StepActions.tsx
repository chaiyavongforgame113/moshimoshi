import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react'
import { ChevronRight, CornerDownLeft } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Button, leaveField } from '@/components/ui'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'

interface StepActionsProps {
  label: string
  icon?: ReactNode
  ok: boolean
  /** what's still missing, shown instead of the label while blocked */
  need?: string
  /** bumps every time the visitor presses next while blocked → wiggle + announce */
  nudge: number
  onNext: () => void
  /** optional screens: with nothing answered yet, the one button is a calm "ข้ามไปก่อน" */
  onSkip?: () => void
  variant: 'bar' | 'row'
}

type Tone = 'primary' | 'skip' | 'calm'

/**
 * One clear button per screen. Phones: a solid white bar pinned above the home indicator.
 * Desktop: a sticky row under the form with a keyboard hint.
 * - answered → the primary "ไปต่อ"
 * - optional and untouched → a calm "ข้ามไปก่อน" that becomes "ไปต่อ" the moment something is picked
 * - required and not ready → a calm button saying what's missing; pressing it wiggles and explains
 */
export function StepActions({ label, icon, ok, need, nudge, onNext, onSkip, variant }: StepActionsProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const reduce = useReducedMotion()

  useEffect(() => {
    if (nudge && !reduce && scope.current) animate(scope.current, { x: [0, -9, 9, -6, 6, 0] }, { duration: 0.42 })
  }, [nudge, reduce, animate, scope])

  const bar = variant === 'bar'
  const skipOnly = !ok && !!onSkip
  const tone: Tone = ok ? 'primary' : skipOnly ? 'skip' : 'calm'
  const text = ok ? label : skipOnly ? t('ข้ามไปก่อน', 'Skip for now') : bar ? (need ?? label) : label
  const trailing = ok ? icon : skipOnly ? <ChevronRight size={20} strokeWidth={2.4} className="shrink-0 text-ink-soft" aria-hidden /> : null

  const main = (
    <div ref={scope} className={bar ? 'min-w-0 flex-1' : 'shrink-0'}>
      <Button
        size="lg"
        block={bar}
        // answered: the coral main action; optional and untouched: the white pill; not ready: flat cream
        variant={tone === 'skip' ? 'secondary' : 'primary'}
        onPointerDown={leaveField}
        onClick={skipOnly ? onSkip : onNext}
        aria-disabled={tone === 'calm' || undefined}
        iconRight={trailing}
        className={`min-w-0 ${bar ? 'px-5' : ''} ${tone === 'calm' ? 'bg-cream-3! text-ink-soft shadow-none! hover:bg-cream-3!' : ''}`}
      >
        <motion.span
          key={text}
          initial={reduce ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="min-w-0 truncate"
        >
          {text}
        </motion.span>
      </Button>
    </div>
  )

  // announced only after a blocked press (keyed so repeats are read again), so typing isn't noisy
  const live = (
    <span className="sr-only" aria-live="polite">
      {nudge > 0 && !ok && <span key={nudge}>{need}</span>}
    </span>
  )

  if (bar) {
    return (
      <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 sm:px-6">
        <div className="pointer-events-none absolute inset-x-0 -top-8 bottom-0 bg-linear-to-t from-cream via-cream/80 to-transparent" aria-hidden />
        {/* floats over the page: solid white with the lift shadow (never see-through) */}
        <div className="pointer-events-auto relative mx-auto flex max-w-[33rem] items-center rounded-[1.75rem] bg-white p-2 shadow-[inset_0_1.5px_0_rgb(255_255_255/0.95),var(--shadow-lift)]">
          {main}
          {live}
        </div>
      </div>
    )
  }

  // desktop: the hint on the left follows the button's state
  const tipKey = ok ? 'tip' : skipOnly && !nudge ? 'optional' : 'need'
  return (
    <div className="glass sticky bottom-5 z-20 mt-8 flex items-center justify-between gap-3 rounded-full p-2 pl-5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={tipKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={spring.soft}
          className="flex min-w-0 items-center gap-2 text-sm text-ink-soft"
        >
          {tipKey === 'tip' ? (
            <>
              {t('กด', 'Press')}
              <kbd className="inline-flex h-7 items-center gap-1 rounded-lg bg-white px-2 font-sans text-xs font-semibold text-ink ring-1 ring-line shadow-[inset_0_-2px_0_rgb(59_38_34/0.08)]">
                Enter <CornerDownLeft size={12} aria-hidden />
              </kbd>
              {t('เพื่อไปต่อได้นะ', 'to keep going')}
            </>
          ) : tipKey === 'optional' ? (
            <span className="truncate">{t('ข้อนี้ข้ามได้ ไว้ค่อยกลับมาตอบทีหลังก็ได้', 'This one is optional. You can come back to it later')}</span>
          ) : (
            <span className="truncate">{need}</span>
          )}
        </motion.p>
      </AnimatePresence>
      {main}
      {live}
    </div>
  )
}
