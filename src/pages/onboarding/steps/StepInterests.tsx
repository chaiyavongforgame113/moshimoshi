import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown, Plus, Search, TrendingUp, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Avatar, Button, OwnOption, zoneAction } from '@/components/ui'
import { usePeople } from '@/data/hooks'
import { CATEGORY_LABEL, isOwnTag, MAX_OWN_TAGS, OWN_TAG_MAX, ownTagId, sameTag, tagMatches, tagOf, TAG_BY_ID, TAGS, tagsInText } from '@/data/tags'
import { CATEGORY_COLOR, MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { fadeUp, spring } from '@/lib/motion'
import type { MochiColor, Tag, TagCategory, User } from '@/lib/types'
import type { StepProps } from '../model'
import { CATEGORY_ICON } from '../options'
import { InterestChip } from '../parts/InterestChip'
import { Pill } from '../parts/Pill'

const CATEGORIES = Object.keys(CATEGORY_LABEL) as TagCategory[]
const POPULAR_COUNT = 12
/** a friendly mix for a brand-new server where nobody has picked anything yet */
const STARTERS = ['valorant', 'genshin', 'cozygame', 'frieren', 'ghibli', 'kpop', 'concert', 'kdrama', 'cafe', 'mookata', 'cat', 'japanese', 'nightowl', 'astrology']

/** The tags most people here picked, topped up with starters. */
function popularTags(people: User[]): Tag[] {
  const count = new Map<string, number>()
  for (const u of people) for (const id of u.tags) if (TAG_BY_ID[id]) count.set(id, (count.get(id) ?? 0) + 1)
  const ranked = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  const ids = [...new Set([...ranked, ...STARTERS])].slice(0, POPULAR_COUNT)
  return ids.flatMap((id) => TAG_BY_ID[id] ?? [])
}

/** Label, alias or free-text match ("วาโล", "ญุ่น", "stardew" all work). */
function searchTags(query: string): Tag[] {
  const q = query.trim().toLowerCase()
  if (!q) return TAGS
  const hits = new Set(tagsInText(q))
  return TAGS.filter((t) => hits.has(t.id) || tagMatches(t, q))
}

type View = 'popular' | TagCategory

/**
 * 4 · interests (at least 3). Search, or tap from the popular ones; "หมวดหมู่" opens the
 * categories as an even grid. Only one group of tags shows at a time (a zone in its colour, with
 * its icon and heading), in two even columns, never a sideways row.
 */
export function StepInterests({ draft, update }: StepProps) {
  const people = usePeople()
  const popular = useMemo(() => popularTags(people), [people])
  const [query, setQuery] = useState('')
  const [view, setView] = useState<View>('popular')
  const [browsing, setBrowsing] = useState(false)
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const pillsId = useId()
  const reduce = useReducedMotion()

  const searching = query.trim().length > 0
  const own = useMemo(() => draft.tags.filter(isOwnTag).flatMap((id) => tagOf(id) ?? []), [draft.tags])
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? [...own.filter((t) => t.label.toLowerCase().includes(q)), ...searchTags(query)] : []
  }, [query, own])
  const shown = searching ? results : view === 'popular' ? popular : view === 'other' ? [] : TAGS.filter((t) => t.category === view)
  const heading = searching ? t(`ผลการค้นหา "${query.trim()}"`, `Results for "${query.trim()}"`) : view === 'popular' ? t('ยอดนิยม', 'Popular') : CATEGORY_LABEL[view]

  const pickedIn = (c: TagCategory) => draft.tags.filter((t) => tagOf(t)?.category === c).length
  const ownFull = own.length >= MAX_OWN_TAGS

  // what they typed in the search box, if it isn't something we already have
  const typedId = searching ? ownTagId(query) : null
  const typed = typedId && isOwnTag(typedId) && !draft.tags.some((t) => sameTag(t, typedId)) ? tagOf(typedId) : undefined

  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 2600)
    return () => window.clearTimeout(t)
  }, [notice])

  const toggle = (id: string) =>
    update((d) => (d.tags.includes(id) ? { tags: d.tags.filter((t) => t !== id), loves: d.loves.filter((t) => t !== id) } : { tags: [...d.tags, id] }))

  const ownLimit = () =>
    setNotice({
      id: Date.now(),
      text: t(`เพิ่มเองได้ ${MAX_OWN_TAGS} เรื่องนะ เอาเรื่องเดิมออกก่อนได้เลย`, `You can add ${MAX_OWN_TAGS} of your own. Remove one first`),
    })

  /** Their own words → a tag (or the listed one if it's already there). False when there's no room left. */
  const addOwn = (text: string): boolean => {
    const id = ownTagId(text)
    if (!id) return false
    if (draft.tags.some((t) => sameTag(t, id))) return true
    if (isOwnTag(id) && ownFull) {
      ownLimit()
      return false
    }
    update((d) => ({ tags: [...d.tags, id] }))
    return true
  }

  const choose = (v: View) => {
    setView(v)
    setBrowsing(false)
    // the pill they pressed folds away: land on the group it opened
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }))
  }

  // the group on show sets the zone's colour and icon (popular and search results: peach)
  const tone: MochiColor = !searching && view !== 'popular' ? CATEGORY_COLOR[view] : 'peach'
  const p = MOCHI[tone]
  const GroupIcon = searching ? Search : CATEGORY_ICON[view]
  const chipCells = shown.length + (searching ? 0 : own.length)

  return (
    <div className="flex flex-col gap-4">
      <motion.div variants={fadeUp} className="relative">
        <label htmlFor="ob-tag-search" className="sr-only">
          {t('ค้นหาเรื่องที่ชอบ', 'Search interests')}
        </label>
        <Search size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-soft" aria-hidden />
        <input
          id="ob-tag-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Enter picks the first match (or adds what they typed) instead of moving to the next step
            if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return
            e.preventDefault()
            if (!searching) return
            const first = results[0]
            if (first) {
              if (!draft.tags.includes(first.id)) toggle(first.id)
              setQuery('')
            } else if (addOwn(query)) setQuery('')
          }}
          enterKeyHint="search"
          autoComplete="off"
          placeholder={t('ลองพิมพ์ วาโล, ญี่ปุ่น, แมว, คาเฟ่…', 'Try Valo, Japanese, cat, café…')}
          className="h-13 w-full rounded-full bg-white pr-13 pl-12 text-base text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] outline-none placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus [&::-webkit-search-cancel-button]:hidden"
        />
        <AnimatePresence>
          {searching && (
            <motion.button
              type="button"
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={spring.bouncy}
              onClick={() => setQuery('')}
              aria-label={t('ล้างคำค้นหา', 'Clear search')}
              className="absolute top-1 right-1 grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <X size={18} strokeWidth={2.4} />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* one group of tags at a time, as a zone in the group's colour: icon bubble, heading, the categories button
          (hand-built rather than <Zone>: the heading takes focus when a category opens) */}
      <motion.section
        variants={fadeUp}
        aria-labelledby="ob-tags-title"
        className="zone"
        style={{ '--zone': p.base, '--zone-shade': p.shade, '--zone-light': p.light, '--zone-ink': p.ink } as CSSProperties}
      >
        <header className="zone-head">
          <div className="flex min-w-0 items-center gap-3">
            <span className="zone-icon" aria-hidden>
              <GroupIcon size={20} strokeWidth={2.4} />
            </span>
            <h2 id="ob-tags-title" ref={title} tabIndex={-1} className="min-w-0 truncate font-display text-[1.1875rem] leading-snug font-semibold text-ink outline-none sm:text-xl">
              {heading}
            </h2>
          </div>
          {!searching && (
            <button type="button" aria-expanded={browsing} aria-controls={pillsId} onClick={() => setBrowsing((b) => !b)} className={zoneAction}>
              {t('หมวดหมู่', 'Categories')}
              <ChevronDown size={16} strokeWidth={2.4} aria-hidden className={`transition-transform duration-200 ${browsing ? 'rotate-180' : ''}`} />
            </button>
          )}
        </header>

        <div className="zone-body @container">
          {/* categories: an even two-column grid (Popular + 13 groups = 7 full rows), open on request so the tags stay in view */}
          <AnimatePresence initial={false}>
            {browsing && !searching && (
              <motion.div
                key="cats"
                id={pillsId}
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={spring.soft}
                className="-mx-1 overflow-hidden px-1"
              >
                {/* a pressed well with its own label, so the categories never read as more interests */}
                <div className="tile mb-4 p-2">
                  <p id={`${pillsId}-label`} className="px-1.5 pb-1.5 text-xs font-semibold text-ink-soft">
                    {t('เลือกหมวด', 'Pick a category')}
                  </p>
                  <div role="group" aria-labelledby={`${pillsId}-label`} className="grid auto-rows-fr grid-cols-2 gap-2">
                    <Pill selected={view === 'popular'} onClick={() => choose('popular')} color="peach" icon={<TrendingUp size={16} strokeWidth={2.4} className="shrink-0" aria-hidden />} className="w-full justify-start gap-1! px-2.5!">
                      {t('ยอดนิยม', 'Popular')}
                    </Pill>
                    {CATEGORIES.map((c) => {
                      const picked = pickedIn(c)
                      const Icon = CATEGORY_ICON[c]
                      return (
                        <Pill
                          key={c}
                          selected={view === c}
                          onClick={() => choose(c)}
                          color={CATEGORY_COLOR[c]}
                          icon={<Icon size={16} strokeWidth={2.4} className="shrink-0" style={{ color: view === c ? undefined : MOCHI[CATEGORY_COLOR[c]].ink }} aria-hidden />}
                          className="relative w-full justify-start gap-1! px-2.5! py-1.5 whitespace-normal!"
                        >
                          <span className="min-w-0 flex-1 text-left leading-[1.3] text-balance">{CATEGORY_LABEL[c]}</span>
                          {/* the count sits on the corner (as on the house Tabs), leaving the row to the name */}
                          {picked > 0 && (
                            <span className="absolute -top-1.5 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1.5 font-display text-[11px] leading-none text-ink ring-2 ring-white">
                              <span className="sr-only">{t('เลือกแล้ว', 'picked')} </span>
                              {picked}
                            </span>
                          )}
                        </Pill>
                      )
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {searching && !results.length && typed ? (
            <div className="tile space-y-3 p-4">
              <div className="flex items-center gap-3">
                <Avatar color="cream" size={48} face="wow" />
                <p className="min-w-0 text-[15px] [overflow-wrap:anywhere] text-ink">
                  {t(`ยังไม่มี "${typed.label}" ในรายการเลย เพิ่มเองได้นะ`, `"${typed.label}" isn't on the list yet. Add it yourself!`)}
                </p>
              </div>
              {/* secondary: the docked "ไปต่อ" stays the screen's one coral button */}
              <Button block variant="secondary" icon={<Plus size={18} strokeWidth={2.8} aria-hidden />} onClick={() => addOwn(query) && setQuery('')}>
                <span className="min-w-0 truncate">{t(`เพิ่ม "${typed.label}"`, `Add "${typed.label}"`)}</span>
              </Button>
            </div>
          ) : (
            <>
              {!searching && view === 'other' && (
                <p className="mb-3 text-center text-sm text-ink-soft">
                  {ownFull
                    ? t(`เพิ่มเองครบ ${MAX_OWN_TAGS} เรื่องแล้ว แตะเรื่องเดิมเพื่อเอาออกได้นะ`, `That's ${MAX_OWN_TAGS} of your own. Tap one to remove it`)
                    : t('ไม่เจอเรื่องที่ชอบในรายการ? พิมพ์เองได้เลย', "Can't find yours on the list? Type it in")}
                </p>
              )}
              {/* even two-column chips: tidy rows, no ragged right edge */}
              <div className="grid grid-cols-2 gap-2 @min-[30rem]:grid-cols-3">
                {shown.map((tag, i) => (
                  <InterestChip
                    key={tag.id}
                    tag={tag}
                    selected={draft.tags.includes(tag.id)}
                    loved={draft.loves.includes(tag.id)}
                    onToggle={() => toggle(tag.id)}
                    // search results have no "add your own" cell after them: an odd last one spans both columns
                    className={searching && i === shown.length - 1 && i % 2 === 0 ? 'col-span-2 @min-[30rem]:col-span-1' : ''}
                  />
                ))}
                {searching && typed && (
                  <Pill onClick={() => addOwn(query) && setQuery('')} icon={<Plus size={16} strokeWidth={2.8} className="shrink-0" aria-hidden />} className="col-span-full w-full justify-center">
                    <span className="min-w-0 truncate">{t(`เพิ่ม "${typed.label}" เอง`, `Add "${typed.label}" myself`)}</span>
                  </Pill>
                )}
                {searching && !results.length && !typed && (
                  <p className="col-span-full py-2 text-center text-sm text-ink-soft">{t('ไม่เจอเลย ลองคำอื่นดูนะ', 'Nothing found. Try another word')}</p>
                )}
                {/* the last choice: nothing fits, so say it in your own words */}
                {!searching && (
                  <>
                    {own.map((tag) => (
                      <InterestChip key={tag.id} tag={tag} selected loved={draft.loves.includes(tag.id)} onToggle={() => toggle(tag.id)} />
                    ))}
                    {/* fills the last row's empty cell, or takes a row of its own; open, it's always full width */}
                    <div className={`${chipCells % 2 ? '' : 'col-span-2'} @min-[30rem]:col-span-1 has-[input]:col-span-full`}>
                      <OwnOption
                        name={t('เพิ่มเรื่องที่ชอบเอง', 'Add your own interest')}
                        placeholder={t('เช่น ปีนผา, ทำเซรามิก', 'e.g. climbing, pottery')}
                        maxLength={OWN_TAG_MAX}
                        onAdd={addOwn}
                        stayOpen
                        blocked={ownFull}
                        onBlocked={ownLimit}
                        className="w-full justify-center"
                      />
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          <div aria-live="polite">
            <AnimatePresence>
              {notice && (
                <motion.p
                  key={notice.id}
                  initial={reduce ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 rounded-[1.25rem] bg-butter-light px-3.5 py-2.5 text-center text-sm text-ink ring-1 ring-butter-shade"
                >
                  {notice.text}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.section>
    </div>
  )
}
