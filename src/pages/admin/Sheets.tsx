import { motion } from 'motion/react'
import { CalendarClock, Check, CheckCheck, CircleSlash, PauseCircle } from 'lucide-react'
import { useId, useState } from 'react'
import { Avatar, Button, Sheet } from '@/components/ui'
import { dateLocale, L, loc, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { toneVars } from '@/pages/home/Block'
import type { AdminReport, Closing } from './api'
import { priorText, reasonLabel } from './ReportCard'

const DAYS = [1, 7, 30] as const
const DAY = 86_400_000
const untilFmt = (ms: number) => new Intl.DateTimeFormat(dateLocale(), { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'Asia/Bangkok' }).format(ms)

// MASTER §7.8: a pressed white well with a focus ring
const field =
  'mt-2 block min-h-12 w-full resize-none rounded-[1.25rem] bg-white px-4 py-3 text-base text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] outline-none placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus'

/** พักบัญชี: how long (1/7/30 days) and why. Opens with the report's reason filled in. */
export function SuspendSheet({
  report,
  onClose,
  onConfirm,
}: {
  report: AdminReport | null
  onClose: () => void
  onConfirm: (report: AdminReport, days: number, reason: string) => void
}) {
  return (
    <Sheet open={!!report?.target} onClose={onClose} title={t('พักบัญชีชั่วคราว', 'Suspend account')} width={480}>
      {report?.target && <SuspendForm key={report.id} report={report} onClose={onClose} onConfirm={onConfirm} />}
    </Sheet>
  )
}

function SuspendForm({
  report,
  onClose,
  onConfirm,
}: {
  report: AdminReport
  onClose: () => void
  onConfirm: (report: AdminReport, days: number, reason: string) => void
}) {
  const target = report.target!
  const [days, setDays] = useState<number>(7)
  const [reason, setReason] = useState(() => reasonLabel(report.reason))
  const id = useId()
  const ok = reason.trim().length > 0

  return (
    <form
      className="space-y-4 pb-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!ok) return
        onConfirm(report, days, reason.trim())
        onClose()
      }}
    >
      <div className="card flex items-center gap-3 p-3.5">
        <Avatar color={target.color} size={48} face="sleepy" />
        <div className="min-w-0">
          <p className="truncate font-display text-[1.0625rem] font-semibold text-ink">{target.name}</p>
          <p className="text-sm text-ink-soft">{priorText(target.priorReports)}</p>
        </div>
      </div>

      <fieldset>
        <legend className="font-display font-semibold">{t('นานเท่าไหร่', 'How long')}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {DAYS.map((d) => {
            const on = days === d
            return (
              <label
                key={d}
                className={`relative flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-[1.25rem] px-2 font-display font-semibold text-ink transition-[scale,background-color] duration-150 ease-squish active:scale-95 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${on ? 'bg-butter-light ring-2 ring-butter-shade' : 'bg-white shadow-[var(--shadow-clay)] ring-1 ring-line/70 hover:bg-cream'}`}
              >
                <input type="radio" name={`${id}-days`} value={d} checked={on} onChange={() => setDays(d)} className="sr-only" />
                {on && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring.bouncy} aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-butter-shade">
                    <Check size={13} strokeWidth={3} />
                  </motion.span>
                )}
                {t(`${d} วัน`, `${d} ${d === 1 ? 'day' : 'days'}`)}
              </label>
            )
          })}
        </div>
        <p className="tile mt-3 flex items-start gap-2.5 px-3.5 py-3 text-sm text-ink-soft" style={toneVars('lavender')}>
          <CalendarClock size={18} aria-hidden className="mt-0.5 shrink-0 text-ink" />
          <span>
            {t(
              `ถึง${untilFmt(Date.now() + days * DAY)} ระหว่างนี้ยังเปิดดูแอปได้ แต่ส่งข้อความ โพสต์ และทักแชทคนใหม่ไม่ได้ ปลดพักก่อนได้ทุกเมื่อ`,
              `Until ${untilFmt(Date.now() + days * DAY)}. They can still open the app, but can't message, post or say hi to new people. You can lift it early any time.`,
            )}
          </span>
        </p>
      </fieldset>

      <div>
        <label htmlFor={`${id}-reason`} className="font-display font-semibold">
          {t('เหตุผล', 'Reason')} <span className="font-body text-sm font-normal text-ink-soft">{t('(บันทึกไว้ให้ทีมงาน)', '(kept for the team)')}</span>
        </label>
        <textarea
          id={`${id}-reason`}
          rows={3}
          maxLength={300}
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          aria-describedby={`${id}-reason-hint`}
          className={field}
        />
        <p id={`${id}-reason-hint`} className="mt-1.5 text-sm text-ink-soft">
          {t('เจ้าของบัญชีจะเห็นแค่ว่าบัญชีพักอยู่ถึงวันไหน ไม่เห็นข้อความนี้', 'The account owner only sees the end date, not this reason')}
        </p>
      </div>

      <div className="flex flex-col gap-2 pt-1 sm:flex-row-reverse">
        <Button type="submit" variant="dark" size="lg" block icon={<PauseCircle size={18} aria-hidden />} disabled={!ok}>
          {t(`พักบัญชี ${days} วัน`, `Suspend for ${days} ${days === 1 ? 'day' : 'days'}`)}
        </Button>
        <Button variant="ghost" block onClick={onClose}>
          {t('ยกเลิก', 'Cancel')}
        </Button>
      </div>
    </form>
  )
}

