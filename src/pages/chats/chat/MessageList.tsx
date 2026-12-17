import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Hand, MessageCircleHeart, Send, Sparkles } from 'lucide-react'
import { Fragment, useMemo, useRef, type ReactNode, type Ref } from 'react'
import { Avatar } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { known, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { ChatMessage, MochiColor, User } from '@/lib/types'
import { mochiStep, type MochiStep } from '@/data/pairQuestions'
import { systemText } from '../lib'
import { SameButton } from '../SameButton'
import { ChatPhoto } from './ImageSheets'

interface Entry {
  msg: ChatMessage
  key: string
}

type Group =
  | { key: string; system: true; mochi?: false; msg: ChatMessage }
  | { key: string; system: false; mochi: true; msgs: Entry[] }
  | { key: string; system: false; mochi?: false; mine: boolean; msgs: Entry[] }

function groupMessages(messages: ChatMessage[], isMine: (id: string) => boolean): Group[] {
  const out: Group[] = []
  // a message I sent keeps its temporary id as localId, so its bubble (and its group) isn't remade,
  // and doesn't bounce in again, when the server id arrives; a key seen twice gets the id added
  const used = new Set<string>()
  const keyOf = (m: ChatMessage) => {
    const base = m.localId ?? m.id
    const key = used.has(base) ? `${base}:${m.id}` : base
    used.add(key)
    return key
  }
  for (const m of messages) {
    const key = keyOf(m)
    // Mochi's lines in an intro chat: a third voice with its own bubbles (one run, one avatar)
    if (m.kind === 'mochi') {
      const prev = out[out.length - 1]
      if (prev && prev.mochi) prev.msgs.push({ msg: m, key })
      else out.push({ key, system: false, mochi: true, msgs: [{ msg: m, key }] })
      continue
    }
    if (m.kind === 'system' || m.kind === 'welcome' || m.userId === 'system') {
      out.push({ key, system: true, msg: m })
      continue
    }
    const prev = out[out.length - 1]
    if (prev && !prev.system && !prev.mochi && prev.msgs[0].msg.userId === m.userId) prev.msgs.push({ msg: m, key })
    else out.push({ key, system: false, mine: isMine(m.userId), msgs: [{ msg: m, key }] })
  }
  return out
}

interface ListProps {
  messages: ChatMessage[]
  them: User
  meColor: MochiColor
  sames: string[]
  onSame?: (messageId: string) => void
  /** ids that were already there when the chat opened (no bounce-in for those) */
  initialIds: Set<string>
  /** demo messages say 'me', live rows carry my user id */
  isMine?: (id: string) => boolean
  /** a photo was tapped */
  onOpenImage?: (m: ChatMessage) => void
  /** the list itself: takes the focus when the photo that had it is gone and there's no composer */
  logRef?: Ref<HTMLDivElement>
  /** intro chats: what goes under one of Mochi's lines (the intro card, the question pair) */
  renderMochi?: (step: MochiStep | undefined, msg: ChatMessage, isNew: boolean) => ReactNode
}

const demoMine = (id: string) => id === 'me'

export function MessageList({ messages, them, meColor, sames, onSame, initialIds, isMine = demoMine, onOpenImage, logRef, renderMochi }: ListProps) {
  const groups = useMemo(() => groupMessages(messages, isMine), [messages, isMine])
  let index = 0
  return (
    <div ref={logRef} role="log" tabIndex={-1} aria-label={t(`ข้อความกับ${them.name}`, `Messages with ${them.name}`)} className="space-y-4 outline-none">
      {groups.map((g) => {
        if (g.system) return <SystemLine key={g.key} msg={g.msg} isNew={!initialIds.has(g.msg.id)} />
        if (g.mochi) return <MochiRun key={g.key} msgs={g.msgs} initialIds={initialIds} render={renderMochi} />
        const last = g.msgs[g.msgs.length - 1].msg
        return (
          <div key={g.key}>
            <div className={`flex items-end gap-2 ${g.mine ? 'justify-end' : ''}`}>
              {!g.mine && <Avatar color={them.color} size={32} />}
              <div className={`flex max-w-[80%] min-w-0 flex-col gap-1 sm:max-w-[70%] ${g.mine ? 'items-end' : 'items-start'}`}>
                {!g.mine && <span className="sr-only">{them.name}:</span>}
                {g.msgs.map(({ msg: m, key }, i) => (
                  <Bubble
                    key={key}
                    msg={m}
                    mine={g.mine}
                    first={i === 0}
                    last={i === g.msgs.length - 1}
                    color={g.mine ? meColor : them.color}
                    them={them}
                    isNew={!initialIds.has(m.id)}
                    order={index++}
                    same={sames.includes(m.id)}
                    onSame={onSame && (() => onSame(m.id))}
                    onOpenImage={() => onOpenImage?.(m)}
                  />
                ))}
              </div>
            </div>
            {/* time (and เหมือนกัน! on theirs) under the group, lined up with the bubbles */}
            <div className={`mt-1 flex min-h-7 items-center gap-2 text-xs text-ink-soft ${g.mine ? 'flex-row-reverse pr-1' : 'pl-11'}`}>
              <time>{known(last.at)}</time>
              {!g.mine && onSame && (
                <SameButton active={sames.includes(last.id)} onToggle={() => onSame(last.id)} describedBy={`msg-${last.id}`} className="-my-2" />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Mochi's lines: "น้องโมชิ" with its own avatar and a soft butter-to-lavender bubble, so it reads as
 * a third voice. Whatever renderMochi gives for a line (the intro card, the question pair) sits right under it.
 */
function MochiRun({ msgs, initialIds, render }: { msgs: Entry[]; initialIds: Set<string>; render?: ListProps['renderMochi'] }) {
  const reduce = useReducedMotion()
  const name = t('น้องโมชิ', 'Little Mochi')
  const last = msgs[msgs.length - 1].msg
  return (
    <div className="space-y-2">
      {msgs.map(({ msg: m, key }, i) => {
        const isNew = !initialIds.has(m.id)
        const extra = render?.(mochiStep(m), m, isNew)
        return (
          <Fragment key={key}>
            <div className="flex items-start gap-2">
              {i === 0 ? <Avatar color="peach" size={32} face="wink" label={name} className="shrink-0" /> : <span aria-hidden className="w-8 shrink-0" />}
              <div className="flex max-w-[85%] min-w-0 flex-col items-start gap-1 sm:max-w-[70%]">
                {i === 0 && <span className="px-1 font-display text-xs font-semibold text-ink-soft">{name}</span>}
                <motion.p
                  initial={reduce ? false : isNew ? { opacity: 0, y: 14, scale: 0.85 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={isNew ? spring.bouncy : spring.soft}
                  style={{ transformOrigin: 'top left', background: `linear-gradient(140deg, ${MOCHI.butter.light}, ${MOCHI.lavender.light})` }}
                  className={`rounded-[1.375rem] px-4 py-2.5 leading-relaxed text-ink shadow-[var(--shadow-clay)] ring-1 ring-white ${i === 0 ? 'rounded-tl-md' : 'rounded-tl-lg'}`}
                >
                  <span className="sr-only">{name}: </span>
                  <Sparkles size={14} strokeWidth={2.4} aria-hidden className="mr-1.5 inline-block -translate-y-px text-ink" />
                  <span className="[overflow-wrap:anywhere]">{systemText(m.text)}</span>
                </motion.p>
              </div>
            </div>
            {extra && <div className="min-w-0 sm:pl-10">{extra}</div>}
          </Fragment>
        )
      })}
      <time className="block pl-11 text-xs text-ink-soft">{known(last.at)}</time>
    </div>
  )
}

function SystemLine({ msg, isNew }: { msg: ChatMessage; isNew: boolean }) {
  const Icon = msg.kind === 'welcome' ? Sparkles : msg.text.includes('รอ') ? Send : MessageCircleHeart
  return (
    <motion.div
      initial={isNew ? { opacity: 0, scale: 0.8 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring.bouncy}
      className="flex justify-center"
    >
      <p className="inline-flex max-w-[90%] items-center gap-2 rounded-full bg-cream-2 py-1.5 pr-3.5 pl-1.5 text-center text-xs text-ink-soft ring-1 ring-line/70">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-clay)]">
          <Icon size={13} strokeWidth={2.4} aria-hidden />
        </span>
        <span>
          {systemText(msg.text)} <span className="text-ink-soft">· {known(msg.at)}</span>
        </span>
      </p>
    </motion.div>
  )
}

interface BubbleProps {
  msg: ChatMessage
  mine: boolean
  first: boolean
  last: boolean
  color: MochiColor
  them: User
  isNew: boolean
  order: number
  same: boolean
  onSame?: () => void
  onOpenImage: () => void
}

function Bubble({ msg, mine, first, last, color, them, isNew, order, same, onSame, onOpenImage }: BubbleProps) {
  const reduce = useReducedMotion()
  const timer = useRef<number | undefined>(undefined)
  const p = MOCHI[color]
  // a photo opens on tap, so no long-press / double-tap reaction on it (the เหมือนกัน! button still works)
  const photo = msg.kind === 'image' ? msg.image : undefined
  const theyReacted = mine && !!msg.sameBy?.includes(them.id)
  const sticker = (!mine && same) || theyReacted

  // grouped corners: the side facing the sender gets tighter between bubbles
  const corners = mine
    ? `${first ? '' : 'rounded-tr-lg'} ${last ? 'rounded-br-md' : 'rounded-br-lg'}`
    : `${first ? '' : 'rounded-tl-lg'} ${last ? 'rounded-bl-md' : 'rounded-bl-lg'}`

  const startPress = () => {
    if (mine || photo || !onSame) return
    timer.current = window.setTimeout(() => {
      navigator.vibrate?.(14)
      onSame()
    }, 450)
  }
  const cancelPress = () => window.clearTimeout(timer.current)

  return (
    <motion.div
      id={`msg-${msg.id}`}
      initial={reduce ? false : isNew ? { opacity: 0, y: 16, scale: 0.8 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={isNew ? spring.bouncy : { ...spring.soft, delay: Math.min(order, 12) * 0.035 }}
      onPointerDown={startPress}
      onPointerUp={cancelPress}
      onPointerLeave={cancelPress}
      onPointerCancel={cancelPress}
      onDoubleClick={mine || photo ? undefined : onSame}
      onContextMenu={mine || !onSame ? undefined : (e) => e.preventDefault()}
      style={{
        transformOrigin: mine ? 'bottom right' : 'bottom left',
        // mine: my own mochi colour, soft (light to base, ink stays 7:1+) with a lip in its shade; theirs: white clay
        background: mine ? `linear-gradient(160deg, ${p.light}, ${p.base})` : undefined,
        boxShadow: mine ? `inset 0 -2px 0 ${p.shade}80, inset 0 1.5px 0 rgb(255 255 255 / 0.75), 0 10px 22px -14px ${p.shade}` : undefined,
      }}
      // a photo bubble's radius is the photo's (1.1rem) plus its frame (p-1), so the photo's corners
      // stay inside it; overflow-hidden would clip the เหมือนกัน! sticker instead
      className={`relative max-w-full ${photo ? 'rounded-[1.35rem] p-1' : 'rounded-[1.375rem] px-4 py-2.5'} leading-relaxed text-ink ${corners} ${sticker ? 'mb-3.5' : ''} ${
        mine
          ? ''
          : 'bg-white shadow-[var(--shadow-clay)] ring-1 ring-line/70 select-none [-webkit-touch-callout:none]'
      }`}
    >
      {photo ? (
        <ChatPhoto image={photo} mine={mine} name={them.name} onOpen={onOpenImage} />
      ) : (
        <span className="[overflow-wrap:anywhere] whitespace-pre-wrap">{msg.text}</span>
      )}
      <AnimatePresence>
        {sticker && (
          <motion.span
            initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: mine ? 4 : -4 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={spring.bouncy}
            className={`absolute -bottom-4.5 inline-flex h-7 items-center gap-1 rounded-full bg-butter px-2.5 font-display text-xs font-semibold whitespace-nowrap text-ink shadow-[inset_0_-2px_0_rgb(59_38_34/0.12),0_4px_10px_-4px_rgb(201_92_64/0.45)] ring-2 ring-white ${
              mine ? 'right-1' : '-right-2'
            }`}
          >
            {theyReacted ? <Avatar color={them.color} size={18} face="happy" /> : <Hand size={13} strokeWidth={2.6} aria-hidden />}
            {theyReacted ? t(`${them.name}: เหมือนกัน!`, `${them.name}: Same!`) : t('เหมือนกัน!', 'Same!')}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export function TypingBubble({ them }: { them: User }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.12 } }}
      transition={spring.bouncy}
      className="mt-4 flex origin-bottom-left items-end gap-2"
      role="status"
      aria-label={t(`${them.name}กำลังพิมพ์`, `${them.name} is typing`)}
    >
      <Avatar color={them.color} size={32} face="talk" />
      <span className="flex h-11 items-center gap-1.5 rounded-[1.375rem] rounded-bl-md bg-white px-4 shadow-[var(--shadow-clay)] ring-1 ring-line/70">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="size-2 rounded-full bg-ink-faint"
            animate={reduce ? undefined : { y: [0, -5, 0], opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
          />
        ))}
      </span>
    </motion.div>
  )
}
