import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeftRight, Play } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button, PageHeader, Wizard, Zone, type WizardStep } from '@/components/ui'
import { nextWaveRoundAt } from '@/data/wave'
import { useMyWaveAnswers } from '@/data/hooks'
import { useNow } from '@/lib/hooks'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { WaveChoice } from '@/lib/types'
import { answeredCount, currentRound, firstOpen, sideIcon, sideLabel, WAVE_ROUND_SIZE, type WaveRound } from '@/lib/waveQuiz'
import { MochiSays } from '@/pages/post/bits'
import { ChoiceCards } from './ChoiceCards'
import { TuneResult } from './TuneResult'

type View = 'intro' | 'quiz' | 'result'

/** Mochi's line over question `step` of `total`. */
const cheer = (step: number, total: number) =>
  step === 0
    ? t('ตามใจเลย ไม่มีถูกไม่มีผิด', 'Go with your gut. No wrong answers')
    : step === total - 1
      ? t('ข้อสุดท้ายแล้ว!', 'Last one!')
      : t(`เก่งมาก! อีก ${total - step} ข้อเอง`, `Nice! Just ${total - step} to go`)

/**
 * /app/tune: "จูนคลื่น", this or that. A short hello from Mochi, then one question per screen
 * (two big cards: a tap saves the pick and moves on; Back to change one; 1 / 2 or ← / → on a
 * keyboard), then the result: who tuned in closest, and when the next round comes. The round
 * changes every Monday (Asia/Bangkok). Each pick saves the moment it's made (answerWave): in demo
 * mode and before the quiz table exists it stays on this device, so leaving halfway loses nothing.
 */
export default function TunePage() {
  // re-renders as the week turns over, so a new round shows up without a reload
  const now = useNow(null, nextWaveRoundAt())
  const week = currentRound(now).week
  // the round only changes with the week: one object per week keeps the result's lookups still
  const round = useMemo(() => currentRound(now), [week])
  const answers = useMyWaveAnswers()
  const complete = answeredCount(answers, round.questions) === round.questions.length

  const [view, setView] = useState<View>(() => (complete ? 'result' : 'intro'))
  // the round being played stays put even if Monday arrives halfway through
  const [playing, setPlaying] = useState<WaveRound>(round)
  const [step, setStep] = useState(0)
  const [fresh, setFresh] = useState(false)

  const start = (from: number) => {
    setPlaying(round)
    setStep(from)
    setFresh(false)
    setView('quiz')
  }

  // the round just played has every pick (one the server refused goes back to unanswered)
  const playedAll = answeredCount(answers, playing.questions) === playing.questions.length
  // a new week on the result screen, or a pick that didn't save after all: the round's hello,
  // which says how many are left
  const shown: View = view === 'result' && (fresh ? !playedAll : !complete) ? 'intro' : view
  // every round in the bank has its picks: the weeks only bring old rounds back
  const allPlayed = answeredCount(answers) === round.rounds * WAVE_ROUND_SIZE
  const reduce = useReducedMotion()

  return (
    <div>
      <PageHeader
        back={(window.history.state as { idx?: number } | null)?.idx ? true : '/app/people'}
        title={t('จูนคลื่น', 'This or that')}
        subtitle={
          allPlayed
            ? t('ตอบครบทุกรอบแล้ว รอบเดิมจะวนกลับมาทุกวันจันทร์', "You've played every round. They come back around each Monday")
            : t('รอบใหม่ทุกวันจันทร์', 'A new round every Monday')
        }
      />

      {/* Mochi stays put from the hello through the last question (one 3D box, never remounted);
          phones up to 760px tall drop it during the quiz so both cards clear the action row */}
      {shown !== 'result' && (
        <div className={`mb-4 [@media(max-height:700px)]:mb-3 ${shown === 'quiz' ? '[@media(max-height:47.5rem)]:hidden' : ''}`}>
          <MochiSays big color="lavender" expression={shown === 'quiz' && step > 0 ? 'happy' : 'talk'} label={t('น้องโมชิชวนเล่นจูนคลื่น', 'Little Mochi inviting you to play this or that')}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={shown === 'quiz' ? step : 'intro'}
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="font-display text-base leading-snug font-semibold text-ink sm:text-lg"
              >
                {shown === 'quiz' ? (
                  cheer(step, playing.questions.length)
                ) : (
                  // a narrow bubble breaks after the "!", never leaving "8 ข้อ" alone on line two
                  <>
                    {t('จูนคลื่นกัน!', "Let's tune in!")}{' '}
                    <span className="whitespace-nowrap">{t(`ตอบเร็วๆ ${round.questions.length} ข้อ`, `${round.questions.length} quick picks`)}</span>
                  </>
                )}
              </motion.p>
            </AnimatePresence>
          </MochiSays>
        </div>
      )}

      {shown === 'intro' && <Intro round={round} answered={answeredCount(answers, round.questions)} onStart={() => start(Math.max(0, firstOpen(answers, round.questions)))} />}
      {shown === 'quiz' && (
        <Quiz
          round={playing}
          step={step}
          onStep={setStep}
          onFinish={() => {
            setFresh(true)
            setView('result')
          }}
        />
      )}
      {shown === 'result' && <TuneResult round={fresh ? playing : round} now={now} fresh={fresh} onReplay={() => start(0)} />}
    </div>
  )
}

