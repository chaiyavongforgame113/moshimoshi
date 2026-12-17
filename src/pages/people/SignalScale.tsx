import { Info } from 'lucide-react'
import { Sheet, SignalMeter } from '@/components/ui'
import { t } from '@/lib/i18n'
import { BREAKDOWN_LABEL, MIN_LEVEL, SIGNAL_LEVELS, signalMeta } from '@/lib/matching'
import type { MatchBreakdown } from '@/lib/types'

/** "สัญญาณถูกคอคืออะไร" explainer. */
export function SignalInfoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const parts = Object.keys(BREAKDOWN_LABEL) as (keyof MatchBreakdown)[]
  const floor = signalMeta(MIN_LEVEL).label
  return (
    <Sheet open={open} onClose={onClose} title={t('สัญญาณถูกคอคืออะไร', "What's a vibe signal?")}>
      <div className="space-y-5 pb-3">
        <p className="text-ink-soft">
          {t(
            'เหมือนขีดสัญญาณบนมือถือ ยิ่งขีดเยอะ คลื่นของเรากับเขายิ่งตรงกัน เราตั้งใจไม่ใช้ตัวเลขหรือเปอร์เซ็นต์ เพราะความถูกคอไม่ใช่คะแนนสอบ',
            "Like signal bars: the more bars, the closer your wavelengths. We skip numbers and percentages on purpose, because clicking with someone isn't an exam score.",
          )}
        </p>
        <ol className="divide-y divide-line/70 overflow-hidden rounded-xl bg-white shadow-[var(--shadow-clay)] ring-1 ring-line/70">
          {SIGNAL_LEVELS.map((s) => (
            <li key={s.level} className="flex min-h-16 items-center gap-3 px-3.5 py-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-[1rem] bg-cream-2">
                <SignalMeter level={s.level} size="md" showLabel={false} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[1.0625rem] leading-snug font-semibold">{s.label}</span>
                <span className="block text-sm text-ink-soft">{s.hint}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="flex items-start gap-2.5 rounded-xl bg-lavender-light p-3.5 text-sm text-ink">
          <Info size={18} strokeWidth={2.4} className="mt-0.5 shrink-0" aria-hidden />
          <span className="min-w-0">
            {t(
              `เราแนะนำเฉพาะคนที่ "${floor}" ขึ้นไป คนอื่นยังเปิดดูโปรไฟล์ได้ตามปกตินะ`,
              `We only suggest people at "${floor}" or higher. You can still open anyone else's profile.`,
            )}
          </span>
        </p>
        <div>
          <h3 className="font-display text-[1.0625rem] font-semibold">{t('ดูจากอะไรบ้าง', 'What we look at')}</h3>
          {/* a plain two-column list in one soft box: information, so nothing here looks pressable */}
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl bg-cream-2 p-3.5">
            {parts.map((k) => (
              <li key={k} className="flex min-w-0 items-start gap-2 text-sm leading-snug text-ink">
                <span aria-hidden className="mt-[0.4375rem] size-1.5 shrink-0 rounded-full bg-coral-deep" />
                <span className="min-w-0">{BREAKDOWN_LABEL[k]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-ink-soft">
            {t(
              'คลื่นคิดจากโปรไฟล์ของเรา ไม่ต้องโพสต์ก็เจอคนได้ เรื่องที่หายากและตรงกันจะนับหนักกว่าเรื่องที่ใครๆ ก็ชอบ ส่วนโพสต์ชวนเล่นเป็นแค่โบนัสเล็กๆ ตอนที่ชวนเรื่องเดียวกันอยู่',
              "Your wave comes from your profile, so you don't need to post to be found. Rare things you share count for more than things everyone likes, and invites only add a small bonus when you're both after the same thing.",
            )}
          </p>
        </div>
      </div>
    </Sheet>
  )
}
