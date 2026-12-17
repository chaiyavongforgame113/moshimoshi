import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, ChevronUp, Hand, PartyPopper } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Avatar, Button } from '@/components/ui'
import { usePeople } from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { useIsDesktop } from '@/lib/hooks'
import { displayName, getLang, known, t } from '@/lib/i18n'
import { fadeUp, spring, stagger } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { ChatMessage, Room, RoomWatch, User } from '@/lib/types'
import { useIsMine } from '@/pages/people/lib'
import { Bone } from '@/pages/people/Skeleton'
import { parseWelcome, welcomeText } from '../roomData'
import { isWatchNote, useWatchNotes, WatchNoteLine } from '../watch/WatchBits'
import { MyBubble, TheirBubble } from './Bubbles'
import { Composer, JoinToChat, type Draft } from './Composer'
import { MessageSheet, type MessageTarget } from './MessageActions'
import { PhotoButton, RoomPhotoBubble, RoomPhotoViewer, useRoomPerms } from './roomPhotos'
import { toneVars } from './tone'

const CONFETTI = (['butter', 'mint', 'lavender', 'pink', 'sky'] as const).map((c) => MOCHI[c].shade)
// quick lines I send as myself, so they're in my language
const SUGGESTIONS = {
  th: ['สวัสดีทุกคน!', 'เพิ่งเข้ามาใหม่ ฝากตัวด้วยนะ', 'วันนี้เป็นยังไงกันบ้าง'],
  en: ['Hi everyone!', "Hi, I'm new here! Nice to meet you", "How's everyone's day going?"],
}

/** Newest arrivals shown in one welcome card before "ดูอีก N คน". */
const WELCOMES_SHOWN = 3

type ChatItem = { day: string; id: string } | { welcomes: ChatMessage[] } | { message: ChatMessage; prev?: ChatMessage }

/** A line's day for the separators: "21:04" is today (''), older lines carry their day instead ("เมื่อวาน", "12 ธ.ค."); null: no time (notes). */
const dayOf = (m: ChatMessage) => (!m.at || isWatchNote(m) ? null : /^\d{1,2}[:.]\d{2}$/.test(m.at) ? '' : m.at)

/**
 * Welcome cards that come one after another share one card, so a busy day doesn't bury the conversation.
 * A day separator goes in wherever the day changes (the first line of a day shows its face and name again).
 */
function chatItems(messages: ChatMessage[]): ChatItem[] {
  const items: ChatItem[] = []
  let day: string | undefined
  messages.forEach((message, i) => {
    const d = dayOf(message)
    const newDay = d !== null && d !== day
    if (newDay) {
      day = d
      items.push({ day: d, id: `day:${message.id}` })
    }
    const last = items[items.length - 1]
    if (message.kind !== 'welcome') items.push({ message, prev: newDay ? undefined : messages[i - 1] })
    else if (last && 'welcomes' in last) last.welcomes.push(message)
    else items.push({ welcomes: [message] })
  })
  return items
}