/** Mochi says hi and explains in one breath; one button starts (or carries on from the first open question). */
function Intro({ round, answered, onStart }: { round: WaveRound; answered: number; onStart: () => void }) {
  const reduce = useReducedMotion()
  const total = round.questions.length
  // carrying on adds the progress bar, so the peek gives up its third row to keep the button above the tab bar
  const peek = round.questions.slice(0, answered > 0 ? 2 : 3)
  // short screens (under 700px, e.g. 320x640) keep one row, or none beside the progress bar, so Start is on the first screen
  const short = '[@media(max-height:700px)]:hidden'
  return (
    <Zone tone="lavender" icon={<ArrowLeftRight size={20} strokeWidth={2.4} />} title={t(`รอบที่ ${round.number}`, `Round ${round.number}`)}>
      <h3 className="font-display text-[1.375rem] leading-snug font-semibold text-ink sm:text-2xl">{t('อันไหนใช่เรามากกว่า?', "Which one's more you?")}</h3>
      <p className="mt-1 text-[15px] text-ink-soft [@media(max-height:700px)]:text-sm">
        {t(
          'เลือกระหว่างสองอย่าง ไม่มีถูกไม่มีผิด โมชิจะเอาไปเทียบกับเพื่อนๆ ให้เห็นว่าเราจูนตรงกับใคร และจับคู่คนคลื่นเดียวกันได้แม่นขึ้น',
          "Pick between two things. No right or wrong. Mochi compares your picks with everyone's to show who you line up with and match you more closely",
        )}
      </p>

      {/* a taste of this round: the quiz's two cards in miniature, this on the left, that on the right */}
      <ul aria-hidden className={`mt-4 space-y-2 [@media(max-height:700px)]:mt-3 ${answered > 0 ? short : ''}`}>
        {peek.map((q, n) => (
          <motion.li
            key={q.id}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring.soft, delay: 0.1 + n * 0.07 }}
            // so Start clears the tab bar (iPhone safe areas too): up to 54rem tall the last row goes (three end Start at
            // y 711 Thai / 736 English at 812 tall); English's 4-line intro also drops the second up to 47.5rem
            // (360x740); under 700px one row
            className={`relative grid grid-cols-2 gap-2 ${n > 0 && n === peek.length - 1 ? '[@media(max-height:54rem)]:hidden' : ''} ${n === 1 ? '[&:lang(en)]:[@media(max-height:47.5rem)]:hidden' : ''} ${n > 0 ? short : ''}`}
          >
            {([0, 1] as const).map((c) => (
              <span
                key={c}
                className={`flex min-h-[4.25rem] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-center shadow-[inset_0_-3px_0_rgb(59_38_34/0.06)] ${
                  c === 0 ? 'bg-peach-light pr-5 pl-2' : 'bg-sky-light pr-2 pl-5'
                }`}
              >
                <span className="text-2xl leading-none">{sideIcon(q.id, c)}</span>
                <span className="max-w-full text-sm leading-snug font-semibold break-words text-ink">{sideLabel(q, c)}</span>
              </span>
            ))}
            <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-lavender font-display text-xs font-semibold text-ink ring-[3px] ring-white">
              {t('หรือ', 'or')}
            </span>
          </motion.li>
        ))}
      </ul>

      {answered > 0 && (
        <div className="mt-4">
          <p className="mb-1.5 text-sm font-semibold text-ink-soft">{t(`ตอบไปแล้ว ${answered}/${total} ข้อ`, `${answered} of ${total} answered`)}</p>
          <div aria-hidden className="h-2.5 overflow-hidden rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]">
            <motion.div
              className="h-full origin-left rounded-full bg-linear-to-r from-lavender to-lavender-shade"
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: answered / total }}
              transition={{ ...spring.soft, delay: 0.2 }}
            />
          </div>
        </div>
      )}
      <Button size="lg" block onClick={onStart} className="mt-5 sm:mx-auto sm:flex sm:w-fit sm:min-w-64 [@media(max-height:700px)]:mt-4" icon={<Play size={18} strokeWidth={2.6} className="fill-current" aria-hidden />}>
        {answered > 0 ? t('ตอบต่อ', 'Keep going') : t('เริ่มเลย', "Let's go")}
      </Button>
      <p className="mt-2 text-center text-xs text-ink-faint">{t('เปลี่ยนคำตอบทีหลังได้เสมอ', 'You can change your picks anytime')}</p>
    </Zone>
  )
}

