import { motion, useReducedMotion } from 'motion/react'
import { ChevronRight, MessageCircle, MessageCircleHeart, Radio, Send, Star } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { KineticText } from '@/components/motion'
import { Avatar, ButtonLink, PageHeader, Section, ShowMore, SignalMeter, Tabs, tabId, tabPanelId, Zone, zoneAction, type TabItem } from '@/components/ui'
import { useChats, useDataReady, useMatches, useMyId, usePeople } from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { known, t } from '@/lib/i18n'
import { onWavelength } from '@/lib/matching'
import { fadeUp, spring } from '@/lib/motion'
import { useProgress } from '@/lib/progress'
import type { Chat, MatchResult, User } from '@/lib/types'
import { useIsMine } from '@/pages/people/lib'
import { Rings } from '@/pages/people/profile/Rings'
import { ListSkeleton } from '@/pages/people/Skeleton'
import { ChatOptions } from './ChatOptions'
import { chatPhase, lastMessage, previewText, setAside, toneVars } from './lib'

const MotionLink = motion.create(Link)

/** hello cards (sent or waiting for us) shown before "ดูเพิ่ม" */
const FIRST_HELLOS = 3
/** chat rows shown before "ดูเพิ่ม" (more when an unread chat sits further down) */
const FIRST_CHATS = 6
/** fewer rows than this: the "find more people" card follows the list */
const SHORT_LIST = 4
/** a hello card's grid cell: an odd last card spans both columns, so no half-empty row */
const HELLO_ITEM = 'min-w-0 sm:last:odd:col-span-2'

interface Row {
  chat: Chat
  user: User
  match?: MatchResult
}

interface Suggestion {
  match: MatchResult
  user: User
}

type IsMine = (id: string) => boolean
type ChatTab = 'chats' | 'sent'