export function ChatTab({
  room,
  messages,
  mine,
  typing,
  onSend,
  onJoin,
  draft,
  onDraft,
  loading = false,
  watch = null,
  ideas = true,
}: {
  room: Room
  messages: ChatMessage[]
  mine: ChatMessage[]
  typing: string | null
  onSend: (text: string, replyFrom?: string, isThanks?: boolean) => void
  /** join this room, from the panel that stands in for the composer */
  onJoin: () => void
  /** a hello tapped before joining: it waits for the composer */
  draft: Draft | null
  onDraft: (draft: Draft) => void
  /** live: the room's history hasn't arrived yet */
  loading?: boolean
  /** the clip the room is watching together: a "เปิดคลิป" line goes into the chat where it started */
  watch?: RoomWatch | null
  /**
   * the composer's "ไอเดียทักทาย" list (it opens upward over the page). Off while a clip sticks at the
   * top of the screen on phones and tablets: nothing may cover the player
   */
  ideas?: boolean
}) {
  const desktop = useIsDesktop()
  const reduce = useReducedMotion()
  const me = useMoshi((s) => s.me)
  const sames = useMoshi((s) => s.sames)
  const toggleSame = useMoshi((s) => s.toggleSame)
  const reportRoomMessage = useMoshi((s) => s.reportRoomMessage)
  // anyone can read the chat; the server only takes messages from members
  const joined = useMoshi((s) => s.me.rooms.includes(room.id))
  const isMine = useIsMine()
  const people = usePeople()
  const byId = useMemo(() => new Map(people.map((u) => [u.id, u])), [people])
  const endRef = useRef<HTMLDivElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const joinRef = useRef<HTMLDivElement>(null)
  // the room's own messages, plus a line when a clip went on
  const shown = useWatchNotes(watch, messages, loading)
  const prevCount = useRef(shown.length)
  const prevTyping = useRef(typing)
  const settled = useRef(!loading)

  // joined from the panel right here: the composer that takes its place gets the focus
  const [typeNext, setTypeNext] = useState(false)
  if (!joined && typeNext) setTypeNext(false)

  // until I join, a hello waits on the join panel (and then in the composer) instead of going out
  const greet = (text: string, replyFrom?: string, isThanks?: boolean, to?: string) => {
    if (joined) onSend(text, replyFrom, isThanks)
    else onDraft({ text, to })
  }
  useEffect(() => {
    if (!draft || joined) return
    joinRef.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [draft, joined])

  // ⋯ on someone else's message: one sheet for the whole chat
  const [acting, setActing] = useState<MessageTarget | null>(null)
  const [photo, setPhoto] = useState<ChatMessage | null>(null)
  const perms = useRoomPerms(room.id)
  const opener = useRef<HTMLElement | null>(null)
  // while it's open the chat doesn't scroll on by itself, so the ⋯ is still where it was afterwards
  const sheetOpen = useRef(false)
  const openActions = (target: MessageTarget, el: HTMLElement) => {
    opener.current = el
    sheetOpen.current = true
    setActing(target)
  }
  const closeActions = () => {
    sheetOpen.current = false
    setActing(null)
    // back to the ⋯ that opened it; after a block their messages (and that ⋯) are gone, so the chat itself
    requestAnimationFrame(() => {
      const el = opener.current
      if (el?.isConnected) el.focus()
      else logRef.current?.focus({ preventScroll: true })
    })
  }

  // follow the conversation when something new arrives (not on first paint or when the
  // history lands, so the initial scroll position stays put)
  useEffect(() => {
    if (!settled.current) {
      settled.current = !loading
      prevCount.current = shown.length
      prevTyping.current = typing
      return
    }
    const grew = shown.length > prevCount.current || (!!typing && typing !== prevTyping.current)
    prevCount.current = shown.length
    prevTyping.current = typing
    if (grew && !sheetOpen.current) endRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' })
  }, [shown.length, typing, reduce, loading])

  const typer = typing ? byId.get(typing) : undefined
  const items = useMemo(() => chatItems(shown), [shown])
  const quiet = !loading && messages.length === 0

  return (
    <section className="flex min-w-0 flex-1 flex-col" aria-label={t(`แชทห้อง${room.name}`, `${room.name} chat`)}>
      {/* focusable from code only: it takes the focus when the ⋯ that had it is gone */}
      <div ref={logRef} role="log" tabIndex={-1} aria-label={t('ข้อความในห้อง', 'Room messages')} className="flex flex-1 flex-col outline-none">
        {/* the newest lines sit just above the composer, like any chat; a short history (a tall tablet) centres the room's
            welcome card in the room left above them, so there is no one-sided bare band under the top bar; a quiet room's
            card sits in the middle */}
        <motion.ol
          variants={stagger(0.05)}
          initial="hidden"
          animate="show"
          className={`flex flex-col ${quiet ? 'my-auto py-2' : loading ? 'mt-auto' : 'flex-1'}`}
        >
          {!loading && !quiet && (
            <motion.li variants={fadeUp} className="my-auto pb-2">
              <RoomIntro room={room} />
            </motion.li>
          )}
          {loading && (
            <li role="status" className="flex flex-col gap-4">
              <span className="sr-only">{t('กำลังโหลดข้อความในห้อง…', 'Loading room messages…')}</span>
              {['w-3/5', 'w-2/5', 'w-1/2'].map((w) => (
                <span key={w} aria-hidden className="flex items-start gap-2.5">
                  <Bone className="size-9 shrink-0" />
                  <span className={`flex flex-col gap-2 ${w}`}>
                    <Bone className="h-3 w-1/3" />
                    <Bone className="h-10 w-full" />
                  </span>
                </span>
              ))}
            </li>
          )}
          {quiet && (
            <motion.li variants={fadeUp}>
              <QuietStart room={room} joined={joined} />
            </motion.li>
          )}
          {items.map((item) => {
            if ('day' in item) {
              return (
                <motion.li key={item.id} variants={fadeUp} className="my-3 flex items-center gap-3 first:mt-0">
                  <span aria-hidden className="h-px flex-1 bg-line" />
                  <span className="rounded-full bg-cream-2 px-3 py-0.5 text-xs font-semibold text-ink-soft">{item.day ? known(item.day) : t('วันนี้', 'Today')}</span>
                  <span aria-hidden className="h-px flex-1 bg-line" />
                </motion.li>
              )
            }
            if ('welcomes' in item) {
              return (
                <motion.li key={item.welcomes[0].id} variants={fadeUp} className="my-3 first:mt-0">
                  <WelcomeCard messages={item.welcomes} mine={mine} people={people} me={me} isMine={isMine} onGreet={greet} />
                </motion.li>
              )
            }
            const { message: m, prev } = item
            if (isWatchNote(m)) {
              return (
                <motion.li key={m.id} variants={fadeUp} className="my-3 text-center">
                  <WatchNoteLine message={m} />
                </motion.li>
              )
            }
            if (m.kind === 'system') {
              return (
                <motion.li key={m.id} variants={fadeUp} className="my-3 text-center">
                  <span className="inline-block rounded-full bg-cream-2 px-3 py-1 text-xs text-ink-soft">{known(m.text)}</span>
                </motion.li>
              )
            }
            if (m.kind === 'image' && m.image) {
              const own = isMine(m.userId)
              return (
                <motion.li key={m.localId ?? m.id} variants={fadeUp} className="mt-4 first:mt-0">
                  <RoomPhotoBubble message={m} mine={own} name={own ? t('เรา', 'You') : (byId.get(m.userId)?.name ?? t('เพื่อน', 'Friend'))} onOpen={() => setPhoto(m)} />
                </motion.li>
              )
            }
            const head = !prev || prev.userId !== m.userId || prev.kind === 'welcome' || prev.kind === 'system'
            const author = byId.get(m.userId)
            return (
              <motion.li key={m.id} variants={fadeUp} className={head ? 'mt-4 first:mt-0' : 'mt-1.5'}>
                {isMine(m.userId) ? (
                  <MyBubble message={m} me={me} />
                ) : (
                  <TheirBubble
                    message={m}
                    author={author}
                    byId={byId}
                    hostIds={room.hostIds}
                    head={head}
                    me={me}
                    same={sames.includes(m.id)}
                    onSame={() => toggleSame(m.id)}
                    // a line with no person behind it (the app's own) has nobody to report or block
                    onMore={
                      m.userId && m.userId !== 'system'
                        ? (el) => openActions({ message: m, name: author?.name, color: author?.color ?? 'cream' }, el)
                        : undefined
                    }
                  />
                )}
              </motion.li>
            )
          })}
          <AnimatePresence>
            {typer && (
              <motion.li
                key="typing"
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                transition={spring.bouncy}
                className="mt-4 flex items-end gap-2.5"
              >
                <Avatar color={typer.color} size={36} face="talk" />
                <span className="inline-flex items-center gap-1 rounded-[1.375rem] rounded-bl-md bg-white px-4 py-3.5 ring-1 ring-line/70 shadow-[var(--shadow-clay)]">
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="size-2 rounded-full bg-ink-faint"
                      animate={reduce ? undefined : { y: [0, -4, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.15 }}
                    />
                  ))}
                </span>
                <span className="pb-1 text-xs text-ink-soft">{t(`${typer.name} กำลังพิมพ์…`, `${typer.name} is typing…`)}</span>
              </motion.li>
            )}
          </AnimatePresence>
        </motion.ol>
      </div>
      {/* phones: room for the dock and the bottom nav below the newest message (the join panel is a little taller) */}
      <div
        ref={endRef}
        className={`h-px ${joined ? 'scroll-mb-[calc(14rem+env(safe-area-inset-bottom))]' : 'scroll-mb-[calc(16rem+env(safe-area-inset-bottom))]'} lg:scroll-mb-32`}
      />

      {joined ? (
        <Composer
          roomName={room.name}
          onSend={(text) => onSend(text)}
          photo={perms.canPost ? <PhotoButton roomId={room.id} /> : undefined}
          suggestions={mine.length || !ideas ? [] : SUGGESTIONS[getLang()]}
          desktop={desktop}
          initialText={draft?.text}
          autoFocus={typeNext}
        />
      ) : (
        <JoinToChat
          room={room}
          desktop={desktop}
          draft={draft}
          joinRef={joinRef}
          onJoin={() => {
            setTypeNext(true)
            onJoin()
          }}
        />
      )}
      <MessageSheet target={acting} onClose={closeActions} onReport={(m, reason, details) => reportRoomMessage(room.id, m.id, reason, details)} />
      <RoomPhotoViewer
        message={photo}
        name={(photo ? byId.get(photo.userId)?.name : undefined) ?? t('เพื่อน', 'a friend')}
        mine={!!photo && isMine(photo.userId)}
        staff={perms.canManage}
        admin={perms.admin}
        onClose={() => setPhoto(null)}
      />
    </section>
  )
}

