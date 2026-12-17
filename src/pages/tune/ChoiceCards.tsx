import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check } from 'lucide-react'
import { forwardRef } from 'react'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MochiColor, WaveChoice } from '@/lib/types'
import { sideIcon, sideLabel, type WaveQuestion } from '@/lib/waveQuiz'

const SIDE_TONE: Record<WaveChoice, MochiColor> = { 0: 'peach', 1: 'sky' }

/**
 * The two big cards of one this-or-that, side by side at every width with a little "หรือ" between
 * them. A tap picks (the page saves and moves on); the side I picked before shows pressed.
 * Keys 1 / 2 and ← / → pick too (handled by the page); the number shows on devices with a mouse.
 */
export const ChoiceCards = forwardRef<HTMLButtonElement, { question: WaveQuestion; picked?: WaveChoice; onPick: (choice: WaveChoice) => void }>(
  function ChoiceCards({ question, picked, onPick }, firstRef) {
    return (
      <div role="group" aria-label={t(`${question.a} หรือ ${question.b}`, `${question.a} or ${question.b}`)} className="relative grid grid-cols-2 gap-3 sm:gap-5">
        <Card ref={firstRef} question={question} choice={0} picked={picked} onPick={onPick} />
        <Card question={question} choice={1} picked={picked} onPick={onPick} />
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-lavender font-display text-sm font-semibold text-ink shadow-[inset_0_-3px_0_rgb(59_38_34/0.1),inset_0_2px_0_rgb(255_255_255/0.6),0_6px_14px_-6px_rgb(59_38_34/0.3)] ring-4 ring-white sm:size-14 sm:text-base"
        >
          {t('หรือ', 'or')}
        </span>
      </div>
    )
  },
)

const Card = forwardRef<HTMLButtonElement, { question: WaveQuestion; choice: WaveChoice; picked?: WaveChoice; onPick: (choice: WaveChoice) => void }>(
  function Card({ question, choice, picked, onPick }, ref) {
    const reduce = useReducedMotion()
    const p = MOCHI[SIDE_TONE[choice]]
    const on = picked === choice
    return (
      <motion.button
        ref={ref}
        type="button"
        data-wave-choice={choice}
        aria-pressed={on}
        aria-keyshortcuts={choice === 0 ? '1 ArrowLeft' : '2 ArrowRight'}
        onClick={() => onPick(choice)}
        whileHover={reduce ? undefined : { y: -3 }}
        whileTap={reduce ? undefined : { scale: 0.95, y: 2 }}
        // springs only take two keyframes, so the pick pop is a short tween
        animate={reduce ? undefined : { scale: on ? [1, 1.06, 1] : 1, transition: { duration: 0.36, ease: 'easeOut' } }}
        transition={spring.bouncy}
        className={`relative flex min-h-[clamp(12rem,28dvh,15rem)] min-w-0 flex-col items-center justify-center gap-3 rounded-[1.75rem] py-5 text-center transition-[box-shadow] duration-200 sm:min-h-60 sm:px-6 ${
          // the inner side leaves room for the "หรือ" bubble; under 360 the bubble sits above the label, so the
          // padding goes even and a short label ("วางแผนก่อน", "วันแดดออก") keeps one line
          choice === 0 ? 'pr-6 pl-3' : 'pr-3 pl-6'
        } max-[359px]:px-3 ${on ? 'ring-[3px] ring-butter-shade' : ''}`}
        style={{
          // a glossy light in the top corner, like the mochi; the card itself stays opaque
          background: `radial-gradient(circle at 30% 14%, rgb(255 255 255 / 0.75), transparent 38%), linear-gradient(165deg, ${p.light} 0%, ${p.base} 100%)`,
          boxShadow: `inset 0 -5px 0 ${p.shade}, inset 0 2px 0 rgb(255 255 255 / 0.7), 0 12px 24px -12px ${p.shade}`,
        }}
      >
        {/* the picture sits on a white plate: it bobs, and jumps when picked */}
        <motion.span
          aria-hidden
          className="relative block"
          animate={reduce ? undefined : { y: [0, -4, 0] }}
          transition={reduce ? undefined : { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: choice * 0.5 }}
        >
          <motion.span
            key={on ? 'on' : 'off'}
            className="flex size-20 items-center justify-center rounded-full bg-white text-[2.75rem] leading-none shadow-[inset_0_-3px_0_rgb(201_120_90/0.12),0_8px_16px_-8px_rgb(59_38_34/0.3)] sm:size-24 sm:text-5xl"
            initial={false}
            animate={reduce || !on ? { y: 0, rotate: 0 } : { y: [0, -14, 0], rotate: [0, -10, 0] }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            {sideIcon(question.id, choice)}
          </motion.span>
        </motion.span>
        {/* two lines kept for every label, so the two plates line up whatever the words */}
        {/* 16px under 360px (with the even padding above), so a short label stays on one line */}
        <span className="relative flex min-h-[2.75em] max-w-full items-center justify-center font-display text-lg leading-snug font-semibold break-words max-[359px]:text-base sm:text-xl" style={{ color: p.ink }}>
          {sideLabel(question, choice)}
        </span>
        <span
          aria-hidden
          className={`absolute bottom-3 hidden size-7 items-center justify-center rounded-full bg-white font-display text-xs font-semibold text-ink-soft [@media(hover:hover)]:flex ${choice === 0 ? 'left-3' : 'right-3'}`}
        >
          {choice + 1}
        </span>
        <AnimatePresence>
          {on && (
            <motion.span
              key="on"
              aria-hidden
              initial={reduce ? false : { scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={spring.bouncy}
              className={`absolute -top-2 flex size-8 items-center justify-center rounded-full bg-butter-shade text-ink ring-[3px] ring-white ${choice === 0 ? '-left-1.5' : '-right-1.5'}`}
            >
              <Check size={18} strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    )
  },
)
