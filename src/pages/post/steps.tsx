import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'
import {
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  InfinityIcon,
  Lock,
  MapPin,
  Minus,
  MoonStar,
  Plus,
  RotateCcw,
  UserPlus,
  WandSparkles,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { IconButton, OwnOption } from '@/components/ui'
import { OWN_TAG_MAX, ownTagId } from '@/data/tags'
import { MOCHI } from '@/lib/colors'
import { known, t } from '@/lib/i18n'
import { pop, spring, stagger } from '@/lib/motion'
import type { IntentTemplate, IntentWhen, MochiColor } from '@/lib/types'
import { OptionTile, PickChip, fieldClass, oddSpan, toneVars } from './bits'
import { langOf, SLOTS_MAX, TEXT_MAX, todayISO, type Draft } from './draft'
import { LANGS, PROVINCES, TEMPLATE_BY_KEY, TEMPLATES } from './templates'

type Patch = (p: Partial<Draft>) => void

/** a part that shows up under an answer: fades and slides in (transform and opacity only) */
const reveal = {
  initial: { opacity: 0, y: -6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6, transition: { duration: 0.12 } },
  transition: spring.soft,
}

/** A small label over one part of a step. */
function Part({ label, children, className = '' }: { label: ReactNode; children: ReactNode; className?: string }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className={className}>
      <p id={id} className="mb-2.5 font-display text-base font-semibold text-ink">
        {label}
      </p>
      {children}
    </div>
  )
}

// ------------------------------------------------------------------ 1. อยากทำอะไร?
const card: Variants = { ...pop, tap: { scale: 0.96 }, hover: { y: -3 } }
const cardIcon: Variants = { tap: { rotate: -12, scale: 1.12 }, hover: { rotate: 8 } }

