import { LayoutGrid, MessageCircleHeart, Search, Tags, X, type LucideIcon } from 'lucide-react'
import { useDeferredValue, useId, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { Avatar, IconButton, ShowMore } from '@/components/ui'
import { useDataReady, usePeople } from '@/data/hooks'
import { CATEGORY_LABEL, isOwnTag, tagKey, tagMatches, tagOf } from '@/data/tags'
import { getLang, t } from '@/lib/i18n'
import { useMoshi } from '@/lib/store'
import { PersonRow } from './PersonRow'
import { ListSkeleton } from './Skeleton'

/** what a search can find, shown while there's nothing to list (static help, not shortcuts) */
const TIPS: { Icon: LucideIcon; bg: string; text: () => string }[] = [
  { Icon: Tags, bg: 'bg-pink-light', text: () => t('ชื่อเรื่องที่ชอบ เช่น ถ่ายรูป', 'Something you love, like Photography') },
  { Icon: LayoutGrid, bg: 'bg-lavender-light', text: () => t('หรือทั้งหมวด เช่น เกม ดนตรี', 'Or a whole category, like Games or Music') },
  { Icon: MessageCircleHeart, bg: 'bg-sky-light', text: () => t('เจอแล้วทักแชทจากรายชื่อได้เลย', 'Then say hi straight from the list') },
]

export function InterestSearch() {
  const ready = useDataReady()
  const people = usePeople()
  const myAge = useMoshi((s) => s.me.age)
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const [params, setParams] = useSearchParams()
  const text = params.get('q') ?? ''
  const query = useDeferredValue(text.trim().normalize('NFC').toLowerCase())
  const lang = getLang()

  const matches = useMemo(() => {
    if (!query) return []
    return people.flatMap((person) => {
      const labels = new Map<string, string>()
      for (const id of [...person.tags, ...person.loves]) {
        const tag = tagOf(id)
        if (!tag) continue
        const categoryMatches = !isOwnTag(id) && CATEGORY_LABEL[tag.category].toLowerCase().includes(query)
        if (tagMatches(tag, query) || categoryMatches) labels.set(tagKey(id), tag.label)
      }
      return labels.size ? [{ person, interests: [...labels.values()] }] : []
    }).sort((a, b) => a.person.name.localeCompare(b.person.name, lang))
  }, [lang, people, query])

  const setQuery = (value: string) =>
    setParams((p) => {
      if (value) p.set('q', value)
      else p.delete('q')
      return p
    }, { replace: true, preventScrollReset: true })

  return (
    <div className="mt-4 space-y-4">
      <form role="search" className="relative" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor={inputId} className="sr-only">{t('ค้นหาคนตามความสนใจ', 'Search people by interest')}</label>
        <Search size={20} strokeWidth={2.4} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-soft" aria-hidden />
        <input
          ref={input}
          id={inputId}
          type="search"
          value={text}
          autoComplete="off"
          // short enough to show whole at 320px (the right padding only makes room for the clear button once there's text)
          placeholder={t('ลองค้นหา วาโล ถ่ายรูป จิบลิ', 'Try Valorant, photos or Ghibli')}
          onChange={(event) => setQuery(event.target.value)}
          className={`h-13 w-full rounded-full bg-white pl-12 ${text ? 'pr-13' : 'pr-4'} text-base text-ink shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] ring-1 ring-line outline-none placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus [&::-webkit-search-cancel-button]:hidden`}
        />
        {text && (
          <IconButton
            label={t('ล้างคำค้นหา', 'Clear search')}
            variant="ghost"
            className="absolute top-1/2 right-1 -translate-y-1/2"
            onClick={() => {
              setQuery('')
              input.current?.focus()
            }}
          >
            <X size={18} aria-hidden />
          </IconButton>
        )}
      </form>

      {query && !ready ? (
        <ListSkeleton count={3} label={t('กำลังโหลดผลการค้นหา…', 'Loading search results…')} />
      ) : (
        // with nothing to list, the line sits in a page empty state; the status element itself stays put
        <div className={matches.length ? 'px-1' : 'card flex flex-col items-center gap-3 px-6 py-8 text-center'}>
          {!matches.length && <Avatar color={query ? 'lavender' : 'sky'} size={88} face={query ? 'sleepy' : 'wink'} />}
          <p role="status" className={matches.length ? 'text-sm text-ink-soft' : 'max-w-xs text-balance text-ink-soft'}>
            {!query
              ? t('พิมพ์เรื่องที่สนใจเพื่อหาคนที่ชอบเหมือนกัน', 'Search for any interest to find people who like it.')
              : matches.length
                ? t(`พบ ${matches.length} คน`, `${matches.length} ${matches.length === 1 ? 'person' : 'people'} found`)
                : t('ยังไม่เจอใครที่สนใจเรื่องนี้ ลองคำอื่นดูนะ', 'Nobody lists that interest yet. Try another search.')}
          </p>
          {!matches.length && (
            <ul className="mt-1 w-full max-w-sm divide-y divide-line/70 text-left">
              {TIPS.map(({ Icon, bg, text }) => (
                <li key={bg} className="flex items-center gap-3 py-2.5 text-sm text-ink">
                  <span aria-hidden className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full ${bg}`}>
                    <Icon size={18} strokeWidth={2.4} />
                  </span>
                  {text()}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {ready && matches.length > 0 && (
        <ShowMore
          key={query}
          items={matches}
          initial={8}
          getKey={({ person }) => person.id}
          render={({ person, interests }) => <PersonRow user={person} myAge={myAge} matchingInterests={interests} />}
          listClassName="grid gap-3 md:grid-cols-2 md:[&>li:last-child:nth-child(odd)]:col-span-2"
        />
      )}
    </div>
  )
}