interface WelcomeProps {
  mine: ChatMessage[]
  people: User[]
  me: User
  isMine: (id: string) => boolean
  /** `to`: the newcomer's name, for the join panel while I'm not in the room yet */
  onGreet: (text: string, replyFrom?: string, isThanks?: boolean, to?: string) => void
}

/** Newcomers just arrived: one warm card with a row (and a one-tap greeting) for each of them. */
function WelcomeCard({ messages, ...row }: { messages: ChatMessage[] } & WelcomeProps) {
  const [showAll, setShowAll] = useState(false)
  const hidden = showAll ? 0 : Math.max(0, messages.length - WELCOMES_SHOWN)
  const shown = hidden ? messages.slice(-WELCOMES_SHOWN) : messages
  const n = messages.length
  return (
    // a butter zone (highlights): its tint, corner glow and icon bubble; the rows are split by hairlines
    <div className="zone relative mx-auto max-w-xl px-4 pt-3.5 pb-1" style={toneVars('butter')}>
      {/* confetti stays up in the corner, clear of the text */}
      <span aria-hidden className="pointer-events-none absolute top-3 right-4 block h-7 w-20">
        {CONFETTI.map((c, i) => (
          <span key={c} className="absolute size-1.5 rounded-full" style={{ background: c, top: `${[60, 10, 70, 25, 45][i]}%`, left: `${8 + i * 20}%` }} />
        ))}
      </span>
      <p className="flex items-center gap-2.5 pr-20 font-display font-semibold text-ink">
        <span aria-hidden className="zone-icon size-9 rounded-[0.875rem]">
          <PartyPopper size={18} strokeWidth={2.4} />
        </span>
        {n > 1 ? t(`เพื่อนใหม่มาแล้ว ${n} คน!`, `${n} new friends are here!`) : t('มีเพื่อนใหม่มาแล้ว!', 'A new friend is here!')}
      </p>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-1 inline-flex min-h-11 items-center gap-1 rounded-full pr-2 text-xs font-semibold text-ink-soft transition-colors hover:text-ink"
        >
          <ChevronUp size={14} strokeWidth={2.6} aria-hidden />
          {t(`ดูอีก ${hidden} คน`, `Show ${hidden} more`)}
        </button>
      )}
      <ul className="mt-1 divide-y divide-line/70">
        {shown.map((m) => (
          <WelcomeRow key={m.id} message={m} {...row} />
        ))}
      </ul>
    </div>
  )
}