/** The 8 templates as an equal grid of colourful cards; picking one moves on. */
export function TemplatePick({ value, onPick }: { value: IntentTemplate | null; onPick: (k: IntentTemplate) => void }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      role="group"
      aria-label={t('แบบที่อยากชวน', 'Kind of invite')}
      variants={stagger(0.04)}
      initial={reduce ? false : 'hidden'}
      animate="show"
      className="grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-4"
    >
      {TEMPLATES.map((x) => {
        const on = value === x.key
        const p = MOCHI[x.color]
        return (
          <motion.button
            key={x.key}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(x.key)}
            variants={card}
            whileHover={reduce ? undefined : 'hover'}
            whileTap={reduce ? undefined : 'tap'}
            transition={spring.bouncy}
            className="relative flex h-full min-w-0 flex-col items-center gap-1.5 rounded-xl px-3 pt-3.5 pb-3 text-center"
            style={{
              background: p.light,
              // selected wears the wizard's one "picked" look (butter ring and check, as OptionTile); the card keeps its tint
              boxShadow: on ? `0 0 0 2.5px var(--color-butter-shade), inset 0 -3px 0 ${p.shade}` : 'inset 0 -3px 0 rgb(59 38 34 / 0.06), inset 0 1.5px 0 rgb(255 255 255 / 0.8)',
            }}
          >
            <motion.span aria-hidden variants={cardIcon} transition={spring.bouncy} className="zone-icon mb-0.5 size-11" style={toneVars(x.color)}>
              <x.Icon size={22} strokeWidth={2.3} />
            </motion.span>
            <span className="font-display text-base leading-snug font-semibold text-balance wrap-break-word text-ink">{x.label}</span>
            <span className="line-clamp-3 text-xs leading-snug text-ink-soft">{x.hint}</span>
            <AnimatePresence>
              {on && (
                <motion.span
                  key="on"
                  aria-hidden
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={spring.bouncy}
                  className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-butter-shade text-ink ring-2 ring-white"
                >
                  <Check size={16} strokeWidth={3} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </motion.div>
  )
}

// ------------------------------------------------------------------ 2. (language posts) อยากฝึกภาษาอะไร?
/** Language posts ask what to practice (required, it's the post's topic) and what they can help with. */
export function LangPick({ draft, patch }: { draft: Draft; patch: Patch }) {
  const want = langOf(draft.want)
  const pickWant = (value: string, tagId: string) => {
    const same = !!value && !!langOf(value) && langOf(value)?.tag === langOf(draft.give)?.tag
    // can't swap a language for itself: what they "give" lets go
    patch({ want: value, tagId, ...(same ? { give: '' } : {}) })
  }
  return (
    <div className="flex flex-col gap-6">
      <LangGroup label={t('อยากฝึกภาษาอะไร', 'I want to practice')} value={draft.want} onChange={pickWant} />
      <LangGroup
        label={
          <>
            {t('ช่วยสอนภาษาอะไรได้', 'I can help with')} <span className="font-sans text-sm font-normal text-ink-soft">{t('(ไม่ใส่ก็ได้)', '(optional)')}</span>
          </>
        }
        value={draft.give}
        hide={want?.tag}
        onChange={(value) => patch({ give: value })}
      />
    </div>
  )
}

function LangGroup({ label, value, hide, onChange }: { label: ReactNode; value: string; hide?: string; onChange: (value: string, tagId: string) => void }) {
  const picked = langOf(value)
  // typed in "อื่นๆ" (or saved that way): shown as a picked chip of its own
  const own = value.trim() && !picked ? value.trim() : ''
  return (
    <Part label={label}>
      <div className={`grid grid-cols-2 gap-2.5 md:grid-cols-4 ${oddSpan}`}>
        {LANGS.filter((l) => l.tag !== hide).map((l) => {
          const on = picked?.tag === l.tag
          return (
            <PickChip key={l.tag} selected={on} color="sky" onClick={() => (on ? onChange('', '') : onChange(l.value, l.tag))} className="w-full">
              {known(l.value)}
            </PickChip>
          )
        })}
        {own && (
          <PickChip selected color="sky" onClick={() => onChange('', '')} className="w-full">
            <span className="min-w-0 truncate">{own}</span>
          </PickChip>
        )}
      </div>
      <div className="mt-2.5">
        <OwnOption
          label={t('อื่นๆ', 'Other')}
          name={t('พิมพ์ชื่อภาษาเอง', 'Type a language')}
          placeholder={t('เช่น ภาษาจีน', 'e.g. Chinese')}
          maxLength={OWN_TAG_MAX}
          className="w-full justify-center"
          onAdd={(text) => {
            const v = text.trim()
            const l = langOf(v)
            if (l) return void onChange(l.value, l.tag)
            const id = ownTagId(v)
            if (!id) return false
            onChange(v, id)
          }}
        />
      </div>
    </Part>
  )
}

// ------------------------------------------------------------------ 3. เมื่อไหร่?
type WhenKey = IntentWhen | 'now'

const whenOptions = (): { key: WhenKey; label: string; Icon: LucideIcon; tone: MochiColor }[] => [
  { key: 'now', label: t('ตอนนี้เลย', 'Right now'), Icon: Zap, tone: 'peach' },
  { key: 'tonight', label: t('คืนนี้', 'Tonight'), Icon: MoonStar, tone: 'lavender' },
  { key: 'weekend', label: t('สุดสัปดาห์', 'This weekend'), Icon: CalendarDays, tone: 'mint' },
  { key: 'anytime', label: t('เมื่อไหร่ก็ได้', 'Anytime'), Icon: InfinityIcon, tone: 'sky' },
  { key: 'dated', label: t('เลือกวัน', 'Pick a day'), Icon: CalendarClock, tone: 'pink' },
]

/** When, then online or in person (in person asks the province, the finest place ever shown). */
export function WhenPick({ draft, patch }: { draft: Draft; patch: Patch }) {
  const timeId = useId()
  const dateId = useId()
  const provId = useId()
  const current: WhenKey = draft.now ? 'now' : draft.when
  // touching "when" lets go of a saved time label (see Draft.keptWhenLabel)
  const pickWhen = (k: WhenKey) =>
    patch(k === 'now' ? { when: 'tonight', now: true, time: '', keptWhenLabel: undefined } : { when: k, now: false, keptWhenLabel: undefined })
  const modes: { key: Draft['mode']; label: string; sub: string; Icon: LucideIcon; color: MochiColor }[] = [
    { key: 'online', label: t('ออนไลน์', 'Online'), sub: t('แชท คุยเสียง เล่นด้วยกัน', 'Chat, voice, play together'), Icon: Wifi, color: 'mint' },
    { key: 'offline', label: t('เจอตัว', 'In person'), sub: t('ไปงาน หรือนัดเป็นกลุ่ม', 'Events or group meetups'), Icon: MapPin, color: 'peach' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div role="group" aria-label={t('เวลา', 'Time')} className="grid grid-cols-2 gap-2.5 [&>:last-child:nth-child(odd)]:col-span-2">
          {whenOptions().map((w) => (
            <OptionTile key={w.key} selected={current === w.key} onClick={() => pickWhen(w.key)} tone={w.tone} Icon={w.Icon} label={w.label} />
          ))}
        </div>
        {draft.keptWhenLabel && (
          <p className="mt-2.5 flex items-center gap-1.5 text-sm text-ink-soft">
            <CalendarClock size={15} aria-hidden className="shrink-0" /> {t(`ตอนนี้ตั้งไว้: ${known(draft.keptWhenLabel)}`, `Currently set: ${known(draft.keptWhenLabel)}`)}
          </p>
        )}

        <AnimatePresence initial={false}>
          {(current === 'tonight' || current === 'dated') && (
            <motion.div key="time" {...reveal}>
              <div className={`tile mt-3 grid items-end gap-3 p-3.5 ${current === 'dated' ? 'grid-cols-1 min-[400px]:grid-cols-2' : 'grid-cols-1'}`}>
                {current === 'dated' && (
                  <div className="min-w-0">
                    <label htmlFor={dateId} className="mb-1.5 block text-sm font-semibold text-ink">
                      {t('วันไหน', 'Which day')}
                    </label>
                    <input
                      id={dateId}
                      type="date"
                      min={todayISO()}
                      value={draft.date}
                      onChange={(e) => patch({ date: e.target.value, keptWhenLabel: undefined })}
                      className={fieldClass}
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <label htmlFor={timeId} className="mb-1.5 block text-sm font-semibold text-ink">
                    {t('ประมาณกี่โมง', 'Around what time')} <span className="font-normal text-ink-soft">{t('(ไม่ใส่ก็ได้)', '(optional)')}</span>
                  </label>
                  <input id={timeId} type="time" value={draft.time} onChange={(e) => patch({ time: e.target.value, keptWhenLabel: undefined })} className={fieldClass} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Part label={t('ออนไลน์ หรือเจอตัว?', 'Online or in person?')}>
        <div className="grid grid-cols-2 gap-2.5">
          {modes.map((m) => (
            <OptionTile key={m.key} stack selected={draft.mode === m.key} onClick={() => patch({ mode: m.key })} tone={m.color} Icon={m.Icon} label={m.label} sub={m.sub} />
          ))}
        </div>

        <AnimatePresence initial={false}>
          {draft.mode === 'offline' && (
            <motion.div key="prov" {...reveal}>
              <div className="tile mt-3 p-3.5">
                <label htmlFor={provId} className="mb-1.5 block text-sm font-semibold text-ink">
                  {t('จังหวัด', 'Province')}
                </label>
                <div className="relative">
                  <select id={provId} value={draft.province} onChange={(e) => patch({ province: e.target.value })} className={`${fieldClass} appearance-none pr-11`}>
                    {(PROVINCES.includes(draft.province) ? PROVINCES : [draft.province, ...PROVINCES]).map((p) => (
                      <option key={p} value={p}>
                        {known(p)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-soft" aria-hidden />
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
                  <Lock size={14} aria-hidden className="shrink-0" /> {t('แสดงแค่จังหวัด ไม่บอกที่อยู่ละเอียด', 'Only your province shows, never your exact address')}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Part>
    </div>
  )
}

// ------------------------------------------------------------------ 4. อยากบอกอะไรเพิ่มไหม
/** One line Mochi already wrote from the answers (editable), and the optional "ขาดอีกกี่คน". */
export function NotePick({ draft, patch, suggested }: { draft: Draft; patch: Patch; suggested: string }) {
  const id = useId()
  const countId = useId()
  const value = draft.textTouched ? draft.text : suggested
  const near = value.length >= TEXT_MAX - 10
  const tpl = draft.template ? TEMPLATE_BY_KEY[draft.template] : undefined
  const own = draft.textTouched && !!suggested && draft.text.trim() !== suggested

  return (
    <div className="flex flex-col gap-5">
      <div>
        <label htmlFor={id} className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
          <span aria-hidden className="zone-icon size-8 rounded-[0.75rem]" style={toneVars(own ? 'peach' : 'lavender')}>
            <WandSparkles size={16} strokeWidth={2.4} />
          </span>
          {own ? t('ข้อความของเรา', 'Your words') : t('โมชิเขียนไว้ให้แล้ว แก้ได้เลย', 'Mochi wrote this for you. Edit away')}
        </label>
        <input
          id={id}
          type="text"
          value={value}
          maxLength={TEXT_MAX}
          enterKeyHint="next"
          onChange={(e) => patch({ text: e.target.value, textTouched: true })}
          placeholder={tpl?.example}
          aria-describedby={countId}
          className={fieldClass}
        />
        <div className="mt-1 flex min-h-11 items-center justify-between gap-2">
          {own ? (
            <button
              type="button"
              onClick={() => patch({ text: '', textTouched: false })}
              className="-ml-2 inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink-soft transition-[scale,background-color] duration-150 ease-squish hover:bg-ink/5 hover:text-ink active:scale-95"
            >
              <RotateCcw size={15} aria-hidden className="shrink-0" /> <span className="truncate">{t('ใช้ประโยคที่โมชิเขียนให้', "Use Mochi's line")}</span>
            </button>
          ) : (
            <span />
          )}
          <span id={countId} className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs tabular-nums ${near ? 'bg-butter-light font-semibold text-ink' : 'text-ink-soft'}`}>
            <span className="sr-only">{t('จำนวนตัวอักษร ', 'Characters ')}</span>
            {value.length}/{TEXT_MAX}
          </span>
        </div>
      </div>

      <HostToggle draft={draft} patch={patch} />
    </div>
  )
}

/** "เปิดตี้ไว้แล้ว": the post says how many spots are still open. */
function HostToggle({ draft, patch }: { draft: Draft; patch: Patch }) {
  const reduce = useReducedMotion()
  const set = (n: number) => patch({ slots: Math.min(SLOTS_MAX, Math.max(1, n)) })
  return (
    <div className={`tile p-3 transition-[background-color] duration-200 ${draft.host ? 'bg-pink-light' : ''}`}>
      <button
        type="button"
        role="switch"
        aria-checked={draft.host}
        onClick={() => patch({ host: !draft.host })}
        className="flex min-h-12 w-full items-center gap-3 rounded-xl text-left outline-offset-4 transition-[scale] duration-150 ease-squish active:scale-[0.98]"
      >
        <span className="zone-icon" style={toneVars('pink')} aria-hidden>
          <UserPlus size={20} strokeWidth={2.4} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-base leading-snug font-semibold text-balance text-ink">{t('เปิดตี้ไว้แล้ว ยังขาดคน', 'Got a group, need a few more')}</span>
          <span className="block text-xs text-ink-soft">{t('ไม่ใส่ก็ได้นะ', 'Totally optional')}</span>
        </span>
        <span
          aria-hidden
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors duration-200 ${
            draft.host ? 'bg-success shadow-[inset_0_-2px_0_rgb(59_38_34/0.12)]' : 'bg-cream-3 shadow-[inset_0_2px_4px_rgb(201_120_90/0.18)] ring-[1.5px] ring-ink-faint ring-inset'
          }`}
        >
          <motion.span
            className="size-6 rounded-full bg-white shadow-[0_2px_4px_rgb(59_38_34/0.18),inset_0_-2px_0_rgb(201_120_90/0.12)]"
            initial={false}
            animate={{ x: draft.host ? 24 : 0 }}
            transition={reduce ? { duration: 0 } : spring.soft}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {draft.host && (
          <motion.div key="slots" {...reveal}>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-pink/60 pt-3">
              {/* 8rem basis: at 375 the words and the stepper share one row (wraps under 360) */}
              <div className="min-w-0 flex-[1_1_8rem]">
                <p className="font-display font-semibold text-ink">{t('ขาดอีกกี่คน?', 'How many more?')}</p>
                <p className="text-xs text-ink-soft">
                  {t('เพื่อนๆ จะเห็นว่า', 'People will see')}{' '}
                  <span className="inline-block">{t(`"ขาดอีก ${draft.slots} คน"`, `"${draft.slots} more ${draft.slots === 1 ? 'spot' : 'spots'} open"`)}</span>
                </p>
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-1.5">
                <IconButton label={t('ลดจำนวนคน', 'Fewer')} disabled={draft.slots <= 1} onClick={() => set(draft.slots - 1)}>
                  <Minus size={18} />
                </IconButton>
                <span className="w-8 text-center font-display text-2xl font-bold text-ink tabular-nums" aria-live="polite">
                  <motion.span key={draft.slots} className="inline-block" initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.bouncy}>
                    {draft.slots}
                  </motion.span>
                </span>
                <IconButton label={t('เพิ่มจำนวนคน', 'More')} disabled={draft.slots >= SLOTS_MAX} onClick={() => set(draft.slots + 1)}>
                  <Plus size={18} />
                </IconButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
