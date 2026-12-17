import { MessageCircle, MessageCircleHeart, Search } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar, ButtonLink, ReasonIcon, SignalMeter } from '@/components/ui'
import { useChats } from '@/data/hooks'
import { tagOf } from '@/data/tags'
import { MOCHI } from '@/lib/colors'
import { known, t } from '@/lib/i18n'
import type { MatchResult, User } from '@/lib/types'
import { chatToOpen } from '@/pages/chats/lib'
import { ageLabel, statusLabel } from './lib'

/** a line may break after a dot, never before one (no line starting with "· ") */
const SEP = '\u00a0· '

/**
 * One person as a row card: who they are (three short lines beside the mochi, never cut), their
 * bio, why the waves line up, then what they like and the chat button. Tap anywhere else for the
 * profile. From a search, the last line shows what matched.
 */
export function PersonRow({ match, user, myAge, matchingInterests }: { match?: MatchResult; user: User; myAge: number; matchingInterests?: string[] }) {
  const chat = chatToOpen(useChats(), user.id)
  const interests = matchingInterests ?? [...new Set([...user.loves, ...user.tags])].flatMap((id) => tagOf(id)?.label ?? []).slice(0, 3)
  // the strongest reason on the row; the hero and the profile carry the rest
  const reason = match?.reasons[0]
  const profilePath = `/app/people/${user.id}`
  const chatLabel = chat ? t('ไปที่แชท', 'Go to chat') : t('ทักแชท', 'Say hi')
  const bio = user.bio.trim()

  return (
    // squishes only when the card itself is pressed, not the chat button on it
    <article className="card relative flex h-full flex-col gap-2 px-3.5 py-3 transition-[scale,translate,box-shadow] duration-150 ease-squish has-[.row-link:active]:scale-[0.985] pointer-fine:hover:-translate-y-0.5 pointer-fine:hover:shadow-[var(--shadow-lift)]">
      <div className="flex items-center gap-3">
        <Avatar color={user.color} size={52} online={user.isOnline} face={user.face ?? (match && match.level >= 4 ? 'happy' : 'smile')} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="min-w-0 truncate font-display text-[1.0625rem] leading-snug font-semibold">
              {/* the link's ::after covers the whole card: one big tap target */}
              <Link
                to={profilePath}
                aria-label={t(`ดูโปรไฟล์ของ ${user.name}`, `View ${user.name}'s profile`)}
                className="row-link outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-[3px] focus-visible:after:ring-focus"
              >
                {user.name}
              </Link>
            </h3>
            {match && <SignalMeter level={match.level} size="xs" showLabel={false} className="shrink-0" />}
          </div>
          {/* age · area and the status on their own lines: each fits whole at 320px (snug: truncate never clips tone marks) */}
          <p className="truncate text-xs leading-snug text-ink-soft">{[ageLabel(myAge, user.age), known(user.province)].filter(Boolean).join(' · ')}</p>
          <p className="truncate text-xs leading-snug text-ink-soft">{statusLabel(user)}</p>
        </div>
      </div>

      {bio && <p className="line-clamp-2 text-sm leading-snug [overflow-wrap:anywhere] text-ink">{bio}</p>}

      {reason && (
        <ul aria-label={t('ทำไมคลื่นตรงกัน', 'Why your waves line up')}>
          <li className="flex min-w-0 items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm leading-snug text-ink" style={{ background: MOCHI[user.color].light }}>
            <span className="inline-flex shrink-0 rounded-full bg-white p-0.5 [&>span]:mt-0">
              <ReasonIcon kind={reason.kind} />
            </span>
            <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{reason.text}</span>
          </li>
        </ul>
      )}

      {/* pinned to the bottom, so cards side by side (xl) line up; the interests keep one line (ellipsis,
          the full list in the title and on the profile), centred on the button */}
      <div className="mt-auto flex items-center gap-2.5">
        {interests.length > 0 ? (
          matchingInterests ? (
            <p className="flex min-w-0 flex-1 items-center gap-1.5 text-sm leading-snug text-ink" title={interests.join(' · ')}>
              <Search size={14} strokeWidth={2.6} className="shrink-0 text-coral-deep" aria-hidden />
              <span className="sr-only">{t('ความสนใจที่ตรงกับคำค้น', 'Matching interests')}: </span>
              <span className="truncate font-semibold">{interests.join(SEP)}</span>
            </p>
          ) : (
            <p className="min-w-0 flex-1 truncate text-sm leading-snug text-ink-soft" title={interests.join(' · ')}>
              <span className="font-semibold text-ink">{t('ชอบ', 'Interests')}</span>{SEP}{interests.join(SEP)}
            </p>
          )
        ) : (
          <span className="flex-1" />
        )}
        {/* the same chat button as the home page's top matches; sits above the card's link */}
        <ButtonLink
          to={chat ? `/app/chats/${chat.id}` : `${profilePath}?send=1`}
          variant={chat ? 'soft' : 'secondary'}
          size="sm"
          icon={chat ? <MessageCircle size={17} aria-hidden /> : <MessageCircleHeart size={17} aria-hidden />}
          aria-label={t(`${chatLabel}กับ ${user.name}`, `${chatLabel} · ${user.name}`)}
          className="z-10 h-11 shrink-0 px-3 min-[360px]:px-4"
        >
          <span className="max-[359px]:sr-only">{chatLabel}</span>
        </ButtonLink>
      </div>
    </article>
  )
}
