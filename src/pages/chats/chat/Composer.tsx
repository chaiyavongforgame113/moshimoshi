import { AnimatePresence, motion } from 'motion/react'
import { ImagePlus, Lock, SendHorizontal } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type Ref, type RefObject } from 'react'
import { useCoarsePointer } from '@/lib/hooks'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { dock, dockCard } from './ChatPanels'
import { Ideas } from './Ideas'

interface ComposerProps {
  value: string
  onChange: (v: string) => void
  onSend: (text: string) => void
  name: string
  /** ready-made lines behind the "ไอเดีย / Ideas" button: picking one puts it in the text box */
  quickReplies: string[]
  /** step 2 of the trust ladder isn't unlocked yet */
  locked: boolean
  /** what the locked photo button says (defaults to the trust-ladder line) */
  lockedHint?: string
  /** a photo was picked (only while unlocked) */
  onPickImage?: (file: File) => void
  /** the locked photo button was tapped (e.g. show the trust ladder) */
  onLocked?: () => void
  /** a photo is being prepared: the button waits */
  busy?: boolean
  inputRef: RefObject<HTMLTextAreaElement | null>
  /** the photo button: takes the focus back when a photo that had it is gone */
  photoRef?: Ref<HTMLButtonElement>
}

export function Composer({ value, onChange, onSend, name, quickReplies, locked, lockedHint, onPickImage, onLocked, busy = false, inputRef, photoRef }: ComposerProps) {
  const id = useId()
  const coarse = useCoarsePointer()
  const [hint, setHint] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLDivElement>(null)

  // grow with the text, up to ~5 lines
  useLayoutEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 136)}px`
  }, [value, inputRef])

  useEffect(() => {
    if (!hint) return
    const timer = setTimeout(() => setHint(false), 2800)
    return () => clearTimeout(timer)
  }, [hint])

  const submit = () => {
    const msg = value.trim()
    if (!msg) return
    onSend(msg)
  }

  return (
    <div className={dock}>
      <div ref={box} className="relative">
        <AnimatePresence>
          {hint && (
            <motion.p
              role="status"
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4 }}
              transition={spring.bouncy}
              style={{ transformOrigin: 'bottom left' }}
              className="absolute bottom-full left-0 mb-2.5 flex max-w-xs items-start gap-2 rounded-[1.25rem] bg-ink px-3.5 py-2.5 text-sm text-cream shadow-[var(--shadow-lift)]"
            >
              <Lock size={15} className="mt-0.5 shrink-0" aria-hidden />
              {lockedHint ??
                t(
                  `ส่งรูปได้เมื่อเราและ${name}เปิดสวิตช์ยินยอมในบันไดความไว้ใจทั้งคู่นะ`,
                  `Photos unlock once you and ${name} both switch on the trust ladder`,
                )}
            </motion.p>
          )}
        </AnimatePresence>
        {/* @container: the Ideas button shows its word once the composer has room for it.
            One white clay pill: photo · ideas · the text box · send. The pill shows the focus ring for the text box. */}
        <form
          className={`@container flex items-end gap-1 p-1.5 transition-shadow has-[textarea:focus-visible]:ring-[3px] has-[textarea:focus-visible]:ring-focus ${dockCard}`}
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <motion.button
            ref={photoRef}
            type="button"
            whileTap={{ scale: 0.88 }}
            transition={spring.bouncy}
            onClick={() => {
              if (!locked) return void (!busy && picker.current?.click())
              setHint(true)
              onLocked?.()
            }}
            aria-label={locked ? t('ส่งรูป (ยังล็อกอยู่ ต้องยินยอมทั้งคู่ก่อน)', 'Send a photo (locked until you both agree)') : t('ส่งรูป', 'Send a photo')}
            aria-busy={busy || undefined}
            className={`relative inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors ${
              locked ? 'bg-cream-2 text-ink-soft hover:bg-cream-3' : 'bg-mint text-ink shadow-[inset_0_-2px_0_rgb(59_38_34/0.1),inset_0_1.5px_0_rgb(255_255_255/0.7)]'
            }`}
          >
            {busy ? (
              <motion.span
                aria-hidden
                className="size-5 rounded-full border-2 border-ink/25 border-t-ink"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              />
            ) : (
              <ImagePlus size={20} strokeWidth={2.3} />
            )}
            {locked && (
              <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-cream-3 text-ink ring-2 ring-white" aria-hidden>
                <Lock size={10} strokeWidth={3} />
              </span>
            )}
          </motion.button>
          {!locked && (
            <input
              ref={picker}
              type="file"
              accept="image/*"
              tabIndex={-1}
              aria-hidden
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                // the same photo can be picked again later
                e.target.value = ''
                if (file) onPickImage?.(file)
              }}
            />
          )}
          <Ideas ideas={quickReplies} anchor={box} input={inputRef} onFill={onChange} title={t('ไอเดียชวนคุย', 'Chat ideas')} />
          <label htmlFor={`${id}-msg`} className="sr-only">
            {t(`พิมพ์ข้อความถึง${name}`, `Write a message to ${name}`)}
          </label>
          <textarea
            ref={inputRef}
            id={`${id}-msg`}
            rows={1}
            value={value}
            maxLength={1000}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !coarse && !e.nativeEvent.isComposing) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder={t(`ทัก${name}หน่อย…`, `Say hi to ${name}…`)}
            className="block max-h-34 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-base leading-normal text-ink outline-none placeholder:text-ink-faint focus-visible:outline-none"
          />
          <motion.button
            type="submit"
            disabled={!value.trim()}
            aria-label={t('ส่งข้อความ', 'Send message')}
            whileTap={{ scale: 0.85, rotate: -12 }}
            animate={{ scale: value.trim() ? 1 : 0.92 }}
            transition={spring.bouncy}
            className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-coral text-ink shadow-[var(--shadow-puffy)] transition-colors disabled:bg-cream-3 disabled:text-ink-soft disabled:shadow-none after:absolute after:-inset-1 after:rounded-full"
          >
            <SendHorizontal size={20} strokeWidth={2.4} />
          </motion.button>
        </form>
      </div>
    </div>
  )
}
