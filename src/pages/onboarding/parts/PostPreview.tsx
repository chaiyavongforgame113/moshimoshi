import { animate, AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown, Clock3, MapPin, Megaphone, PencilLine, RotateCcw, Wifi } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { Zone } from '@/components/ui'
import { known, L, t, texts } from '@/lib/i18n'
import { ease, spring } from '@/lib/motion'
import type { Room } from '@/lib/types'
import {
  buildIntent,
  editPost,
  postEditOf,
  POST_TEXT_MAX,
  suggestedIntent,
  tidyPostText,
  type Draft,
  type IntentDraft,
  type PostWhen,
  type UpdateDraft,
} from '../model'

const WHEN_OPTIONS: PostWhen[] = ['tonight', 'weekend', 'anytime']
// short, so each fits its half-width pill on one line at 360–430px (the same words as the invite composer)
const WHEN_LABEL = texts({
  tonight: L('คืนนี้', 'Tonight'),
  weekend: L('สุดสัปดาห์', 'Weekend'),
  anytime: L('เมื่อไหร่ก็ได้', 'Anytime'),
})

/** the count shows once they're this close to the limit */
const NEAR = 20

interface PostPreviewProps {
  draft: Draft
  update: UpdateDraft
  province: string
  rooms: Room[]
}

/**
 * The board post the chosen "มาที่นี่เพื่อ…" turns into, editable right here: the words (Mochi's
 * sentence until they type their own; cleared means Mochi's again), when, and online or in person.
 * What they change is kept in the draft per template, so it survives Back, Next and a language switch.
 */
export function PostPreview({ draft, update, province, rooms }: PostPreviewProps) {
  const suggested = suggestedIntent(draft, province, rooms)
  const post = buildIntent(draft, province, rooms)
  if (!suggested || !post) return null
  return <PostCard suggested={suggested.text} post={post} typed={postEditOf(draft).text} update={update} province={province} />
}

interface PostCardProps {
  /** น้องโมชิ's sentence */
  suggested: string
  /** the post as it will go up */
  post: IntentDraft
  /** what they typed, if anything (may be blank while they're mid-edit) */
  typed: string | undefined
  update: UpdateDraft
  province: string
}

