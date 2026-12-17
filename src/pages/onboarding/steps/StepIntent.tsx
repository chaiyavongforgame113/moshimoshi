import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown, ListChecks } from 'lucide-react'
import { useRef } from 'react'
import { useRooms } from '@/data/hooks'
import { useMediaQuery } from '@/lib/hooks'
import { t } from '@/lib/i18n'
import { fadeUp, spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { IntentTemplate } from '@/lib/types'
import { intentChoices, type StepProps } from '../model'
import { INTENT_TEMPLATES, TEMPLATE_BY_ID } from '../options'
import { ChoiceGrid } from '../parts/ChoiceGrid'
import { PostPreview } from '../parts/PostPreview'

/** "คุยเรื่อง…" asks its topic (and shows its post) on the next screen */
const hasPostHere = (tpl: IntentTemplate | null) => !!tpl && tpl !== 'talk'

/**
 * 6 · what brings them here: pick any number of goals and choose one for the first invite.
 */
export function StepIntent({ draft, update }: StepProps) {
  const province = useMoshi((s) => s.me.province)
  const rooms = useRooms()
  const reduce = useReducedMotion()
  // the hint line under each goal shows once the tiles are roomy (from 640px); phones keep one idea per tile
  const roomy = useMediaQuery('(min-width: 640px)')
  const choices = intentChoices(draft)
  const postBox = useRef<HTMLDivElement>(null)
  // set when a tap reveals the post, so it slides into view once it has opened (not when coming back to this screen)
  const revealed = useRef(false)

  const showPost = () => postBox.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  const revealPost = (next: IntentTemplate | null) => {
    const reveals = !hasPostHere(draft.intent) && hasPostHere(next)
    if (!reveals) return
    // reduced motion: it appears at once, so bring it into view after this render
    if (reduce) requestAnimationFrame(() => requestAnimationFrame(showPost))
    else revealed.current = true
  }
  const toggle = (tpl: IntentTemplate) => {
    const nextChoices = choices.includes(tpl) ? choices.filter((value) => value !== tpl) : [...choices, tpl]
    const intent = draft.intent && nextChoices.includes(draft.intent) ? draft.intent : (nextChoices[0] ?? null)
    update({ intents: nextChoices, intent })
    revealPost(intent)
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      {/* stays put after the first pick (the bubble's helper line makes way for Mochi's reply) */}
      <motion.p variants={fadeUp} className="-mb-1 flex justify-center">
        <span className="inline-flex min-h-9 items-center gap-1.5 rounded-[1.125rem] bg-white px-3.5 py-1.5 text-xs font-semibold text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70">
          <ListChecks size={14} strokeWidth={2.4} className="shrink-0 text-ink-soft" aria-hidden />
          {t('เลือกได้หลายอย่าง', 'Pick all that apply')}
        </span>
      </motion.p>
      <ChoiceGrid
        label={t('มาที่นี่เพื่อ', 'Here for')}
        choices={INTENT_TEMPLATES.map((tpl) => ({
          value: tpl.id,
          label: tpl.label,
          icon: <tpl.Icon size={20} strokeWidth={2.3} />,
          color: tpl.color,
          hint: roomy ? tpl.hint : undefined,
        }))}
        selected={choices}
        onToggle={(value) => toggle(value as IntentTemplate)}
      />

      {choices.length > 1 && (
        <motion.label variants={fadeUp} className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
          <span className="px-2">{t('ใช้หัวข้อนี้สำหรับคำชวนแรก', 'Use this for your first invite')}</span>
          <span className="relative">
            <select
              className="h-12 w-full cursor-pointer appearance-none rounded-full bg-white pr-12 pl-5 font-display text-base font-semibold text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] outline-none focus-visible:ring-[3px] focus-visible:ring-focus"
              value={draft.intent ?? ''}
              onChange={(event) => {
                const intent = choices.find((choice) => choice === event.target.value)
                if (!intent) return
                update({ intent })
                revealPost(intent)
              }}
            >
              {choices.map((choice) => <option key={choice} value={choice}>{TEMPLATE_BY_ID[choice].label}</option>)}
            </select>
            <ChevronDown size={18} strokeWidth={2.4} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          </span>
        </motion.label>
      )}

      <AnimatePresence initial={false}>
        {hasPostHere(draft.intent) && (
          <motion.div
            key="post"
            ref={postBox}
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={spring.soft}
            onAnimationComplete={() => {
              if (!revealed.current) return
              revealed.current = false
              showPost() // clear of the bottom action bar on phones (scroll-margin)
            }}
            className="scroll-mb-[calc(7rem+env(safe-area-inset-bottom))] overflow-hidden"
          >
            <PostPreview draft={draft} update={update} province={province} rooms={rooms} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
