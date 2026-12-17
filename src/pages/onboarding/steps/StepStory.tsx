import { motion, useReducedMotion } from 'motion/react'
import { Check } from 'lucide-react'
import { t } from '@/lib/i18n'
import { fadeUp, spring } from '@/lib/motion'
import { BIO_MAX, STORY_MIN, textLength, type StepProps } from '../model'
import { storyQuestion } from '../options'

/** A free-form profile intro. Optional prompt cards can be added from the profile. */
export function StepStory({ draft, update }: StepProps) {
  const reduce = useReducedMotion()
  const len = textLength(draft.bio)
  const remaining = STORY_MIN - len
  const maxLength = Math.max(BIO_MAX, draft.bio.length)

  return (
    // a notepad that fills the screen down to the action bar
    <motion.section variants={fadeUp} className="card flex min-h-60 flex-1 flex-col p-4 transition-shadow focus-within:ring-[3px] focus-within:ring-focus sm:p-5">
      <textarea
        aria-label={storyQuestion()}
        aria-describedby="ob-story-count"
        rows={4}
        value={draft.bio}
        maxLength={maxLength}
        onChange={(event) => update({ bio: event.target.value })}
        placeholder={t('เขียนคำตอบของเธอตรงนี้…', 'Write your answer here…')}
        className="block min-h-32 w-full flex-1 resize-none bg-transparent text-base leading-8 text-ink outline-none placeholder:text-ink-faint"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0, transparent calc(2rem - 1px), var(--color-line) calc(2rem - 1px), var(--color-line) 2rem)',
          backgroundAttachment: 'local',
        }}
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="relative h-2.5 min-w-16 flex-1 overflow-hidden rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]" aria-hidden>
          <motion.span
            className={`absolute inset-0 rounded-full transition-colors duration-300 ${remaining <= 0 ? 'bg-mint-shade' : 'bg-linear-to-r from-peach to-coral'}`}
            initial={false}
            animate={{ x: `${Math.min(100, (len / STORY_MIN) * 100) - 100}%` }}
            transition={reduce ? { duration: 0 } : spring.soft}
          />
        </span>
        <span id="ob-story-count" className="flex shrink-0 items-center gap-1 text-xs font-semibold text-ink-soft">
          {remaining <= 0 ? (
            <>
              <Check size={13} strokeWidth={3} className="text-success" aria-hidden /> {t('กำลังดี', 'Just right')}
            </>
          ) : len ? (
            t(`อีก ${remaining} ตัวอักษร`, `${remaining} more ${remaining === 1 ? 'character' : 'characters'}`)
          ) : (
            t(`อย่างน้อย ${STORY_MIN} ตัวอักษร`, `At least ${STORY_MIN} characters`)
          )}
          <span className="text-ink-faint tabular-nums">· {draft.bio.length}/{maxLength}</span>
        </span>
      </div>
    </motion.section>
  )
}
