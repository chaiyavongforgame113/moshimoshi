import { motion } from 'motion/react'
import { SendHorizontal } from 'lucide-react'
import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react'
import { IconButton, OwnOption } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { pop, spring, stagger } from '@/lib/motion'
import type { Mood } from '@/lib/types'
import { MoodChip } from '../MoodChip'
import { MAX_TEXT, type ChipDef, type Dock as DockSpec } from './engine'

/**
 * The bottom of the chat: Mochi's quick replies in an even grid (never a sideways
 * row), "อื่นๆ" where the list is about the person, and a text box only where
 * the script invites typing.
 */
export const Dock = forwardRef<
  HTMLDivElement,
  {
    dock: DockSpec
    /** Mochi is still typing: hold the chips back until the line that leads to them lands */
    typing: boolean
    onChip: (key: string) => void
    onOwn: (kind: 'mood' | 'topic', text: string) => void
    onText: (text: string) => void
    /** changes whenever the step does, so the chips pop in again */
    stepKey: string
  }
>(function Dock({ dock, typing, onChip, onOwn, onText, stepKey }, ref) {
  const showChips = !typing && (dock.chips.length > 0 || !!dock.own)
  const showAside = !typing && !!dock.aside
  if (!showChips && !showAside && !dock.composer) return <div ref={ref} />
  // the five moods answer the same way as on the card: a 5-column row of mood bubbles
  const moods = dock.chips.length > 0 && dock.chips.every((c) => c.key.startsWith('mood:'))
  // an odd last reply takes the whole row, so the grid never ends half empty
  const odd = dock.chips.length % 2 === 1
  return (
    <div ref={ref} className="space-y-3">
      {showChips && (
        <motion.div
          key={stepKey}
          role="group"
          aria-label={t('ตอบโมชิ', 'Reply to Mochi')}
          initial="hidden"
          animate="show"
          variants={stagger(0.05)}
          className={`sm:mx-auto sm:max-w-lg ${moods ? 'grid grid-cols-5 items-start gap-x-1 gap-y-3' : 'grid grid-cols-2 gap-2'}`}
        >
          {dock.chips.map((c, i) =>
            moods ? (
              <MoodChip key={c.key} mood={c.key.slice(5) as Mood} onPick={() => onChip(c.key)} variants={pop} />
            ) : (
              <ReplyChip key={c.key} chip={c} wide={odd && i === dock.chips.length - 1} onClick={() => onChip(c.key)} />
            ),
          )}
          {dock.own && (
            // a whole row of its own; opened, its field keeps that row
            <OwnOption
              name={dock.own === 'mood' ? t('ความรู้สึกอื่นๆ', 'Another feeling') : t('เรื่องอื่นๆ', 'Something else')}
              placeholder={dock.own === 'mood' ? t('เช่น งงๆ กังวลนิดหน่อย', 'e.g. confused, a little worried') : t('อยากคุยเรื่องอะไร พิมพ์ได้เลย', 'What would you like to talk about?')}
              maxLength={dock.own === 'mood' ? 60 : 120}
              onAdd={(text) => onOwn(dock.own!, text.trim())}
              className={`col-span-full justify-center ${moods ? '' : 'min-h-12'}`}
            />
          )}
        </motion.div>
      )}

      {showAside && dock.aside && (
        <button
          type="button"
          onClick={() => onChip(dock.aside!.key)}
          className="mx-auto flex min-h-11 w-fit max-w-full items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-ink-soft transition-[scale,background-color,color] duration-150 ease-squish hover:bg-ink/5 hover:text-ink active:scale-95"
        >
          {dock.aside.Icon && <dock.aside.Icon size={16} strokeWidth={2.4} aria-hidden className="shrink-0" />}
          <span className="min-w-0 underline decoration-line decoration-2 underline-offset-4">{dock.aside.label}</span>
        </button>
      )}

      {dock.composer && <Composer placeholder={dock.composer} onSend={onText} />}
    </div>
  )
})

/** One quick reply: a puffy pill in its colour (or white), filling its cell of the 2-column grid. 14px (13px under 375px), a 16px icon and tight sides, so a Thai label fits one line in a half cell from 360px (no orphaned last word). */
function ReplyChip({ chip: c, wide, onClick }: { chip: ChipDef; wide: boolean; onClick: () => void }) {
  const p = c.color ? MOCHI[c.color] : undefined
  return (
    <motion.button
      type="button"
      variants={pop}
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.94 }}
      transition={spring.bouncy}
      className={`flex min-h-12 min-w-0 items-center justify-center gap-1 rounded-[1.25rem] px-2 py-2 text-center font-display text-sm leading-snug font-semibold text-ink max-[374px]:text-xs ${wide ? 'col-span-2' : ''} ${p ? '' : 'bg-white shadow-[var(--shadow-clay)] ring-1 ring-line/70'}`}
      style={p ? { background: p.light, boxShadow: `inset 0 -3px 0 ${p.base}, inset 0 1.5px 0 rgb(255 255 255 / 0.8)` } : undefined}
    >
      {c.Icon && <c.Icon size={16} strokeWidth={2.4} aria-hidden className="shrink-0" />}
      <span className="min-w-0 [overflow-wrap:anywhere]">{c.label}</span>
    </motion.button>
  )
}

function Composer({ placeholder, onSend }: { placeholder: string; onSend: (text: string) => void }) {
  const id = useId()
  const box = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState('')
  const ready = text.trim().length > 0

  // grows with the text, up to about five lines (then it scrolls inside)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 136)}px`
  }, [text])

  const send = () => {
    if (!ready) return
    onSend(text.trim())
    setText('')
    box.current?.focus({ preventScroll: true })
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      className="flex items-end gap-2 rounded-[1.625rem] bg-white p-1.5 pl-4 shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] ring-1 ring-line transition-shadow focus-within:ring-[3px] focus-within:ring-focus"
    >
      <label htmlFor={id} className="sr-only">
        {t('ข้อความถึงโมชิ', 'Message to Mochi')}
      </label>
      <textarea
        ref={box}
        id={id}
        rows={1}
        value={text}
        maxLength={MAX_TEXT}
        placeholder={placeholder}
        enterKeyHint="send"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
          e.preventDefault()
          send()
        }}
        className="max-h-34 min-w-0 flex-1 resize-none bg-transparent py-2 text-base leading-normal text-ink outline-none placeholder:text-ink-faint"
      />
      <IconButton type="submit" label={t('ส่ง', 'Send')} variant="primary" disabled={!ready}>
        <SendHorizontal size={19} strokeWidth={2.4} aria-hidden />
      </IconButton>
    </form>
  )
}