function WelcomeRow({ message, mine, people, me, isMine, onGreet }: { message: ChatMessage } & WelcomeProps) {
  // live cards carry the newcomer's id; demo cards only have the name in the text
  const self = isMine(message.userId)
  const parts = parseWelcome(message.text)
  const person = self ? me : (people.find((u) => u.id === message.userId) ?? (parts ? people.find((u) => u.name === parts.name) : undefined))
  const name = person?.name ?? parts?.name
  // sent as my own message, in my language; either language counts as already greeted
  const greetingTh = `ยินดีต้อนรับนะ ${name ?? 'เพื่อนใหม่'}! ดีใจที่ได้เจอ`
  const greetingEn = `Welcome, ${name ?? 'new friend'}! So glad you're here`
  const greeted = mine.some((m) => m.text === greetingTh || m.text === greetingEn)
  const face = <Avatar color={person?.color ?? 'sky'} size={44} face="wow" />
  const visit = parts?.visit ? t(`มาครั้งที่ ${parts.visit}`, `Visit #${parts.visit}`) : t('มาครั้งแรก', 'First visit')
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-2.5">
      <span className="row-span-2 self-start">
        {person && !self ? (
          <Link to={`/app/people/${person.id}`} aria-label={t(`ดูโปรไฟล์ ${person.name}`, `See ${person.name}'s profile`)} className="block rounded-full">
            {face}
          </Link>
        ) : (
          face
        )}
      </span>
      {parts ? (
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 leading-snug">
          <span className="max-w-full truncate font-display font-semibold text-ink">{name ? displayName(name) : ''}</span>
          <span className="text-xs font-semibold whitespace-nowrap text-ink-soft">{self ? t('เราเอง', "That's you") : visit}</span>
        </p>
      ) : (
        <p className="min-w-0 text-sm [overflow-wrap:anywhere] text-ink">{welcomeText(message.text)}</p>
      )}
      {self ? (
        <span />
      ) : (
        <Button
          size="sm"
          variant="secondary"
          disabled={greeted}
          icon={greeted ? <Check size={15} strokeWidth={2.8} aria-hidden /> : <Hand size={15} strokeWidth={2.4} aria-hidden />}
          onClick={() => onGreet(t(greetingTh, greetingEn), person?.id, true, name ? displayName(name) : undefined)}
          aria-label={greeted ? undefined : t(`ทักทาย ${name ?? 'เพื่อนใหม่'}`, `Say hi to ${name ?? 'the new friend'}`)}
        >
          {greeted ? t('ทักแล้ว', 'Said hi') : t('ทักทาย', 'Say hi')}
        </Button>
      )}
      {parts && (
        <p className="col-span-2 mt-0.5 line-clamp-2 text-sm [overflow-wrap:anywhere] text-ink-soft" title={parts.hook}>
          {parts.hook ? `“${parts.hook}”` : t('มาทักทายกันหน่อยนะ', 'Come say hi!')}
        </p>
      )}
    </li>
  )
}