function PostCard({ suggested, post, typed, update, province }: PostCardProps) {
  const reduce = useReducedMotion()
  const id = useId()
  const titleId = `${id}-title`
  const hintId = `${id}-hint`
  const countId = `${id}-count`
  const field = useRef<HTMLTextAreaElement>(null)
  const bubble = useRef<HTMLDivElement>(null)

  const value = typed ?? suggested
  const own = typed !== undefined && !!tidyPostText(typed) && tidyPostText(typed) !== suggested
  const near = value.length >= POST_TEXT_MAX - NEAR

  // grow with the words: one line to three, then it scrolls (max-height caps it)
  useLayoutEffect(() => fit(field.current), [value])
  useEffect(() => {
    const el = field.current
    if (!el || typeof ResizeObserver === 'undefined') return
    let width = el.clientWidth
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return
      width = el.clientWidth
      fit(el)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // a soft blink when Mochi rewrites the line (another topic or card), never while they type
  const shown = typed === undefined ? suggested : null
  const lastShown = useRef(shown)
  useEffect(() => {
    if (lastShown.current === shown) return
    const was = lastShown.current
    lastShown.current = shown
    if (shown === null || was === null || reduce || !bubble.current) return
    void animate(bubble.current, { opacity: [0.35, 1], y: [4, 0] }, { duration: 0.34, ease: ease.out })
  }, [shown, reduce])

  const setText = (text: string | undefined) => update(editPost({ text }))
  const reset = (e: MouseEvent<HTMLButtonElement>) => {
    setText(undefined)
    // keyboard users land back in the text (the button goes away); a tap shouldn't pop the keyboard
    if (e.detail === 0) field.current?.focus()
  }

  const place = post.province ?? province
  const placeLabel = t(`เจอกันที่${place}`, `Meet in ${known(place)}`)

  return (
    // an invite is a butter zone (MASTER: invites, highlights): icon bubble, title, then the post itself
    <Zone tone="butter" id={titleId} icon={<Megaphone size={20} strokeWidth={2.4} />} title={t('โมชิจะโพสต์ชวนเพื่อนให้แบบนี้', "I'll post this to invite friends")}>
      {/* the words: a chat bubble that is the text field itself (a well in the zone) */}
      <div
        ref={bubble}
        className="group relative rounded-[1.25rem] rounded-bl-md bg-white ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] transition-shadow focus-within:ring-[3px] focus-within:ring-focus"
      >
        <textarea
          ref={field}
          rows={1}
          value={value}
          maxLength={POST_TEXT_MAX}
          placeholder={suggested}
          enterKeyHint="done"
          aria-labelledby={titleId}
          aria-describedby={`${hintId} ${countId}`}
          onChange={(e) => {
            // typed back to exactly Mochi's sentence: no edit, so it follows the topic again
            const v = e.target.value.replace(/[\r\n]+/g, ' ')
            setText(v === suggested ? undefined : v)
          }}
          onKeyDown={(e) => {
            // one line: Enter means "done", never a new line (and never mid-IME composition)
            if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.keyCode === 229) return
            e.preventDefault()
            if (!e.shiftKey) e.currentTarget.blur()
          }}
          // cleared it all, or left Mochi's sentence as it was (give or take spaces): no edit, so
          // Mochi's line comes back and keeps following the topic
          onBlur={() => {
            if (typed === undefined) return
            const v = tidyPostText(typed)
            if (!v || v === suggested) setText(undefined)
          }}
          className="block max-h-[6.25rem] w-full resize-none rounded-[inherit] bg-transparent py-3 pr-11 pl-4 text-base leading-normal [overflow-wrap:anywhere] text-ink outline-none placeholder:text-ink-faint"
        />
        <PencilLine
          size={17}
          className="pointer-events-none absolute top-3.5 right-4 text-ink-soft transition-opacity group-focus-within:opacity-0"
          aria-hidden
        />
      </div>

      <div className="mt-1 flex min-h-9 items-center justify-between gap-3">
        <AnimatePresence mode="wait" initial={false}>
          {own ? (
            <motion.button
              key="reset"
              type="button"
              onClick={reset}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={spring.soft}
              className="relative inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-ink-soft transition-colors after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] hover:bg-ink/5 hover:text-ink"
            >
              <RotateCcw size={13} strokeWidth={2.4} aria-hidden />
              {t('ใช้ข้อความที่โมชิเขียนให้', "Use Mochi's line")}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              id={hintId}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={spring.soft}
              className="inline-flex items-center gap-1.5 px-2.5 text-xs text-ink-soft"
            >
              <PencilLine size={13} aria-hidden />
              {t('แตะเพื่อแก้ข้อความได้เลย', 'Tap the text to edit it')}
            </motion.p>
          )}
        </AnimatePresence>
        <span id={countId} className={near ? 'shrink-0 pr-1 text-xs font-semibold text-ink tabular-nums' : 'sr-only'}>
          <span className="sr-only">{t('จำนวนตัวอักษร ', 'Characters ')}</span>
          {value.length}/{POST_TEXT_MAX}
        </span>
      </div>

      {/* when and where: two equal pills, side by side (stacked on a 320px phone, so each reads on one line) */}
      <div role="group" aria-label={t('เวลาและที่นัด', 'When and where')} className="mt-1 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        <ChipSelect
          icon={<Clock3 size={16} strokeWidth={2.4} className="shrink-0" aria-hidden />}
          label={t('ช่วงเวลา', 'When')}
          value={post.when as PostWhen}
          options={WHEN_OPTIONS.map((w) => ({ value: w, label: WHEN_LABEL[w] }))}
          onChange={(when) => update(editPost({ when }))}
        />
        <ChipSelect
          icon={post.mode === 'online' ? <Wifi size={16} strokeWidth={2.4} className="shrink-0" aria-hidden /> : <MapPin size={16} strokeWidth={2.4} className="shrink-0" aria-hidden />}
          label={t('ออนไลน์หรือเจอตัว', 'Online or in person')}
          value={post.mode}
          options={[
            { value: 'online', label: t('ออนไลน์', 'Online') },
            // the pin already says "meet in", so the pill shows just the province (the picker keeps the full words)
            { value: 'offline', label: placeLabel, short: known(place) },
          ]}
          onChange={(mode) => update(editPost({ mode }))}
        />
      </div>
    </Zone>
  )
}

function fit(el: HTMLTextAreaElement | null) {
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}

interface ChipSelectProps<V extends string> {
  icon: ReactNode
  /** what the choice is about, for screen readers */
  label: string
  value: V
  /** `short`: what the pill shows when the full label would not fit it */
  options: { value: V; label: string; short?: string }[]
  onChange: (value: V) => void
}

/**
 * A small pill that shows the current choice and opens the device's own picker (an invisible
 * native select over the pill: the iOS wheel / Android sheet, keyboard and screen readers for free).
 */
function ChipSelect<V extends string>({ icon, label, value, options, onChange }: ChipSelectProps<V>) {
  const picked = options.find((o) => o.value === value)
  const current = picked?.short ?? picked?.label ?? ''
  return (
    <span className="relative inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-full bg-white py-1.5 pr-3 pl-3.5 text-sm font-semibold text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70 transition-[scale,background-color] duration-150 ease-squish hover:bg-cream has-[select:active]:scale-95 has-[select:focus-visible]:outline-3 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-focus">
      {icon}
      {/* wraps to a second line on a narrow phone, so the choice always reads in full */}
      <span className="min-w-0 flex-1 leading-[1.3] text-balance">{current}</span>
      <ChevronDown size={15} strokeWidth={2.4} className="shrink-0 text-ink-soft" aria-hidden />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as V)}
        // 16px so iOS doesn't zoom in; the whole 44px pill is the tap area
        className="absolute inset-0 w-full cursor-pointer appearance-none rounded-full text-base opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </span>
  )
}
