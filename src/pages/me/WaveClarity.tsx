import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Radio, Sparkles, Users } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { Avatar, Button, ButtonLink, Section } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import { toneVars } from './bubble'
import type { EditKind } from './EditSheets'
import { useWave, type WaveProgress } from './wave'

/**
 * "คลื่นชัดขึ้น": how much of my wave is filled in (a squishy bar, no percentages), and the
 * one next thing to add, with one button that opens the right sheet. All done: a small happy state.
 */
export function WaveClarity({ onEdit }: { onEdit: (kind: EditKind, step?: number) => void }) {
  const me = useMoshi((s) => s.me)
  const wave = useWave()
  const navigate = useNavigate()
  const reduce = !!useReducedMotion()
  const { next } = wave
  const clear = !next
  const left = wave.total - wave.done

  // the last piece was just saved in a sheet: its button is gone, so the focus lands on the good news
  const happy = useRef<HTMLHeadingElement>(null)
  const wasClear = useRef(clear)
  useEffect(() => {
    const became = clear && !wasClear.current
    wasClear.current = clear
    if (!became) return
    const id = requestAnimationFrame(() => {
      const active = document.activeElement
      if (!active || active === document.body || active.closest('[role="dialog"]')) happy.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(id)
  }, [clear])

  const go = () => {
    if (!next) return
    const to = next.item.open(wave.context)
    if ('to' in to) navigate(to.to)
    else onEdit(to.sheet, to.step)
  }

  return (
    <Section
      tone="lavender"
      icon={<Radio size={20} strokeWidth={2.4} />}
      title={t('คลื่นชัดขึ้น', 'Clearer wave')}
      note={clear ? undefined : t('ยิ่งเล่าเรื่องของเรา ยิ่งเจอคนคลื่นเดียวกันง่าย', 'The more you share, the easier your people find you')}
    >
      <WaveBar wave={wave} reduce={reduce} />

      {next ? (
        <>
            <p aria-live="polite" className="mt-3 font-display text-[1.0625rem] leading-snug font-semibold text-ink">
              {left === 1 ? t('อีกอย่างเดียว คลื่นจะชัดขึ้น', 'Just one more thing for a clearer wave') : t(`อีก ${left} อย่าง คลื่นจะชัดขึ้น`, `${left} more things for a clearer wave`)}
            </p>
            <div className="tile mt-3 flex items-start gap-3 p-4">
              <span aria-hidden className="zone-icon size-12 rounded-[1.125rem]" style={toneVars(next.item.tone)}>
                <next.item.Icon size={22} strokeWidth={2.4} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-ink-soft">
                  {t('ขั้นต่อไป', 'Next up')} · {next.item.name()}
                  {next.item.need > 1 && <span className="tabular-nums"> ({Math.min(next.have, next.item.need)}/{next.item.need})</span>}
                </p>
                <p className="mt-0.5 text-[0.9375rem] text-ink">{next.item.why()}</p>
              </div>
            </div>
            {/* one element for every piece, so the focus comes back to it when a sheet closes */}
            <Button onClick={go} size="lg" iconRight={<ArrowRight size={20} strokeWidth={2.4} className="shrink-0" aria-hidden />} className="mt-3 w-full min-w-0 md:w-auto">
              <span className="min-w-0 leading-tight whitespace-normal text-balance">{next.item.cta(next.left)}</span>
            </Button>
        </>
      ) : (
        <>
        <div className="tile mt-3 flex items-center gap-3 p-4">
          <motion.span
            className="relative shrink-0"
            initial={reduce ? false : { scale: 0.6, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={spring.bouncy}
          >
            <Avatar color={me.color} size={56} face="happy" />
            <span aria-hidden className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-butter ring-2 ring-white">
              <Sparkles size={13} strokeWidth={2.6} />
            </span>
          </motion.span>
          <div className="min-w-0">
            <h3 ref={happy} tabIndex={-1} className="font-display text-[1.0625rem] leading-snug font-semibold text-ink focus:outline-none">
              {t('คลื่นของเราชัดแจ๋วแล้ว!', 'Your wave is crystal clear!')}
            </h3>
            <p className="text-sm text-ink-soft">
              {t('ข้อมูลครบแล้ว คนที่คลื่นตรงกันจะเจอเราได้ง่ายขึ้น', "Everything's filled in, so people on your wavelength can find you easily")}
            </p>
          </div>
        </div>
        {/* under the good news with its words always showing (a bare icon in the title band said too little on phones) */}
        <ButtonLink to="/app/people" variant="secondary" icon={<Users size={18} strokeWidth={2.4} aria-hidden />} className="mt-3 w-full md:w-auto">
          {t('ดูคนคลื่นเดียวกัน', 'See my people')}
        </ButtonLink>
        </>
      )}
    </Section>
  )
}

/** One squishy segment per piece, each in its own color, in a soft pressed track; a half-done piece fills halfway, the next one breathes. */
function WaveBar({ wave, reduce }: { wave: WaveProgress; reduce: boolean }) {
  return (
    <div
      role="progressbar"
      aria-label={t('ความชัดของคลื่น', 'How clear my wave is')}
      aria-valuemin={0}
      aria-valuemax={wave.total}
      aria-valuenow={wave.done}
      aria-valuetext={t(`ครบแล้ว ${wave.done} จาก ${wave.total} อย่าง`, `${wave.done} of ${wave.total} filled in`)}
      className="flex h-4 items-center gap-1.5"
    >
      {wave.items.map((s) => {
        const p = MOCHI[s.item.tone]
        const isNext = s === wave.next
        const fill = Math.min(1, s.have / s.item.need)
        return (
          <motion.span
            key={s.item.key}
            className="relative block h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]"
            initial={false}
            animate={isNext && !reduce ? { scaleY: [1, 1.35, 1], transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } } : { scaleY: 1, transition: spring.bouncy }}
          >
            <motion.span
              className="absolute inset-0 origin-left rounded-full"
              style={{ background: `linear-gradient(90deg, ${p.base}, ${p.shade})` }}
              initial={false}
              animate={{ scaleX: fill }}
              transition={reduce ? { duration: 0 } : spring.bouncy}
            />
            {fill > 0 && <span className="absolute inset-x-1.5 top-[2px] h-[3px] rounded-full bg-white/60" />}
          </motion.span>
        )
      })}
    </div>
  )
}
