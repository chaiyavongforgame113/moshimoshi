import { animate, useReducedMotion } from 'motion/react'
import { SendHorizontal } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react'
import { Avatar, IconButton } from '@/components/ui'
import { t } from '@/lib/i18n'
import type { Room } from '@/lib/types'
import { Ideas } from '@/pages/chats/chat/Ideas'
import { JoinButton } from '../bits'

/** A hello tapped before joining: it waits in the composer until I'm in the room (the server only takes members' messages). */
export interface Draft {
  text: string
  /** who it's for, said on the join panel */
  to?: string
}

/** Keeps the composer or join controls at the foot of the screen (above the tab bar where there is one). */
export function ChatDock({ desktop, card, className = '', children }: { desktop: boolean; card?: Ref<HTMLDivElement>; className?: string; children: ReactNode }) {
  return (
    // phones: 16px above the dock, plus what sticking lifts it by on a page with no tab bar (the room: --nav-space 0).
    // In a zone (the event chat) the log keeps that gap instead: a margin here would stop the dock 16px short of
    // docking while the zone's top is near the bottom of a short screen, leaving it half under the tab bar
    <div className={`sticky [.zone_&]:mt-0 ${desktop ? 'bottom-5 z-20 mt-5' : 'bottom-[var(--dock-bottom)] z-30 mt-[max(1rem,calc(1rem_+_var(--dock-bottom)_-_var(--nav-space,0px)))]'}`}>
      {/* phones: a cream fade behind the dock, so lines slide away under it instead of being cut; the band below it
          to the screen's edge is a shadow, which (unlike a taller box) adds no extra scroll at the end of the page.
          Not inside a zone card (the event chat): there the white card is the backdrop, and the band showed as a box under it */}
      {!desktop && (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-x-4 -top-5 bottom-0 -z-10 bg-linear-to-t from-cream from-40% to-transparent shadow-[0_var(--dock-bottom)_0_0_var(--color-cream)] [.zone_&]:hidden"
        />
      )}
      <div
        ref={card}
        className={`relative mx-auto max-w-md rounded-[1.75rem] bg-white ring-1 ring-line/70 shadow-[inset_0_1.5px_0_rgb(255_255_255/0.95),var(--shadow-lift)] transition-shadow md:max-w-2xl ${className}`}
      >
        {children}
      </div>
    </div>
  )
}

/**
 * Room chat composer. The suggested greetings wait behind the "ไอเดีย / Ideas" button beside the input
 * (a short list that opens above the dock); picking one puts it in the input, ready to tweak and send.
 */
export function Composer({
  roomName,
  onSend,
  suggestions = [],
  desktop,
  initialText = '',
  autoFocus = false,
  photo,
  label,
  placeholder,
  maxLength = 1000,
  ideasTitle,
}: {
  roomName: string
  /** the input's name for screen readers (default "พิมพ์ข้อความถึงห้อง…") */
  label?: string
  /** default "พิมพ์ทักทายเพื่อนๆ ในห้อง…" */
  placeholder?: string
  maxLength?: number
  /** heading of the ideas list (default "ไอเดียทักทาย") */
  ideasTitle?: string
  /** the photo button, for members allowed to post photos in this room */
  photo?: ReactNode
  onSend: (text: string) => void
  suggestions?: string[]
  desktop: boolean
  /** a hello that was waiting for me to join */
  initialText?: string
  /** just joined from the join panel: straight into typing */
  autoFocus?: boolean
}) {
  const id = useId()
  const [text, setText] = useState(initialText)
  const input = useRef<HTMLInputElement>(null)
  const card = useRef<HTMLDivElement>(null)
  // only when it first shows up: the dock is already where the join panel was, so nothing needs to scroll
  const focusOnMount = useRef(autoFocus)
  useEffect(() => {
    const el = input.current
    if (!focusOnMount.current || !el) return
    el.focus({ preventScroll: true })
    el.setSelectionRange(el.value.length, el.value.length)
  }, [])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const msg = text.trim()
    if (!msg) return
    onSend(msg)
    setText('')
  }
  const ideas = suggestions.length > 0
  const ready = !!text.trim()

  return (
    <ChatDock desktop={desktop} card={card} className="has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-focus">
      {/* @container: the Ideas button shows its word once the dock has room for it */}
      <form onSubmit={submit} className={`@container flex items-center gap-2 p-1.5 ${photo || ideas ? 'pl-1.5' : 'pl-5'}`}>
        {photo}
        {ideas && <Ideas ideas={suggestions} anchor={card} input={input} onFill={setText} title={ideasTitle ?? t('ไอเดียทักทาย', 'Ways to say hi')} />}
        <label htmlFor={id} className="sr-only">
          {label ?? t(`พิมพ์ข้อความถึงห้อง${roomName}`, `Message ${roomName}`)}
        </label>
        <input
          ref={input}
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={maxLength}
          placeholder={placeholder ?? t('พิมพ์ทักทายเพื่อนๆ ในห้อง…', 'Say hi to the room…')}
          autoComplete="off"
          enterKeyHint="send"
          // the narrowest phones cut the hint with "…", not mid-word
          className="min-h-11 min-w-0 flex-1 bg-transparent text-base leading-[1.8] text-ellipsis text-ink outline-none placeholder:text-ink-faint"
        />
        {/* coral once there's something to send (it pops up to size); flat cream until then, still 44px to hit */}
        <IconButton
          label={t('ส่งข้อความ', 'Send message')}
          type="submit"
          variant="primary"
          disabled={!ready}
          animate={{ scale: ready ? 1 : 0.9 }}
          className="relative after:absolute after:-inset-1"
        >
          <SendHorizontal size={20} strokeWidth={2.4} aria-hidden />
        </IconButton>
      </form>
    </ChatDock>
  )
}