export default function ChatsPage() {
  const [params, setParams] = useSearchParams()
  const tab: ChatTab = params.get('tab') === 'sent' ? 'sent' : 'chats'
  const tabs: TabItem<ChatTab>[] = [
    { key: 'chats', label: t('แชท', 'Chats'), icon: <MessageCircle size={17} strokeWidth={2.4} /> },
    { key: 'sent', label: t('คำทักที่ส่งไป', 'Sent hellos'), icon: <Send size={16} strokeWidth={2.4} /> },
  ]
  const ready = useDataReady()
  const chats = useChats()
  const people = usePeople()
  const matches = useMatches()
  const isMine = useIsMine()
  const userId = useMyId()
  const { starredChats } = useProgress(userId)
  const stars = useMemo(() => new Set(Array.isArray(starredChats) ? starredChats : []), [starredChats])
  const users = useMemo(() => new Map(people.map((u) => [u.id, u])), [people])

  const { incoming, waiting, talking } = useMemo(() => {
    const byUser = new Map(matches.map((m) => [m.userId, m]))
    const rows = chats.flatMap((chat): Row[] => {
      const user = users.get(chat.withUserId)
      return user && !setAside(chat, isMine) ? [{ chat, user, match: byUser.get(user.id) }] : []
    })
    return {
      incoming: rows.filter((r) => chatPhase(r.chat) === 'incoming'),
      waiting: rows.filter((r) => chatPhase(r.chat) === 'ringing'),
      talking: rows.filter((r) => ['open', 'ended'].includes(chatPhase(r.chat)))
        .sort((a, b) => Number(stars.has(b.chat.id)) - Number(stars.has(a.chat.id))),
    }
  }, [chats, users, matches, isMine, stars])

  // the people page's "on your wavelength" list (same matches, no new fetch), minus anyone we already have a chat with
  const suggestions = useMemo(() => {
    const talking = new Set(chats.map((c) => c.withUserId))
    return onWavelength(matches)
      .flatMap((match): Suggestion[] => {
        const user = talking.has(match.userId) ? undefined : users.get(match.userId)
        return user ? [{ match, user }] : []
      })
      .slice(0, 3)
  }, [matches, chats, users])

  // the chat list starts short, but never hides an unread chat behind "ดูเพิ่ม"
  const lastUnread = talking.reduce((at, r, i) => (r.chat.unread > 0 ? i : at), -1)
  const firstChats = Math.max(FIRST_CHATS, lastUnread + 1)
  // a short list ends early: one friendly way on under it, so the page never trails off into a bare gap
  // (an empty chats tab has its own "find people" button)
  const shown = tab === 'sent' ? waiting.length : incoming.length + talking.length
  const findMore = ready && shown < SHORT_LIST && (tab === 'sent' || shown > 0)

  return (
    <div>
      <PageHeader title={<KineticText text={t('แชท', 'Chats')} />} subtitle={t('คุยกับเพื่อนที่คลื่นตรงกัน', 'Talk with friends on your wavelength')} />
      <Tabs
        items={tabs}
        value={tab}
        idBase="chats"
        className="w-full sm:w-fit"
        onChange={(next) => setParams((p) => {
          if (next === 'sent') p.set('tab', next)
          else p.delete('tab')
          return p
        }, { replace: true })}
      />

      <div role="tabpanel" id={tabPanelId('chats', tab)} aria-labelledby={tabId('chats', tab)}>
        {!ready ? (
          <ListSkeleton count={3} label={t('กำลังโหลดแชท…', 'Loading chats…')} />
        ) : tab === 'sent' ? (
          // the tab names the list and each card says "waiting", so no section title repeats it
          waiting.length ? (
            <motion.div variants={fadeUp} initial="hidden" animate="show" className="mt-4">
              <ShowMore
                items={waiting}
                initial={FIRST_HELLOS}
                getKey={(r) => r.chat.id}
                listClassName="grid gap-3 sm:grid-cols-2"
                itemClassName={HELLO_ITEM}
                moreLabel={(n) => t(`ดูคำทักเพิ่ม (อีก ${n})`, `Show more hellos (${n} more)`)}
                render={(r) => <HelloCard row={r} isMine={isMine} />}
              />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={spring.gentle}
              className="card mt-4 flex flex-col items-center gap-2 px-6 py-6 text-center"
            >
              <Avatar color="pink" size={72} face="sleepy" />
              <p className="font-display text-[1.0625rem] font-semibold text-ink-soft">{t('ยังไม่มีคำทักที่รอตอบรับ', 'No sent hellos waiting for a reply')}</p>
            </motion.div>
          )
        ) : incoming.length === 0 && talking.length === 0 ? (
          <EmptyChats />
        ) : (
          <motion.div variants={fadeUp} initial="hidden" animate="show">
            {incoming.length > 0 && (
              <Section
                tone="pink"
                icon={<MessageCircleHeart size={18} strokeWidth={2.4} />}
                title={t('มีคนทักแชทมา', 'Someone said hi')}
                note={t('ตอบรับหรือไว้ก่อนก็ได้', 'Accept, or maybe later')}
              >
                <ShowMore
                  items={incoming}
                  initial={FIRST_HELLOS}
                  getKey={(r) => r.chat.id}
                  listClassName="grid gap-3 sm:grid-cols-2"
                  itemClassName={HELLO_ITEM}
                  moreLabel={(n) => t(`ดูคำทักเพิ่ม (อีก ${n})`, `Show more hellos (${n} more)`)}
                  render={(r) => <HelloCard row={r} incoming isMine={isMine} />}
                />
              </Section>
            )}

            {talking.length > 0 && (
              // rows run edge to edge (an unread one is a full-width butter band), so the card clips them;
              // with no "ดูเพิ่ม" under the list the last row sits on the card's bottom edge
              <Zone
                tone="sky"
                icon={<MessageCircle size={18} strokeWidth={2.4} />}
                title={t('แชทของเรา', 'My chats')}
                className="mt-4 overflow-hidden"
                bodyClassName={talking.length > firstChats ? '' : 'pb-0'}
              >
                <ShowMore
                  items={talking}
                  initial={firstChats}
                  step={FIRST_CHATS}
                  getKey={(r) => r.chat.id}
                  listClassName="-mx-[var(--zone-pad)] divide-y divide-line/70 border-t border-line/70"
                  moreLabel={(n) => t(`ดูแชทเพิ่ม (อีก ${n})`, `Show more chats (${n} more)`)}
                  render={(r) => <ChatRow row={r} isMine={isMine} userId={userId} starred={stars.has(r.chat.id)} />}
                />
              </Zone>
            )}
          </motion.div>
        )}
        {findMore && <FindMore people={suggestions} />}
      </div>
    </div>
  )
}