/**
 * The room's welcome card, right above its oldest line: the room's mochi, its name and tagline (room colour),
 * so a short history doesn't leave a bare band under the top bar.
 */
function RoomIntro({ room }: { room: Room }) {
  return (
    <div className="zone mx-auto flex w-full max-w-sm flex-col items-center gap-2 px-5 pt-5 pb-4 text-center" style={toneVars(room.color)}>
      <Avatar color={room.color} size={72} face="happy" />
      {/* balanced lines: a narrow phone splits "ยินดีต้อนรับสู่ / ห้อง…" instead of leaving one word alone on the last line */}
      <p className="font-display text-lg leading-snug font-semibold text-balance [overflow-wrap:anywhere] text-ink">
        {t(`ยินดีต้อนรับสู่ห้อง${room.name}`, `Welcome to ${room.name}`)}
      </p>
      <p className="-mt-1 text-sm text-balance [overflow-wrap:anywhere] text-ink-soft">{room.tagline}</p>
    </div>
  )
}

/**
 * Quiet room (no messages yet): a small mint card in the middle of the chat with the room's mochi and one line.
 * The ready-made hellos stay in the composer's Ideas list, so a pick can be tweaked before it goes out.
 */
function QuietStart({ room, joined }: { room: Room; joined: boolean }) {
  const reduce = useReducedMotion()
  return (
    <div className="zone mx-auto flex w-full max-w-sm flex-col items-center gap-3 px-5 pt-6 pb-5 text-center" style={toneVars('mint')}>
      <span className="relative inline-flex">
        <Avatar color={room.color} size={88} face="wink" />
        <motion.span
          aria-hidden
          className="absolute -top-1 -right-3 flex size-9 items-center justify-center rounded-full bg-white text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)]"
          style={{ originX: 0.7, originY: 0.9 }}
          animate={reduce ? undefined : { rotate: [0, 18, -8, 18, 0] }}
          transition={{ duration: 1.2, repeat: 2, repeatDelay: 1.6 }}
        >
          <Hand size={18} strokeWidth={2.4} />
        </motion.span>
      </span>
      <div>
        <p className="font-display text-xl leading-snug font-semibold text-ink">{t('ห้องยังเงียบๆ อยู่เลย', "It's quiet in here")}</p>
        <p className="mt-1 text-sm [overflow-wrap:anywhere] text-ink-soft">
          {joined
            ? t('ทักเป็นคนแรกเลยไหม ใครแวะมาจะเจอคำทักของเรา', 'Be the first to say hi. The next person in will see it')
            : t('เข้าห้องแล้วทักเป็นคนแรกเลยนะ ใครแวะมาจะเจอคำทักของเรา', 'Join and be the first to say hi. The next person in will see it')}
        </p>
      </div>
    </div>
  )
}