/** One question per screen inside the shared Wizard: its progress "3/8", Back, and Next once a side is picked. */
function Quiz({ round, step, onStep, onFinish }: { round: WaveRound; step: number; onStep: (n: number) => void; onFinish: () => void }) {
  const reduce = !!useReducedMotion()
  const answers = useMyWaveAnswers()
  const answerWave = useMoshi((s) => s.answerWave)
  const questions = round.questions
  const i = Math.min(Math.max(step, 0), questions.length - 1)
  const firstCard = useRef<HTMLButtonElement>(null)
  // a pick waits a beat (so the pressed card shows) before moving on; taps in between are ignored
  const moving = useRef<number | null>(null)
  // Back pressed during that beat (or leaving the page) cancels the move
  useEffect(
    () => () => {
      if (moving.current !== null) window.clearTimeout(moving.current)
      moving.current = null
    },
    [i],
  )

  // started from a button that's now gone: the first card takes the focus
  useEffect(() => {
    firstCard.current?.focus({ preventScroll: true })
  }, [])

  const pick = useCallback(
    (choice: WaveChoice) => {
      if (moving.current !== null) return
      const q = questions[i]
      answerWave(q.id, choice)
      moving.current = window.setTimeout(
        () => {
          moving.current = null
          if (i === questions.length - 1) onFinish()
          else onStep(i + 1)
        },
        reduce ? 120 : 320,
      )
    },
    [questions, i, answerWave, onFinish, onStep, reduce],
  )

  // 1 / ← picks the first side, 2 / → the second (not while typing, in a dialog or on another control)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const choice: WaveChoice | null = e.key === '1' || e.key === 'ArrowLeft' ? 0 : e.key === '2' || e.key === 'ArrowRight' ? 1 : null
      if (choice === null) return
      const el = e.target instanceof Element ? e.target : null
      if (el?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
      if (el?.closest('button, a, [role="button"]') && !el.closest('[data-wave-choice]')) return
      e.preventDefault()
      pick(choice)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [pick])

  const steps: WizardStep[] = questions.map((q, n) => ({
    key: q.id,
    // each side stays whole when the title wraps ("วางแผนก่อน หรือ / ไปแบบไม่วางแผน?", never "…หรือ ไป / แบบ…")
    title: (
      <>
        <span className="inline-block">{q.a}</span> {t('หรือ', 'or')} <span className="inline-block">{q.b}?</span>
      </>
    ),
    hint: (
      <>
        {t('แตะอันที่ใช่เรามากกว่า', "Tap the one that's more you")}
        <span className="hidden [@media(hover:hover)]:inline">{t(' หรือกด 1 / 2', ' or press 1 / 2')}</span>
      </>
    ),
    valid: answers[q.id] !== undefined,
    content: <ChoiceCards ref={n === i ? firstCard : undefined} question={q} picked={answers[q.id]} onPick={pick} />,
  }))

  return (
    <Zone tone="lavender">
      <Wizard steps={steps} step={i} onStep={onStep} onFinish={onFinish} finishLabel={t('ดูผล', 'See results')} placement="page" />
    </Zone>
  )
}