function ChatRow({ row: { chat, user: u, match }, isMine, userId, starred }: { row: Row; isMine: IsMine; userId: string; starred: boolean }) {
  const last = lastMessage(chat)
  const unread = chat.unread > 0
  const ended = chatPhase(chat) === 'ended'
  const reduce = useReducedMotion()
  return (
    <div className={`flex items-center pr-[calc(var(--zone-pad)-0.5rem)] transition-colors ${unread ? 'bg-butter-light' : 'hover:bg-surface-2'}`}>
      <MotionLink
        to={`/app/chats/${chat.id}`}
        data-cursor={t('เปิดแชท', 'Open chat')}
        whileTap={{ scale: 0.985 }}
        transition={spring.bouncy}
        className="flex min-h-19 min-w-0 flex-1 items-center gap-3 py-3 pl-[var(--zone-pad)]"
      >
        <Avatar color={u.color} size={52} online={u.isOnline} face={ended ? 'sleepy' : unread ? 'talk' : 'smile'} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className={`truncate font-display text-[1.0625rem] leading-snug ${unread ? 'font-bold' : 'font-semibold'}`}>{u.name}</span>
            {/* butter fill, ink outline: a butter-shade star alone is 1.6:1 on white and vanishes on the unread band */}
            {starred && <Star size={15} fill="var(--color-butter)" strokeWidth={2.2} className="shrink-0 text-ink" aria-label={t('ติดดาวแล้ว', 'Starred')} />}
            {ended ? (
              <span className="shrink-0 rounded-full bg-cream-2 px-2 text-xs font-semibold text-ink-soft">{t('ปิดแชทแล้ว', 'Closed')}</span>
            ) : (
              match && <SignalMeter level={match.level} size="xs" showLabel={false} className="shrink-0" />
            )}
          </span>
          <span className={`mt-0.5 block truncate text-sm ${unread ? 'font-semibold text-ink' : 'text-ink-soft'}`}>{previewText(chat, isMine)}</span>
        </span>
        {/* time on top, the unread count under it: one tidy column on the right */}
        <span className="flex shrink-0 flex-col items-end gap-1 self-stretch justify-center">
          <span className={`text-xs ${unread ? 'font-semibold text-ink' : 'text-ink-soft'}`}>{known(last?.at)}</span>
          {unread ? (
            <motion.span
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={spring.bouncy}
              className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-coral px-1.5 font-display text-xs leading-none font-semibold text-ink shadow-[inset_0_-2px_0_rgb(59_38_34/0.12)]"
            >
              {chat.unread > 99 ? '99+' : chat.unread}
              <span className="sr-only">{t(' ข้อความใหม่', chat.unread === 1 ? ' new message' : ' new messages')}</span>
            </motion.span>
          ) : (
            <span aria-hidden className="h-6" />
          )}
        </span>
      </MotionLink>
      <ChatOptions chat={chat} name={u.name} userId={userId} starred={starred} />
    </div>
  )
}

/** A hello still waiting: one we sent, or (incoming) one waiting for our answer. Lies flat as a tile in its zone. */
function HelloCard({ row: { chat, user: u, match }, incoming = false, isMine }: { row: Row; incoming?: boolean; isMine: IsMine }) {
  const opener = [...chat.messages].reverse().find((m) => (incoming ? m.userId === u.id : isMine(m.userId)))
  const p = MOCHI[u.color]
  return (
    <MotionLink
      to={`/app/chats/${chat.id}`}
      data-cursor={t('เปิดแชท', 'Open chat')}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={spring.bouncy}
      className="card flex h-full flex-col gap-3 p-3.5"
    >
      <span className="flex items-center gap-3">
        <span className="relative flex size-14 shrink-0 items-center justify-center">
          <Rings color={p.shade} size={52} count={2} speed={2.2} />
          <Avatar color={u.color} size={50} face={incoming ? 'talk' : 'wow'} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[1.0625rem] leading-snug font-semibold">{u.name}</span>
          {/* wraps instead of truncating: "แตะเพื่อตอบรับ" (tap to accept) must not be cut at 320-360px */}
          <span className="flex items-start gap-1.5 text-xs text-ink-soft">
            {incoming ? (
              <MessageCircleHeart size={14} strokeWidth={2.4} className="mt-[3px] shrink-0" aria-hidden />
            ) : (
              <Send size={13} strokeWidth={2.4} className="mt-[3.5px] shrink-0" aria-hidden />
            )}
            <span className="min-w-0">{incoming ? t('ทักแชทมา แตะเพื่อตอบรับ', 'Said hi. Tap to accept') : t('รอเขาตอบรับ', 'Waiting for them to accept')}</span>
          </span>
        </span>
        {match && <SignalMeter level={match.level} size="xs" showLabel={false} className="shrink-0" />}
      </span>
      {opener && (
        // the clamp sits inside the padding, so no third line peeks out under it; no ring: a fill alone,
        // so the card (or its flat tile in a zone) is the only frame
        <span
          className={`max-w-[92%] rounded-[1.25rem] px-3.5 py-2 text-sm text-ink ${
            incoming ? 'self-start rounded-bl-md bg-white' : 'self-end rounded-br-md bg-peach-light'
          }`}
        >
          <span className="line-clamp-2 [overflow-wrap:anywhere]">{opener.text}</span>
        </span>
      )}
    </MotionLink>
  )
}

