import { motion, useReducedMotion } from 'motion/react'
import { ChevronRight, Clock3, DoorOpen, Languages, Megaphone, MessagesSquare, Pencil, Quote, Smile, Sparkles, Star } from 'lucide-react'
import { Link } from 'react-router'
import { AllDayChip, Chip, RoomIcon, Section, ShowMore, TagChip, zoneAction } from '@/components/ui'
import { useIntents, useRooms } from '@/data/hooks'
import { chatStyleLabel, isAllDay, ONLINE_LABEL, promptKey, promptLabel, tagKey, tagOf } from '@/data/tags'
import { known, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { MatchResult, MochiColor, User } from '@/lib/types'
import { SameButton } from '@/pages/chats/SameButton'
import { InviteCard } from '../InviteCard'

/** a small bubble in the zone's light tint, for a row's icon */
const ROW_ICON = 'inline-flex size-9 shrink-0 items-center justify-center rounded-[0.875rem] bg-[var(--zone-light)] text-[var(--zone-ink)]'

/** How they like to chat, which languages and when they're around. */
export function AboutBlock({ user, edits, tone = 'mint' }: { user: User; edits?: { style: () => void; online: () => void }; tone?: MochiColor }) {
  const rows = [
    {
      key: 'style',
      icon: <MessagesSquare size={18} strokeWidth={2.4} aria-hidden />,
      label: t('สไตล์การคุย', 'Chat style'),
      edit: edits?.style,
      editLabel: t('แก้สไตล์การคุย', 'Edit chat style'),
      emptyLabel: t('เลือกสไตล์', 'Pick a style'),
      chips: user.chatStyle.map((s) => (
        <Chip key={s} size="sm" color={user.color}>
          {chatStyleLabel(s)}
        </Chip>
      )),
    },
    {
      key: 'lang',
      icon: <Languages size={18} strokeWidth={2.4} aria-hidden />,
      label: t('ภาษา', 'Languages'),
      chips: user.languages.map((l) => (
        <Chip key={l} size="sm" color="sky">
          {known(l)}
        </Chip>
      )),
    },
    {
      key: 'online',
      icon: <Clock3 size={18} strokeWidth={2.4} aria-hidden />,
      label: t('ออนไลน์บ่อย', 'Usually online'),
      edit: edits?.online,
      editLabel: t('แก้ช่วงที่มักออนไลน์', "Edit when I'm usually online"),
      emptyLabel: t('เลือกช่วงเวลา', 'Pick times'),
      chips: isAllDay(user.online)
        ? [<AllDayChip key="all-day" />]
        : user.online.map((o) => (
            <Chip key={o} size="sm" color="mint">
              {ONLINE_LABEL[o]}
            </Chip>
          )),
    },
  ].filter((r) => r.chips.length || r.edit)
  if (!rows.length) return null
  return (
    <Section tone={tone} icon={<Smile size={20} strokeWidth={2.4} />} title={edits ? t('สไตล์ของเรา', 'My style') : t(`สไตล์ของ${user.name}`, `${user.name}'s style`)}>
      <dl className="-my-3 divide-y divide-line/70">
        {rows.map((r) => (
          // the icon sits beside the whole row; phones: a small label, the chips right under it; sm+: one line.
          // Source order stays label, values, Edit (the grid places Edit at the row's end)
          <div key={r.key} className="relative grid min-h-15 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-3 pl-12 sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:gap-x-3">
            <dt className="min-w-0 truncate text-sm font-semibold text-ink-soft">
              <span className={`${ROW_ICON} absolute top-1/2 left-0 -translate-y-1/2`}>{r.icon}</span>
              {r.label}
            </dt>
            {r.chips.length > 0 && <dd className="col-span-2 flex min-w-0 flex-wrap items-center gap-1.5 sm:col-span-1 sm:col-start-2 sm:row-start-1">{r.chips}</dd>}
            {r.edit && (
              <dd className="col-start-2 row-start-1 sm:col-start-3">
                <button type="button" className={zoneAction} onClick={r.edit} aria-label={r.chips.length ? r.editLabel : undefined}>
                  {/* the same pencil pill as the Me page's zone "แก้" (word hides under 360px there too) */}
                  {r.chips.length ? (
                    <>
                      <Pencil size={16} strokeWidth={2.4} aria-hidden /> <span className="max-[359px]:sr-only">{t('แก้', 'Edit')}</span>
                    </>
                  ) : (
                    r.emptyLabel
                  )}
                </button>
              </dd>
            )}
          </div>
        ))}
      </dl>
    </Section>
  )
}

/** What they like: the ones we share first (bigger), then the rest. */
export function TagsBlock({ match, user }: { match: MatchResult; user: User }) {
  const shared = new Set(match.sharedTags.map((s) => tagKey(s.tag.id)))
  const others = user.tags.flatMap((id) => (shared.has(tagKey(id)) ? [] : (tagOf(id) ?? [])))
  if (!shared.size && !others.length) return null

  return (
    <Section
      tone="pink"
      icon={<Sparkles size={20} strokeWidth={2.4} />}
      title={shared.size ? t('ชอบเหมือนกัน', 'You both like') : t('เรื่องที่ชอบ', 'Interests')}
      note={shared.size ? t(`ตรงกัน ${shared.size} เรื่อง`, `${shared.size} in common`) : undefined}
    >
      {shared.size > 0 && (
        <ul className="flex flex-wrap gap-2">
          {match.sharedTags.map((s) => (
            <li key={s.tag.id} className="max-w-full">
              <TagChip tag={s.tag} rare={s.rare} />
            </li>
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <div className={shared.size ? 'mt-4 border-t border-line/70 pt-3' : ''}>
          {shared.size > 0 && <h3 className="mb-2 text-sm font-semibold text-ink-soft">{t('ชอบอีก', 'Also likes')}</h3>}
          <ShowMore
            items={others}
            initial={8}
            getKey={(tag) => tag.id}
            listClassName="flex flex-wrap gap-1.5"
            itemClassName="max-w-full"
            render={(tag) => (
              <Chip size="sm" icon={user.loves.includes(tag.id) ? <Star size={12} strokeWidth={2.6} className="fill-butter" aria-label={t('รักมาก', 'Love it')} /> : undefined}>
                {tag.label}
              </Chip>
            )}
          />
        </div>
      )}
    </Section>
  )
}

export function PromptsBlock({ user }: { user: User }) {
  const sames = useMoshi((s) => s.sames)
  const toggleSame = useMoshi((s) => s.toggleSame)
  const reduce = useReducedMotion()
  if (!user.prompts.length) return null
  return (
    <Section tone="butter" icon={<Quote size={20} strokeWidth={2.4} />} title={t(`เรื่องเล่าของ${user.name}`, `${user.name}'s stories`)}>
      <ShowMore
        items={user.prompts}
        initial={2}
        getKey={(pa, i) => `${promptKey(pa)}-${i}`}
        // an odd last story spans both columns, so no half-empty row
        listClassName="grid gap-3 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2"
        render={(pa, i) => {
          // the story it belongs to (a question of their own goes by the question's fingerprint)
          const id = `prompt:${user.id}:${promptKey(pa)}`
          const textId = `story-${user.id}-${i}`
          return (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18, rotate: i % 2 ? 1.2 : -1.2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ ...spring.soft, delay: Math.min(i, 3) * 0.06 }}
              className="tile relative flex h-full flex-col overflow-hidden p-4"
            >
              <Quote size={34} strokeWidth={2.2} aria-hidden className="absolute top-2 right-3 text-[var(--zone-shade)]" />
              <p className="relative pr-10 text-sm font-semibold text-ink-soft">{promptLabel(pa) ?? t('เล่าให้ฟังหน่อย', 'Tell us something')}</p>
              <p id={textId} className="relative mt-1.5 font-display text-lg leading-normal break-words text-ink">
                “{pa.text}”
              </p>
              <div className="relative mt-auto pt-2">
                <SameButton active={sames.includes(id)} onToggle={() => toggleSame(id)} describedBy={textId} />
              </div>
            </motion.div>
          )
        }}
      />
    </Section>
  )
}

/** Their "ชวนเล่น" posts, each with the real "ฉันด้วย". */
export function IntentsBlock({ user }: { user: User }) {
  const intents = useIntents({ userId: user.id })
  if (!intents.length) return null
  return (
    <Section tone="peach" icon={<Megaphone size={20} strokeWidth={2.4} />} title={t(`${user.name}กำลังชวน`, `${user.name}'s invites`)}>
      <ShowMore items={intents} initial={2} getKey={(i) => i.id} listClassName="grid gap-3 lg:grid-cols-2" render={(i) => <InviteCard intent={i} poster={user} />} />
    </Section>
  )
}

export function RoomsBlock({ user }: { user: User }) {
  const myRooms = useMoshi((s) => s.me.rooms)
  const allRooms = useRooms()
  const rooms = user.rooms.flatMap((id) => allRooms.find((r) => r.id === id) ?? [])
  if (!rooms.length) return null
  return (
    <Section tone="mint" icon={<DoorOpen size={20} strokeWidth={2.4} />} title={t(`ห้องที่${user.name}อยู่`, `${user.name}'s rooms`)}>
      <ShowMore
        items={rooms}
        initial={4}
        getKey={(room) => room.id}
        // tiles all as tall as the tallest (a "you're here too" line adds one); an odd last room spans both columns
        listClassName="grid auto-rows-fr gap-3 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2"
        render={(room) => (
          <Link
            to={`/app/rooms/${room.id}`}
            className="tile flex h-full min-h-16 items-center gap-3 p-2.5 pr-3 transition-[scale,background-color] duration-150 ease-squish hover:bg-white active:scale-[0.98]"
          >
            <RoomIcon room={room} size={44} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[1.0625rem] font-semibold text-ink">{room.name}</span>
              {myRooms.includes(room.id) && !room.isLobby && <span className="block truncate text-xs text-ink-soft">{t('เราก็อยู่ห้องนี้', "You're here too")}</span>}
            </span>
            <ChevronRight size={18} strokeWidth={2.4} aria-hidden className="shrink-0 text-ink-soft" />
          </Link>
        )}
      />
    </Section>
  )
}
