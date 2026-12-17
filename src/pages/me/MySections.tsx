import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Clock3, DoorOpen, Heart, PartyPopper, Pencil, Plus, Quote, Search, Star, Trash2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Button, ButtonLink, Chip, IconButton, RoomIcon, Section, ShowMore, TagChip, zoneAction } from '@/components/ui'
import { useCatalog } from '@/data/catalog'
import { useRooms } from '@/data/hooks'
import { promptKey, promptLabel, tagOf } from '@/data/tags'
import { CATEGORY_COLOR } from '@/lib/colors'
import { known, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { Intent, MochiColor } from '@/lib/types'
import { TEMPLATE_LABEL, WHEN_LABEL } from '@/pages/people/lib'
import { ReactedBadge } from '@/pages/rooms/bits'

/** each section shows this many, then "ดูเพิ่ม" */
const FIRST = 3

/** "แก้" in a zone's title band; the screen-reader name says what it edits */
const EditLink = ({ onClick, label, what }: { onClick: () => void; label: string; what: string }) => (
  <button type="button" onClick={onClick} aria-label={what} className={zoneAction}>
    {/* the word steps aside on the narrowest phones so the title keeps one line */}
    <Pencil size={16} strokeWidth={2.4} aria-hidden /> <span className="max-[359px]:sr-only">{label}</span>
  </button>
)

/** An empty section: a soft well with one line, and the one thing to do about it (a secondary button: the page's main one is in "คลื่นชัดขึ้น"). */
function Empty({ text, children }: { text: ReactNode; children: ReactNode }) {
  return (
    <div className="tile flex flex-col items-center gap-3 px-4 py-5 text-center">
      <p className="max-w-sm text-ink-soft">{text}</p>
      {children}
    </div>
  )
}

export function MyTags({ onEdit }: { onEdit: () => void }) {
  const me = useMoshi((s) => s.me)
  const loves = me.tags.filter((id) => me.loves.includes(id))
  // starred first, so the first few are the ones I love most
  const ordered = [...loves, ...me.tags.filter((id) => !me.loves.includes(id))].filter((id) => !!tagOf(id))
  return (
    <Section
      tone="pink"
      icon={<Heart size={20} strokeWidth={2.4} />}
      title={t('เรื่องที่ชอบ', 'My interests')}
      action={ordered.length > 0 && <EditLink onClick={onEdit} label={t('แก้', 'Edit')} what={t('แก้เรื่องที่ชอบ', 'Edit my interests')} />}
    >
      {ordered.length ? (
        <>
          <ShowMore
            as="div"
            items={ordered}
            initial={8}
            getKey={(id) => id}
            listClassName="flex flex-wrap gap-2"
            itemClassName="max-w-full"
            render={(id) => {
              const tag = tagOf(id)
              if (!tag) return null
              // each in its category's colour; a star marks the ones I love most
              return (
                <Chip
                  color={CATEGORY_COLOR[tag.category]}
                  icon={me.loves.includes(id) ? <Star size={14} strokeWidth={2.6} className="shrink-0 fill-butter-shade" aria-label={t('รักมาก', 'Love it')} /> : undefined}
                >
                  {tag.label}
                </Chip>
              )
            }}
          />
          {loves.length > 0 && (
            <p className="mt-3 flex items-start gap-1.5 text-xs text-ink-soft">
              <Star size={14} strokeWidth={2.6} className="mt-0.5 shrink-0 fill-butter-shade text-ink" aria-hidden />
              {t('ติดดาว = รักมาก ช่วยให้เจอคนคลื่นเดียวกันได้แม่นขึ้น', 'Star = love it. Helps us find people on your wavelength more accurately')}
            </p>
          )}
        </>
      ) : (
        <Empty text={t('ยังไม่ได้เลือกเรื่องที่ชอบเลย เลือกสัก 3 เรื่อง แล้วคนที่ชอบเหมือนกันจะเจอเราง่ายขึ้น', "No interests yet. Pick 3, and people who like the same things will find you more easily")}>
          <Button variant="secondary" icon={<Heart size={18} strokeWidth={2.4} aria-hidden />} onClick={onEdit}>
            {t('เลือกเรื่องที่ชอบ', 'Pick interests')}
          </Button>
        </Empty>
      )}
    </Section>
  )
}

/** who reacted to one story (own keys only: storySames is filled from rows other people wrote) */
const reactedTo = (map: Record<string, string[]>, key: string) => (Object.hasOwn(map, key) ? map[key] : undefined)

export function MyPrompts({ onEdit }: { onEdit: () => void }) {
  const me = useMoshi((s) => s.me)
  const storySames = useCatalog((s) => s.storySames)
  const stories = me.prompts.filter((pa) => pa.text.trim() && promptLabel(pa))
  return (
    <Section
      tone="butter"
      icon={<Quote size={20} strokeWidth={2.4} />}
      title={t('เรื่องเล่าของเรา', 'My stories')}
      action={stories.length > 0 && <EditLink onClick={onEdit} label={t('แก้', 'Edit')} what={t('แก้เรื่องเล่า', 'Edit my stories')} />}
    >
      {stories.length ? (
        <ShowMore
          items={stories}
          initial={FIRST}
          getKey={(pa, i) => `${pa.promptId}-${i}`}
          listClassName="grid gap-3 sm:grid-cols-2"
          // an odd last story spans both columns, so no row is half empty
          itemClassName="sm:odd:last:col-span-2"
          render={(pa) => (
            <div className="tile relative flex h-full flex-col items-start overflow-hidden p-4">
              <Quote size={36} strokeWidth={2} aria-hidden className="absolute top-2.5 right-3 fill-butter text-butter-shade" />
              <p className="relative pr-10 text-sm font-semibold text-ink-soft">{promptLabel(pa)}</p>
              <p className="relative mt-1 font-display text-lg leading-normal wrap-break-word text-ink">“{pa.text}”</p>
              <ReactedBadge ids={reactedTo(storySames, promptKey(pa))} className="relative mt-3" />
            </div>
          )}
        />
      ) : (
        <Empty text={t('ยังไม่มีเรื่องเล่า ตอบคำถามสั้นๆ สักข้อ เพื่อนจะมีเรื่องเริ่มทักแชทง่ายขึ้น', 'No stories yet. Answer a quick question, so friends have something easy to say hi about')}>
          <Button variant="secondary" icon={<Quote size={18} strokeWidth={2.4} aria-hidden />} onClick={onEdit}>
            {t('เล่าเรื่องของเรา', 'Share a story')}
          </Button>
        </Empty>
      )}
    </Section>
  )
}

/** My open invites ("ชวนเล่น"). The database keeps at most 3, so the list never needs "ดูเพิ่ม". */
export function MyIntents({ tone = 'butter' }: { tone?: MochiColor }) {
  const intents = useMoshi((s) => s.myIntents)
  // after deleting one, the focus goes to "ชวนเพิ่ม" (or the empty state's button) instead of getting lost
  const box = useRef<HTMLDivElement>(null)
  const refocus = useRef(false)
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    box.current?.querySelector<HTMLElement>('[data-after-delete]')?.focus()
  }, [intents.length])

  return (
    <div ref={box}>
      <Section
        tone={tone}
        icon={<PartyPopper size={20} strokeWidth={2.4} />}
        title={t('ชวนเล่นของเรา', 'My invites')}
        action={
          intents.length > 0 && intents.length < 3 ? (
            <Link to="/app/people/invites/compose" data-after-delete className={zoneAction}>
              <Plus size={16} strokeWidth={2.6} aria-hidden />
              {/* the words step aside on the narrowest phones so the title keeps one line */}
              <span className="max-[359px]:sr-only">{t('ชวนเพิ่ม', 'New invite')}</span>
            </Link>
          ) : undefined
        }
      >
        {intents.length === 0 ? (
          <Empty
            text={
              <>
                {t('ยังไม่มีชวนเล่น ชวนเพื่อนมาทำอะไรด้วยกันสักอย่าง คนที่ชอบเรื่องเดียวกันจะได้กด', 'No invites yet. Invite people to do something together, so anyone into the same thing can tap')}{' '}
                {/* the button's name never splits across lines (Thai breaks ฉัน|ด้วย) */}
                <span className="whitespace-nowrap">{t('"ฉันด้วย" ง่ายๆ', '"Me too"')}</span>
              </>
            }
          >
            <ButtonLink variant="secondary" to="/app/people/invites/compose" data-after-delete icon={<Plus size={18} strokeWidth={2.6} aria-hidden />}>
              {t('ชวนเล่น', 'Start an invite')}
            </ButtonLink>
          </Empty>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            <AnimatePresence initial={false}>
              {intents.map((i) => (
                <InviteCard key={i.id} intent={i} onRemoved={() => (refocus.current = true)} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </Section>
    </div>
  )
}

/** One invite: edit it on the post page, or delete it after a quick "แน่ใจไหม". */
function InviteCard({ intent, onRemoved }: { intent: Intent; onRemoved: () => void }) {
  const remove = useMoshi((s) => s.removeIntent)
  const tag = tagOf(intent.tagId)
  const [asking, setAsking] = useState(false)
  const ids = useId()
  const keep = useRef<HTMLButtonElement>(null)
  // the question takes the focus to its safe answer; "ยังก่อน" gives it back to the delete button
  const focusTo = useRef<'keep' | 'delete' | null>(null)
  useEffect(() => {
    const to = focusTo.current
    focusTo.current = null
    if (to === 'keep') keep.current?.focus()
    else if (to === 'delete') document.getElementById(`${ids}-delete`)?.focus()
  }, [asking, ids])
  const ask = (on: boolean) => {
    focusTo.current = on ? 'keep' : 'delete'
    setAsking(on)
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      transition={spring.soft}
      className="tile p-4"
    >
      {/* chips and words take the full width; who joined sits bottom-left, edit and delete bottom-right */}
      <div className="flex flex-wrap gap-1.5">
        <Chip size="sm" color="butter">
          {TEMPLATE_LABEL[intent.template]}
        </Chip>
        {tag && <TagChip tag={tag} size="sm" />}
        <Chip size="sm" icon={<Clock3 size={12} aria-hidden />}>
          {known(intent.whenLabel) ?? WHEN_LABEL[intent.when]}
        </Chip>
      </div>
      <p className="mt-2 font-display text-lg leading-normal wrap-break-word text-ink">{intent.text}</p>
      <div className="mt-3 flex items-center gap-2">
        <ReactedBadge kind="metoo" ids={intent.joinedBy} className="min-w-0" />
        <div className="ml-auto flex shrink-0 gap-2">
          <Link
            to={`/app/people/invites/compose?edit=${intent.id}`}
            aria-label={t(`แก้ไขชวนเล่น "${intent.text}"`, `Edit invite "${intent.text}"`)}
            title={t('แก้ไข', 'Edit')}
            className="inline-flex size-11 items-center justify-center rounded-full bg-white text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)] transition-[scale,background-color] duration-150 ease-squish hover:bg-cream active:scale-90"
          >
            <Pencil size={18} strokeWidth={2.4} aria-hidden />
          </Link>
          <IconButton
            id={`${ids}-delete`}
            label={t(`ลบชวนเล่น "${intent.text}"`, `Delete invite "${intent.text}"`)}
            aria-expanded={asking}
            aria-controls={asking ? `${ids}-ask` : undefined}
            onClick={() => ask(!asking)}
          >
            <X size={18} strokeWidth={2.4} aria-hidden />
          </IconButton>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {asking && (
          <motion.div
            key="ask"
            id={`${ids}-ask`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={spring.soft}
            className="overflow-hidden"
          >
            <div role="group" aria-labelledby={`${ids}-q`} className="mt-3 border-t border-line/70 pt-3">
              <p id={`${ids}-q`} className="font-display font-semibold text-ink">
                {t('ลบชวนเล่นนี้ไหม?', 'Delete this invite?')}
              </p>
              <p id={`${ids}-what`} className="text-sm text-ink-soft">
                {t('ลบแล้วจะหายไปเลย คนที่กด "ฉันด้วย" ไว้ก็จะไม่เห็นอีก', `It'll be gone for good, and people who tapped "Me too" won't see it anymore`)}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button ref={keep} variant="secondary" className="min-w-0 px-4 max-[359px]:px-3" aria-describedby={`${ids}-q ${ids}-what`} onClick={() => ask(false)}>
                  {t('ยังก่อน', 'Keep it')}
                </Button>
                <Button
                  variant="dark"
                  className="min-w-0 px-4 max-[359px]:px-3"
                  icon={<Trash2 size={17} className="shrink-0 max-[359px]:hidden" aria-hidden />}
                  onClick={() => {
                    onRemoved()
                    remove(intent.id)
                  }}
                >
                  {t('ลบเลย', 'Delete')}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}

export function MyRooms() {
  const rooms = useMoshi((s) => s.me.rooms)
  const allRooms = useRooms()
  const list = rooms.flatMap((id) => allRooms.find((r) => r.id === id) ?? [])
  return (
    <Section
      tone="sky"
      icon={<DoorOpen size={20} strokeWidth={2.4} />}
      title={t('ห้องของเรา', 'My rooms')}
      action={
        list.length > 0 ? (
          <Link to="/app/rooms" className={zoneAction}>
            <Search size={16} strokeWidth={2.6} aria-hidden />
            <span className="max-[359px]:sr-only">{t('หาห้องใหม่', 'Find a new room')}</span>
          </Link>
        ) : undefined
      }
    >
      {list.length ? (
        <ShowMore
          items={list}
          initial={FIRST}
          getKey={(room) => room.id}
          listClassName="grid gap-2.5 sm:grid-cols-2"
          itemClassName="sm:odd:last:col-span-2"
          render={(room) => (
            <Link
              to={`/app/rooms/${room.id}`}
              className="tile group flex min-h-16 items-center gap-3 py-2.5 pr-3 pl-2.5 transition-[scale] duration-150 ease-squish active:scale-[0.98]"
            >
              <RoomIcon room={room} size={44} />
              <span className="min-w-0 flex-1 truncate font-display text-[1.0625rem] font-semibold text-ink">{room.name}</span>
              <ChevronRight size={20} strokeWidth={2.4} className="shrink-0 text-ink-soft transition-[translate] duration-150 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          )}
        />
      ) : (
        <Empty text={t('ยังไม่ได้เข้าห้องไหนเลย ลองเข้าห้องที่ชอบดูสิ มีคนรอคุยอยู่', "You haven't joined any rooms yet. Try one you like, people are waiting to chat")}>
          <ButtonLink variant="secondary" to="/app/rooms" icon={<DoorOpen size={18} strokeWidth={2.4} aria-hidden />}>
            {t('หาห้องที่ชอบ', 'Find a room')}
          </ButtonLink>
        </Empty>
      )}
    </Section>
  )
}