/**
 * Under a short list (or an empty sent tab): up to three people on our wavelength we have no chat
 * with yet, as rows like the chat list's, with "see all" to the people page. With nobody to
 * suggest, one compact link card to the people page instead.
 */
function FindMore({ people }: { people: Suggestion[] }) {
  const reduce = useReducedMotion()
  if (people.length)
    return (
      <motion.div variants={fadeUp} initial={reduce ? false : 'hidden'} animate="show" className="mt-4">
        <Zone
          tone="lavender"
          icon={<Radio size={18} strokeWidth={2.4} />}
          // short title and note: both keep one line beside "see all" (icon only below 360px)
          title={t('คลื่นเดียวกัน', 'On your wave')}
          note={t('ยังไม่เคยทักกัน', "Haven't said hi yet")}
          action={
            <Link to="/app/people" className={zoneAction}>
              <span className="max-[359px]:sr-only">{t('ดูทั้งหมด', 'See all')}</span>
              <ChevronRight size={16} strokeWidth={2.6} aria-hidden />
            </Link>
          }
          // rows edge to edge, the same as "แชทของเรา" above
          className="overflow-hidden"
          bodyClassName="pb-0"
        >
          <ul className="-mx-[var(--zone-pad)] divide-y divide-line/70 border-t border-line/70">
            {people.map(({ match, user: u }) => (
              <li key={u.id}>
                <MotionLink
                  to={`/app/people/${u.id}`}
                  data-cursor={t('ดูโปรไฟล์', 'View profile')}
                  whileTap={{ scale: 0.985 }}
                  transition={spring.bouncy}
                  className="flex min-h-16 items-center gap-3 px-[var(--zone-pad)] py-2.5 transition-colors hover:bg-surface-2"
                >
                  <Avatar color={u.color} size={44} online={u.isOnline} face={u.face ?? (match.level >= 4 ? 'happy' : 'smile')} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink">{u.name}</span>
                      <SignalMeter level={match.level} size="xs" showLabel={false} className="shrink-0" />
                    </span>
                    {match.reasons[0] && <span className="block truncate text-xs text-ink-soft">{match.reasons[0].text}</span>}
                  </span>
                  <ChevronRight size={18} strokeWidth={2.4} className="shrink-0 text-ink-soft" aria-hidden />
                </MotionLink>
              </li>
            ))}
          </ul>
        </Zone>
      </motion.div>
    )
  return (
    <MotionLink
      to="/app/people"
      variants={fadeUp}
      initial={reduce ? false : 'hidden'}
      animate="show"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={spring.bouncy}
      className="card mt-4 flex min-h-19 items-center gap-3 p-4"
    >
      <span className="zone-icon size-12 rounded-[1.125rem]" style={toneVars('lavender')} aria-hidden>
        <Radio size={22} strokeWidth={2.4} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[1.0625rem] leading-snug font-semibold text-ink">{t('หาเพื่อนคลื่นเดียวกันเพิ่ม', 'Find more people on your wavelength')}</span>
        <span className="mt-0.5 block text-xs text-ink-soft">{t('ดูว่าใครชอบเรื่องเดียวกับเรา', 'See who likes what you like')}</span>
      </span>
      <ChevronRight size={20} strokeWidth={2.4} className="shrink-0 text-ink-soft" aria-hidden />
    </MotionLink>
  )
}

function EmptyChats() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring.gentle}
      className="card relative mt-4 flex flex-col items-center gap-3 overflow-hidden px-6 py-8 text-center"
    >
      {/* two mochi on one wave */}
      <div className="relative flex items-end gap-1">
        <Avatar color="peach" size={80} face="wink" />
        <svg width="72" height="32" viewBox="0 0 96 40" aria-hidden className="mb-6 text-lavender-shade">
          <path
            d="M4 26c6 0 6-12 12-12s6 12 12 12 6-12 12-12 6 12 12 12 6-12 12-12 6 12 12 12 6-12 12-12"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
        <Avatar color="mint" size={68} face="sleepy" />
      </div>
      <h2 className="font-display text-xl font-semibold">{t('ยังไม่มีแชทเลย', 'No chats yet')}</h2>
      <p className="max-w-xs text-ink-soft">
        {t(
          'ลองทักแชทหาคนที่คลื่นตรงกันดูสิ บางทีเขาอาจรอให้ใครสักคนทักอยู่ก็ได้',
          'Try saying hi to someone on your wavelength. They might be waiting for someone to message them.',
        )}
      </p>
      <ButtonLink to="/app/people" size="lg" block icon={<Radio size={20} aria-hidden />} className="mt-1 max-w-xs">
        {t('ไปหาคนคลื่นเดียวกัน', 'Find people on your wavelength')}
      </ButtonLink>
    </motion.div>
  )
}
