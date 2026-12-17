// Chat bubbles shared by the room chat and an event's chat: someone else's line (with their
// face, name and the ⋯ for reporting or blocking) and my own line.
import { Fragment } from 'react'
import { Link } from 'react-router'
import { Avatar } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { known, t } from '@/lib/i18n'
import type { ChatMessage, User } from '@/lib/types'
import { ReactedBadge, SameToggle, type StackPerson } from '../bits'
import { MoreButton } from './MessageActions'

/** Splits "@name" mentions out so they can be highlighted. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(@\S+)/).map((part, i) =>
        part.startsWith('@') ? (
          <b key={i} className="rounded-md bg-butter-light px-1 font-semibold">
            {part}
          </b>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}

export function TheirBubble({
  message: m,
  author,
  byId,
  hostIds,
  head,
  me,
  same = false,
  onSame,
  onMore,
  unknownName,
}: {
  message: ChatMessage
  /** undefined: someone we can't see any more (left, or blocked) */
  author: User | undefined
  byId: Map<string, User>
  /** the room's hosts: their name carries the "พี่โมชิ" pill */
  hostIds: readonly string[]
  head: boolean
  me: User
  same?: boolean
  /** "เหมือนกัน!" on this line; left out where reactions don't reach the author yet */
  onSame?: () => void
  /** ⋯ pressed: report the message or block its author */
  onMore?: (el: HTMLButtonElement) => void
  /** the name shown for someone we can't see (default "เพื่อนในห้อง") */
  unknownName?: string
}) {
  const u = author ?? { id: m.userId, name: unknownName ?? t('เพื่อนในห้อง', 'Room member'), color: 'cream' as const, isOnline: false }
  const host = hostIds.includes(u.id)
  const people: StackPerson[] = [
    ...(same ? [{ id: 'me', color: me.color, face: 'happy' as const }] : []),
    ...(m.sameBy ?? []).map((id) => byId.get(id)).filter((p): p is User => !!p),
  ]
  return (
    // group/msg: with a mouse, the ⋯ shows while this message is hovered or has focus inside
    <div className="group/msg flex items-start gap-2.5">
      <div className="w-9 shrink-0">
        {head &&
          (author ? (
            // 36px face, 44px to hit
            <Link to={`/app/people/${u.id}`} aria-label={t(`ดูโปรไฟล์ ${u.name}`, `See ${u.name}'s profile`)} className="relative block rounded-full after:absolute after:-inset-1">
              <Avatar color={u.color} size={36} online={u.isOnline} ring={host} />
            </Link>
          ) : (
            <Avatar color={u.color} size={36} />
          ))}
      </div>
      <div className="flex max-w-[82%] min-w-0 flex-col items-start sm:max-w-[75%]">
        {head && (
          <p className="mb-1 flex flex-wrap items-center gap-x-1.5 pl-1 text-xs leading-normal">
            <span className="font-display text-sm font-semibold text-ink">{u.name}</span>
            {host && <span className="rounded-full bg-butter-light px-2 font-semibold text-ink">{t('พี่โมชิ', 'Mochi host')}</span>}
            <span className="text-ink-soft">{known(m.at)}</span>
          </p>
        )}
        {/* white clay; the first line of a run gets the little tail by the face */}
        <p
          className={`max-w-full rounded-[1.375rem] bg-white px-4 py-2.5 leading-relaxed [overflow-wrap:anywhere] text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)] ${head ? 'rounded-tl-md' : ''}`}
        >
          <RichText text={m.text} />
        </p>
        {(onSame || onMore) && (
          // tucked under the bubble's edge like stickers (clear of its last line); gap-2: the ⋯'s wider hit area stays clear of "เหมือนกัน!"
          <div className="relative -mt-2 flex flex-wrap items-center gap-2 pl-2.5">
            {onSame && <SameToggle on={same} onToggle={onSame} people={people} />}
            {onMore && <MoreButton name={author ? u.name : undefined} onOpen={onMore} />}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * My own line: the same warm peach bubble as a one-to-one chat (MessageList), whatever my mochi's colour, so "me"
 * reads the same everywhere (peach = me). `me` stays in the props for callers.
 */
export function MyBubble({ message: m }: { message: ChatMessage; me: User }) {
  return (
    <div className="flex flex-col items-end">
      <p
        className="max-w-[82%] rounded-[1.375rem] rounded-br-md px-4 py-2.5 leading-relaxed [overflow-wrap:anywhere] text-ink shadow-[inset_0_-2px_0_rgb(201_92_64/0.12),inset_0_1.5px_0_rgb(255_255_255/0.75),0_10px_22px_-14px_rgb(201_92_64/0.55)] sm:max-w-[75%]"
        style={{ background: `linear-gradient(160deg, ${MOCHI.peach.light}, ${MOCHI.peach.base})` }}
      >
        <RichText text={m.text} />
      </p>
      <div className="mt-1 flex max-w-[82%] flex-wrap items-center justify-end gap-x-2 gap-y-1 sm:max-w-[75%]">
        <ReactedBadge ids={m.sameBy} />
        <span className="mr-1 text-xs text-ink-soft">{known(m.at)}</span>
      </div>
    </div>
  )
}
