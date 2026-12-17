import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Clock3, Megaphone, Pencil, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button, IconButton, Section, ShowMore } from '@/components/ui'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { Intent } from '@/lib/types'
import { ReactedBadge } from '@/pages/rooms/bits'
import { toneVars } from './bits'
import { TEMPLATE_BY_KEY, whenText } from './templates'

export const MAX_ACTIVE = 3

/** My open ชวนเล่น posts (max 3): tap one to edit it, or take it down (asks first). */
export function MyIntents({ editingId }: { editingId?: string }) {
  const myIntents = useMoshi((s) => s.myIntents)
  const reduce = useReducedMotion()
  if (!myIntents.length) return null

  return (
    <Section
      tone="butter"
      icon={<Megaphone size={20} strokeWidth={2.4} />}
      title={t('ที่เราชวนไว้', 'Your invites')}
      note={t(`เปิดได้พร้อมกัน ${MAX_ACTIVE} โพสต์`, `Up to ${MAX_ACTIVE} open at once`)}
      action={
        <span
          className="flex h-8 items-center gap-1.5 rounded-full bg-cream-2 px-2.5 shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)]"
          role="img"
          aria-label={t(`ใช้ไป ${myIntents.length} จาก ${MAX_ACTIVE}`, `${myIntents.length} of ${MAX_ACTIVE} used`)}
        >
          {Array.from({ length: MAX_ACTIVE }, (_, i) => (
            <motion.span
              key={`${i}-${i < myIntents.length}`}
              aria-hidden
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ ...spring.bouncy, delay: i * 0.06 }}
              className={`size-3 rounded-full ${i < myIntents.length ? 'bg-coral shadow-[inset_0_-1.5px_0_rgb(59_38_34/0.15)]' : 'bg-cream-3'}`}
            />
          ))}
        </span>
      }
    >
      <ShowMore items={myIntents} initial={2} getKey={(i) => i.id} listClassName="grid gap-2.5" render={(i) => <MyIntentRow intent={i} editing={editingId === i.id} />} />
    </Section>
  )
}

function MyIntentRow({ intent: i, editing }: { intent: Intent; editing: boolean }) {
  const removeIntent = useMoshi((s) => s.removeIntent)
  const [asking, setAsking] = useState(false)
  const tpl = TEMPLATE_BY_KEY[i.template]

  return (
    <div className={`tile p-2 pl-2.5 transition-[background-color,box-shadow] duration-150 ${editing ? 'bg-butter-light ring-2 ring-butter-shade' : ''}`}>
      <div className="flex items-center gap-2.5">
        {tpl && (
          <span className="zone-icon" style={toneVars(tpl.color)} aria-hidden>
            <tpl.Icon size={20} strokeWidth={2.4} />
          </span>
        )}
        {/* the whole text is the edit link (the pencil sits in its "when" line), so the words get the row */}
        <Link to={`/app/people/invites/compose?edit=${i.id}`} aria-label={t(`แก้ไขโพสต์ "${i.text}"`, `Edit post "${i.text}"`)} className="group min-w-0 flex-1 rounded-xl py-1 outline-offset-2">
          <span className="line-clamp-3 font-display text-base leading-snug font-semibold text-ink group-hover:underline">{i.text}</span>
          <span className="flex items-center gap-1 text-xs text-ink-soft">
            <Clock3 size={13} aria-hidden className="shrink-0" /> <span className="truncate">{whenText(i.when, i.whenLabel)}</span>
            <Pencil size={13} aria-hidden className="ml-0.5 shrink-0 text-ink" />
          </span>
          <ReactedBadge kind="metoo" ids={i.joinedBy} className="mt-1.5" />
        </Link>
        <IconButton label={t(`เอาโพสต์ "${i.text}" ลง`, `Take down "${i.text}"`)} variant="ghost" aria-expanded={asking} onClick={() => setAsking((v) => !v)}>
          <X size={18} />
        </IconButton>
      </div>

      <AnimatePresence initial={false}>
        {asking && (
          <motion.div key="ask" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} transition={spring.soft}>
            <div role="alert" className="mt-2 rounded-xl bg-white p-3">
              <p className="text-sm text-ink">{t('เอาโพสต์นี้ลงไหม? คนที่กดฉันด้วยไว้จะไม่เห็นแล้วนะ', "Take this post down? People who tapped “Me too!” won't see it anymore")}</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <Button size="sm" variant="secondary" onClick={() => setAsking(false)}>
                  {t('เก็บไว้', 'Keep it')}
                </Button>
                <Button size="sm" variant="dark" onClick={() => removeIntent(i.id)}>
                  {t('เอาลง', 'Take down')}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
