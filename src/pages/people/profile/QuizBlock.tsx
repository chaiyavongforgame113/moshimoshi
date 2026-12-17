import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeftRight, ChevronRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { Section, ShowMore } from '@/components/ui'
import { useMyWaveAnswers, usePersonWaveAnswers } from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { User } from '@/lib/types'
import { agreement, answeredCount, QUIZ_MIN_COMMON, sideIcon, sideLabel } from '@/lib/waveQuiz'

const LAVENDER = { '--zone': MOCHI.lavender.base, '--zone-ink': MOCHI.lavender.ink, '--zone-shade': MOCHI.lavender.shade } as CSSProperties

/**
 * "จูนคลื่นตรงกัน 6/8": how our this-or-that picks line up, with the ones we agree on folding
 * open underneath. Only with at least QUIZ_MIN_COMMON questions in common; before I've played,
 * one soft link to /app/tune instead (the page's one main button stays "ทักแชท").
 */
export function QuizBlock({ user }: { user: User }) {
  const mine = useMyWaveAnswers()
  const theirs = usePersonWaveAnswers(user.id)
  const played = answeredCount(mine) > 0

  if (!played) {
    const theyPlayed = answeredCount(theirs) >= QUIZ_MIN_COMMON
    return (
      <Link
        to="/app/tune"
        className="card group mt-4 flex min-h-[4.5rem] items-center gap-3 p-3.5 transition-[scale,background-color] duration-150 ease-squish hover:bg-cream active:scale-[0.98]"
      >
        <span aria-hidden className="zone-icon size-12 rounded-[1.125rem]" style={LAVENDER}>
          <ArrowLeftRight size={22} strokeWidth={2.4} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[1.0625rem] font-semibold text-ink">{t('เล่นจูนคลื่น', 'Play this or that')}</span>
          <span className="block text-sm text-ink-soft">
            {theyPlayed
              ? t(`${user.name}เล่นแล้ว ลองเล่นดูว่าเราจูนตรงกันกี่ข้อ`, `${user.name} has played. See how many you pick the same`)
              : t('ตอบเร็วๆ 8 ข้อ แล้วดูว่าจูนตรงกับใครบ้าง', '8 quick picks, then see who you line up with')}
          </span>
        </span>
        <ChevronRight size={20} strokeWidth={2.4} aria-hidden className="shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5" />
      </Link>
    )
  }

  const fit = agreement(mine, theirs)
  if (fit.common < QUIZ_MIN_COMMON) return null

  return (
    <Section tone="lavender" icon={<ArrowLeftRight size={20} strokeWidth={2.4} />} title={t('จูนคลื่น', 'This or that')}>
      <div className="tile flex items-center justify-between gap-3 p-4">
        <p className="font-display text-xl leading-snug font-semibold text-ink">
          {t('จูนคลื่นตรงกัน ', 'You match on ')}
          <span className="tabular-nums">
            {fit.same}/{fit.common}
          </span>
          {t(' ข้อ', '')}
        </p>
        <Dots same={fit.same} common={fit.common} />
      </div>

      {fit.same > 0 ? (
        <>
          <h3 className="mt-4 mb-2 text-sm font-semibold text-ink-soft">{t('ข้อที่เลือกเหมือนกัน', 'Where you picked the same side')}</h3>
          <ShowMore
            items={fit.agreed}
            initial={3}
            getKey={({ question }) => question.id}
            listClassName="-my-2.5 divide-y divide-line/70 sm:my-0 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:divide-y-0"
            render={({ question, choice }) => (
              <div className="flex h-full min-h-14 items-center gap-3 py-2.5">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-[1rem] bg-lavender-light text-xl">
                  {sideIcon(question.id, choice)}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold break-words text-ink">{sideLabel(question, choice)}</span>
                  <span className="block text-xs break-words text-ink-soft">
                    {t(`มากกว่า${sideLabel(question, choice === 0 ? 1 : 0)}`, `over ${sideLabel(question, choice === 0 ? 1 : 0)}`)}
                  </span>
                </span>
              </div>
            )}
          />
        </>
      ) : (
        <p className="mt-3 text-center text-ink-soft">
          {t('ยังไม่ตรงกันสักข้อ ต่างกันแบบนี้ก็มีเรื่องให้คุยเยอะดีนะ', 'Not one the same yet. Opposites make for plenty to talk about')}
        </p>
      )}
    </Section>
  )
}

/** One dot per question in common, filled where we agree (the numbers beside say it for screen readers). */
function Dots({ same, common }: { same: number; common: number }) {
  const reduce = useReducedMotion()
  if (common > 16) return null
  return (
    <span aria-hidden className="grid shrink-0 grid-cols-4 gap-1.5">
      {Array.from({ length: common }, (_, i) => (
        <motion.span
          key={i}
          initial={reduce ? false : { scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ ...spring.bouncy, delay: 0.1 + i * 0.05 }}
          className={`size-3 rounded-full ${i < same ? 'bg-lavender shadow-[inset_0_-1.5px_0_rgb(59_38_34/0.15)]' : 'bg-cream-3'}`}
        />
      ))}
    </span>
  )
}
