import { AnimatePresence, motion } from 'motion/react'
import { Activity, BarChart3, Flag, MessageCircle, RotateCcw, UsersRound, type LucideIcon } from 'lucide-react'
import { Button, Zone } from '@/components/ui'
import { L, t, texts } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { toneVars } from '@/pages/home/Block'
import type { AdminStats } from './api'

const LABEL: Readonly<Record<string, string>> = texts({
  open_reports: L('รอเคลียร์', 'Open reports'),
  users: L('สมาชิกทั้งหมด', 'Total members'),
  active_24h: L('เข้ามาใน 24 ชม.', 'Active in 24h'),
  messages_24h: L('ข้อความใน 24 ชม.', 'Messages in 24h'),
})

const LOOK: Record<string, { Icon: LucideIcon; tone: MochiColor }> = {
  open_reports: { Icon: Flag, tone: 'pink' },
  users: { Icon: UsersRound, tone: 'peach' },
  active_24h: { Icon: Activity, tone: 'mint' },
  messages_24h: { Icon: MessageCircle, tone: 'sky' },
}
const OTHER = { Icon: BarChart3, tone: 'cream' as MochiColor }

const fmt = new Intl.NumberFormat('th-TH')

/** The overview: one zone of equal tiles, 2 across on phones and 4 from sm. */
export function StatsStrip({ stats, error, onRetry }: { stats: AdminStats | null; error: boolean; onRetry: () => void }) {
  if (stats && !stats.length) return null
  return (
    <Zone tone="sky" icon={<BarChart3 size={20} strokeWidth={2.4} />} title={t('ภาพรวม', 'Overview')}>
      {!stats && error ? (
        <div className="flex flex-col items-center gap-3 py-2 text-center" role="alert">
          <p className="text-sm text-ink-soft">{t('ดึงตัวเลขภาพรวมไม่สำเร็จ', "Couldn't load the overview numbers")}</p>
          <Button size="sm" variant="secondary" icon={<RotateCcw size={16} aria-hidden />} onClick={onRetry}>
            {t('ลองใหม่', 'Retry')}
          </Button>
        </div>
      ) : !stats ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-hidden>
          {Array.from({ length: 4 }, (_, i) => (
            <li key={i} className="tile h-28 motion-safe:animate-pulse" />
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => {
            const { Icon, tone } = LOOK[s.key] ?? OTHER
            // the number that asks for attention gets a warm butter well
            const hot = s.key === 'open_reports' && s.value > 0
            return (
              // one stacked layout for every tile (icon, number, label), so long counts never make the 2x2 grid uneven
              <li key={s.key} className={`tile flex flex-col items-center justify-center gap-1 px-2 py-3 text-center ${hot ? 'bg-butter-light' : ''}`}>
                <span className="zone-icon size-8 rounded-[0.75rem]" style={toneVars(tone)} aria-hidden>
                  <Icon size={16} strokeWidth={2.6} />
                </span>
                <Count value={s.value} />
                <span className="text-xs leading-snug font-semibold text-ink-soft">{LABEL[s.key] ?? s.key.replaceAll('_', ' ')}</span>
              </li>
            )
          })}
        </ul>
      )}
    </Zone>
  )
}

/** A count that rolls when it changes (after a refresh or an action). */
function Count({ value }: { value: number }) {
  return (
    <span className="relative inline-flex overflow-hidden font-display text-2xl leading-tight font-semibold text-ink tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: '-70%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '70%', opacity: 0 }} transition={spring.bouncy}>
          {fmt.format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