type ResolveCopy = { title: string; text: string; cta: string }

const RESOLVE: Record<Closing, ResolveCopy> = {
  resolved: loc<ResolveCopy>({
    title: L('เคลียร์รายงานนี้', 'Resolve this report'),
    text: L(
      'ใช้เมื่อจัดการเรียบร้อยแล้ว เช่น ลบข้อความหรือพักบัญชีไปแล้ว รายงานจะย้ายไปอยู่ในแท็บ “เคลียร์แล้ว”',
      "Use this once it's been handled, e.g. the message was deleted or the account suspended. The report moves to the “Resolved” tab.",
    ),
    cta: L('เคลียร์แล้ว', 'Resolve'),
  }),
  dismissed: loc<ResolveCopy>({
    title: L('ปิดรายงาน: ไม่ผิดกติกา', 'Close report: no violation'),
    text: L('ใช้เมื่อดูแล้วไม่ผิดกติกา รายงานจะย้ายไปอยู่ในแท็บ “ไม่ผิดกติกา”', 'Use this when nothing broke the rules. The report moves to the “No violation” tab.'),
    cta: L('ปิดรายงาน', 'Close report'),
  }),
}

/** เคลียร์แล้ว / ไม่ผิดกติกา, with an optional note for the rest of the team. */
export function ResolveSheet({
  ask,
  onClose,
  onConfirm,
}: {
  ask: { report: AdminReport; mode: Closing } | null
  onClose: () => void
  onConfirm: (report: AdminReport, mode: Closing, note: string | null) => void
}) {
  return (
    <Sheet open={!!ask} onClose={onClose} title={ask ? RESOLVE[ask.mode].title : undefined} width={480}>
      {ask && <ResolveForm key={`${ask.report.id}-${ask.mode}`} {...ask} onClose={onClose} onConfirm={onConfirm} />}
    </Sheet>
  )
}

function ResolveForm({
  report,
  mode,
  onClose,
  onConfirm,
}: {
  report: AdminReport
  mode: Closing
  onClose: () => void
  onConfirm: (report: AdminReport, mode: Closing, note: string | null) => void
}) {
  const [note, setNote] = useState('')
  const id = useId()
  const copy = RESOLVE[mode]
  return (
    <form
      className="space-y-4 pb-3"
      onSubmit={(e) => {
        e.preventDefault()
        onConfirm(report, mode, note.trim() || null)
        onClose()
      }}
    >
      <div className="flex items-start gap-3">
        <span className="zone-icon" style={toneVars(mode === 'resolved' ? 'mint' : 'cream')} aria-hidden>
          {mode === 'resolved' ? <CheckCheck size={20} strokeWidth={2.4} /> : <CircleSlash size={20} strokeWidth={2.4} />}
        </span>
        <p className="min-w-0 flex-1 text-ink-soft">{copy.text}</p>
      </div>
      <div>
        <label htmlFor={`${id}-note`} className="font-display font-semibold">
          {t('บันทึกสั้นๆ', 'Short note')} <span className="font-body text-sm font-normal text-ink-soft">{t('(ไม่บังคับ)', '(optional)')}</span>
        </label>
        <textarea
          id={`${id}-note`}
          rows={3}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={
            mode === 'resolved'
              ? t('เช่น ลบข้อความแล้ว เตือนไปหนึ่งครั้ง', 'e.g. Deleted the message, gave one warning')
              : t('เช่น คุยเล่นกันปกติ ไม่ผิดกติกา', 'e.g. Normal banter, no rules broken')
          }
          className={field}
        />
      </div>
      <div className="flex flex-col gap-2 pt-1 sm:flex-row-reverse">
        <Button
          type="submit"
          variant="dark"
          size="lg"
          block
          icon={mode === 'resolved' ? <CheckCheck size={18} aria-hidden /> : <CircleSlash size={18} aria-hidden />}
        >
          {copy.cta}
        </Button>
        <Button variant="ghost" block onClick={onClose}>
          {t('ยกเลิก', 'Cancel')}
        </Button>
      </div>
    </form>
  )
}