/**
 * In place of the composer for someone who hasn't joined: anyone can read along, writing
 * starts with a join (the server refuses room messages from non-members). Joining swaps
 * the composer in right here.
 */
export function JoinToChat({
  room,
  desktop,
  draft,
  onJoin,
  joinRef,
}: {
  room: Room
  desktop: boolean
  /** a hello tapped before joining */
  draft: Draft | null
  onJoin: () => void
  /** wraps the join button, so the chat can move focus to it */
  joinRef?: Ref<HTMLDivElement>
}) {
  const id = useId()
  const reduce = useReducedMotion()
  const card = useRef<HTMLDivElement>(null)
  // a hello tapped before joining: a little squish says where to go next
  useEffect(() => {
    if (!draft || reduce || !card.current) return
    const run = animate(card.current, { scale: [1, 1.04, 0.99, 1] }, { duration: 0.5, ease: 'easeOut' })
    return () => run.stop()
  }, [draft, reduce])

  return (
    <ChatDock desktop={desktop} card={card}>
      {/* narrow phones (under about 360px): the words on top, the button on its own full-width line below
          (the words ask for 12rem, so they never squeeze into a column beside it) */}
      <div role="group" aria-labelledby={`${id}-title`} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-2 sm:pl-4">
        {/* wrapped: the avatar's own inline-flex would fight a hidden on it */}
        <span aria-hidden className="hidden shrink-0 sm:inline-flex">
          <Avatar color={room.color} size={40} face="wink" />
        </span>
        <div className="min-w-0 flex-[999_1_12rem] px-2 py-1 sm:px-0">
          <p id={`${id}-title`} className="font-display text-base leading-snug font-semibold text-ink">
            {t('อยากคุยด้วยกันไหม?', 'Want to join in?')}
          </p>
          {/* polite: when a hello starts waiting here, it's read out */}
          <p className="mt-0.5 text-xs leading-snug text-ink-soft" aria-live="polite">
            {draft?.to
              ? t(`เข้าห้องก่อนนะ แล้วข้อความทัก${draft.to}จะรออยู่ในช่องพิมพ์`, `Join first, and your hi to ${draft.to} will be ready to send`)
              : draft
                ? t('เข้าห้องก่อนนะ แล้วข้อความทักทายจะรออยู่ในช่องพิมพ์', 'Join first, and your hi will be ready to send')
                : t('ใครก็อ่านแชทได้ แต่ต้องเข้าห้องก่อนถึงจะคุยในห้องได้นะ', 'Anyone can read along. Join the room to chat here')}
          </p>
        </div>
        <div ref={joinRef} className="flex flex-[1_0_auto]">
          <JoinButton room={room} joined={false} onToggle={onJoin} className="w-full" />
        </div>
      </div>
    </ChatDock>
  )
}
