import { motion } from 'motion/react'
import { AlertTriangle, CheckCheck, CircleSlash, DoorOpen, Flag, ImageOff, MessageCircle, PauseCircle, PlayCircle, Trash2, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Avatar, Button } from '@/components/ui'
import { useCatalog } from '@/data/catalog'
import { imageFromPath, useChatImage } from '@/data/chatImages'
import { lastActiveLabel, messageTime, minutesAgo } from '@/data/live/time'
import { dateLocale, known, t } from '@/lib/i18n'
import { roomInLang } from '@/lib/i18n/catalog'
import { spring } from '@/lib/motion'
import type { Room } from '@/lib/types'
import type { AdminReport, Closing } from './api'

const stamp = (ms: number) =>
  new Intl.DateTimeFormat(dateLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' }).format(ms)
const fullStamp = (ms: number) => new Intl.DateTimeFormat(dateLocale(), { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(ms)

/** "15 นาทีที่แล้ว" within the week, then a date. */
function ago(iso: string) {
  return known(minutesAgo(iso) < 7 * 24 * 60 ? lastActiveLabel(iso) : messageTime(iso))
}

const fullDate = (iso: string) => {
  const ms = Date.parse(iso)
  return Number.isNaN(ms) ? undefined : fullStamp(ms)
}

/**
 * reports.reason is stored as the Thai option text from the report sheets
 * (people/profile/SafetyMenu, and the chat photo viewer); known() has the English labels.
 */
export const reasonLabel = (reason: string) => known(reason)

/** The room's English name when we have one; the name stored with the report otherwise. */
const roomName = (id: string, stored: string | null) => roomInLang({ id, name: stored ?? id } as Room).name

/** Same, when only the stored (Thai) room name is left. */
const roomNameByStored = (stored: string) => {
  const room = useCatalog.getState().rooms.find((r) => r.name === stored)
  return room ? roomName(room.id, stored) : stored
}

export const isSuspended = (until: string | null | undefined) => !!until && Date.parse(until) > Date.now()

/** Earlier reports about the person; the server leaves out the ones closed as ไม่ผิดกติกา. */
export const priorText = (n: number) =>
  n > 0
    ? t(`ถูกรายงานก่อนหน้านี้ ${n} ครั้ง (ไม่นับที่ไม่ผิดกติกา)`, `Reported ${n} ${n === 1 ? 'time' : 'times'} before (not counting “no violation”)`)
    : t('ไม่มีรายงานก่อนหน้านี้ (ไม่นับที่ไม่ผิดกติกา)', 'No earlier reports (not counting “no violation”)')

export interface CardActions {
  onResolve: (r: AdminReport, mode: Closing) => void
  onSuspend: (r: AdminReport) => void
  onUnsuspend: (r: AdminReport) => void
  onDeleteMessage: (r: AdminReport) => void
}

// footer buttons: equal halves from 375px; narrower phones give every button (both rows alike) a whole row,
// since the longest labels (~150px) don't fit a half there
const half = 'flex-1 max-[374px]:basis-full'

export function ReportCard({ report, busy, ...act }: { report: AdminReport; busy: ReadonlySet<string> } & CardActions) {
  const { target, reporter, message } = report
  const open = report.status === 'open'
  const suspended = isSuspended(target?.suspendedUntil)
  const userBusy = !!target && busy.has(`user:${target.id}`)
  const reportBusy = busy.has(`report:${report.id}`)
  const canDelete = !!message && !message.removedBy && (!!message.roomMessageId || (!!message.image && !!message.chatMessageId))
  // a photo out of the chat (unsent by its author, or a takedown that left the file) whose file still opens
  const leftover = message?.image && message.removedBy && !message.fileGone ? message.image : null
  const { src: leftoverSrc } = useChatImage(leftover ? imageFromPath(leftover) : undefined)
  const fileLeft = !!leftover && !!leftoverSrc
  const deleteKey = fileLeft ? `file:${leftover}` : `msg:${message?.roomMessageId ?? message?.chatMessageId}`
  const tools = canDelete || fileLeft || !!target
  const closedBy = [report.resolverName, report.resolvedAt && ago(report.resolvedAt)].filter(Boolean).join(' · ')

  return (
    <article className="card flex h-full flex-col gap-3 p-4 sm:p-5" aria-label={t(`รายงาน: ${report.reason}`, `Report: ${reasonLabel(report.reason)}`)}>
      <header className="space-y-1.5">
        {/* the reason gets the whole row and wraps rather than cut; 1rem radius keeps a 2-line pill soft */}
        <p className="flex min-h-8 w-fit max-w-full items-center gap-1.5 rounded-[1rem] bg-pink-light py-1 pr-3 pl-1 text-sm font-semibold text-ink">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-pink" aria-hidden>
            <Flag size={13} strokeWidth={2.6} />
          </span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{reasonLabel(report.reason)}</span>
        </p>
        <p className="flex min-w-0 items-center gap-2 text-xs text-ink-soft">
          {reporter ? <Avatar color={reporter.color} size={24} face="smile" /> : null}
          <span className="truncate">
            {t(`รายงานโดย ${reporter?.name ?? 'บัญชีที่ลบไปแล้ว'}`, `Reported by ${reporter?.name ?? 'a deleted account'}`)}
          </span>
          <time dateTime={report.createdAt} title={fullDate(report.createdAt)} className="ml-auto shrink-0">
            {ago(report.createdAt)}
          </time>
        </p>
      </header>

      {report.details && <p className="leading-relaxed whitespace-pre-line text-ink [overflow-wrap:anywhere]">{report.details}</p>}

      <Context report={report} fileLeft={fileLeft} />

      {target ? (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar color={target.color} size={48} face={suspended ? 'sleepy' : 'smile'} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-ink-soft">{t('คนที่ถูกรายงาน', 'Reported person')}</p>
            <Link
              to={`/app/people/${target.id}`}
              className="relative block truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-[11px] hover:underline"
            >
              {target.name}
            </Link>
            {target.priorReports >= 2 ? (
              <p className="mt-1 inline-flex items-start gap-1.5 rounded-[0.75rem] bg-peach-light px-2 py-0.5 text-xs font-semibold text-ink">
                <AlertTriangle size={14} strokeWidth={2.6} aria-hidden className="mt-[3px] shrink-0 text-coral-deep" />
                {priorText(target.priorReports)}
              </p>
            ) : (
              <p className="text-xs text-ink-soft">{priorText(target.priorReports)}</p>
            )}
          </div>
        </div>
      ) : (
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <UserRound size={16} aria-hidden />
          {t('บัญชีนี้ถูกลบไปแล้ว', 'This account has been deleted')}
        </p>
      )}

      {suspended && target?.suspendedUntil && (
        <p className="flex items-center gap-2 rounded-[1.25rem] bg-lavender-light px-3.5 py-2.5 text-sm text-ink">
          <PauseCircle size={16} aria-hidden className="shrink-0" />
          {t(`พักบัญชีอยู่ถึง ${stamp(Date.parse(target.suspendedUntil))}`, `Suspended until ${stamp(Date.parse(target.suspendedUntil))}`)}
        </p>
      )}

      {!open && (
        <div className="tile px-3.5 py-3 text-sm">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <StatusBadge status={report.status} />
            {closedBy && <span className="text-xs text-ink-soft">{closedBy}</span>}
          </div>
          {(report.note || report.resolvedAt) && (
            <p className="mt-1.5 [overflow-wrap:anywhere]">{report.note ? <span className="text-ink">{report.note}</span> : <span className="text-ink-soft">{t('ไม่มีบันทึก', 'No note')}</span>}</p>
          )}
        </div>
      )}

      {(tools || open) && (
        <div className="mt-auto space-y-2 border-t border-line/70 pt-3">
          {tools && (
            <div className="flex flex-wrap gap-2">
              {(canDelete || fileLeft) && <DeleteMessage photo={!!message?.image} busy={busy.has(deleteKey)} onConfirm={() => act.onDeleteMessage(report)} />}
              {target &&
                (suspended ? (
                  <Button size="sm" variant="soft" className={half} icon={<PlayCircle size={16} aria-hidden className="text-success" />} disabled={userBusy} onClick={() => act.onUnsuspend(report)}>
                    {t('ปลดพัก', 'Unsuspend')}
                  </Button>
                ) : (
                  <Button size="sm" variant="soft" className={half} icon={<PauseCircle size={16} aria-hidden className="text-danger" />} disabled={userBusy} onClick={() => act.onSuspend(report)}>
                    {t('พักบัญชี', 'Suspend')}
                  </Button>
                ))}
            </div>
          )}
          {open && (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" className={half} icon={<CircleSlash size={18} aria-hidden />} disabled={reportBusy} onClick={() => act.onResolve(report, 'dismissed')}>
                {t('ไม่ผิดกติกา', 'No violation')}
              </Button>
              <Button className={half} icon={<CheckCheck size={18} aria-hidden />} disabled={reportBusy} onClick={() => act.onResolve(report, 'resolved')}>
                {t('เคลียร์แล้ว', 'Resolve')}
              </Button>
            </div>
          )}
        </div>
      )}
    </article>
  )
}

/**
 * Where it happened, with the reported message quoted when there is one. `fileLeft`: the
 * photo is out of the chat but its file is still stored (it can be deleted from the card).
 */
function Context({ report, fileLeft }: { report: AdminReport; fileLeft: boolean }) {
  const m = report.message
  if (!m) {
    return (
      <p className="tile flex items-center gap-2 px-3.5 py-3 text-sm text-ink-soft">
        <UserRound size={16} aria-hidden className="shrink-0" />
        {t('รายงานจากหน้าโปรไฟล์', 'Reported from their profile')}
      </p>
    )
  }
  return (
    <figure className="tile px-3.5 py-3">
      <figcaption className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-soft">
        {m.kind === 'room' ? <DoorOpen size={14} aria-hidden /> : <MessageCircle size={14} aria-hidden />}
        {m.kind === 'room' ? (
          <>
            {t('ข้อความในห้อง', 'Message in room')}
            {m.roomId ? (
              <Link to={`/app/rooms/${m.roomId}`} className="relative font-semibold text-ink underline underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-3">
                {roomName(m.roomId, m.context)}
              </Link>
            ) : (
              m.context && <span className="font-semibold text-ink">{roomNameByStored(m.context)}</span>
            )}
          </>
        ) : (
          t('ข้อความในแชทส่วนตัว', 'Message in a private chat')
        )}
      </figcaption>
      {m.image && !m.fileGone && m.removedBy !== 'staff' ? (
        // also once its author deleted it from the chat: the server keeps the file while the report is open
        <>
          <ReportedPhoto path={m.image} />
          {m.removedBy === 'author' && <p className="mt-1.5 text-xs font-semibold text-ink-soft">{t('เจ้าของลบข้อความนี้ไปแล้ว', 'Deleted by its author')}</p>}
        </>
      ) : m.removedBy ? (
        <div className="mt-1.5 text-sm">
          {m.body && !m.image && <s className="whitespace-pre-line text-ink-faint [overflow-wrap:anywhere]">{m.body}</s>}
          <p className="text-xs font-semibold text-ink-soft">{m.removedBy === 'staff' ? t('ทีมงานลบข้อความนี้แล้ว', 'Removed by staff') : t('เจ้าของลบข้อความนี้ไปแล้ว', 'Deleted by its author')}</p>
          {fileLeft && <p className="text-xs text-ink-soft">{t('แต่ไฟล์รูปยังค้างอยู่ในระบบ', 'Its photo file is still stored')}</p>}
        </div>
      ) : (
        <blockquote className="mt-1.5 leading-relaxed whitespace-pre-line text-ink [overflow-wrap:anywhere]">{m.body}</blockquote>
      )}
    </figure>
  )
}

/** A reported photo, for the team to judge (admins can open the chat photos that are in a report, no others). */
function ReportedPhoto({ path }: { path: string }) {
  const image = imageFromPath(path)
  const { src, failed } = useChatImage(image)
  if (!image) return null
  return (
    <div className="mt-2 flex max-h-72 items-center justify-center overflow-hidden rounded-xl bg-white">
      {src && !failed ? (
        <img src={src} alt={t('รูปที่ถูกรายงาน', 'The reported photo')} className="max-h-72 w-auto max-w-full object-contain" />
      ) : (
        <p className="flex items-center gap-1.5 p-4 text-sm text-ink-soft">
          <ImageOff size={16} aria-hidden />
          {failed ? t('เปิดรูปไม่ได้ (อาจถูกลบไปแล้ว)', "Can't open the photo (it may be gone)") : t('กำลังโหลดรูป…', 'Loading the photo…')}
        </p>
      )}
    </div>
  )
}

/**
 * Two taps: ask first, then delete. Focus moves to "ไม่ลบ", and back to the delete button
 * on "ไม่ลบ". The question folds back after a few seconds, but never while focus is inside it.
 */
function DeleteMessage({ photo, busy, onConfirm }: { photo: boolean; busy: boolean; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false)
  const [hold, setHold] = useState(false)
  const noRef = useRef<HTMLButtonElement>(null)
  const askRef = useRef<HTMLButtonElement>(null)
  const cancelled = useRef(false)

  useEffect(() => {
    if (asking) noRef.current?.focus()
    else if (cancelled.current) askRef.current?.focus()
    cancelled.current = false
  }, [asking])

  useEffect(() => {
    if (!asking || hold) return
    const timer = window.setTimeout(() => setAsking(false), 6000)
    return () => window.clearTimeout(timer)
  }, [asking, hold])

  const close = (cancel: boolean) => {
    cancelled.current = cancel
    setHold(false)
    setAsking(false)
  }

  if (!asking) {
    return (
      <Button ref={askRef} size="sm" variant="soft" className={half} icon={<Trash2 size={16} aria-hidden className="text-danger" />} disabled={busy} onClick={() => setAsking(true)}>
        {photo ? t('ลบรูป', 'Delete photo') : t('ลบข้อความ', 'Delete message')}
      </Button>
    )
  }
  return (
    <motion.span
      initial={{ scale: 0.94, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={spring.bouncy}
      className="flex flex-[1_1_100%] items-center gap-1.5 rounded-full bg-cream-3 py-1 pr-1 pl-4 text-sm font-semibold text-ink"
      role="group"
      aria-label={photo ? t('ยืนยันการลบรูป', 'Confirm deleting the photo') : t('ยืนยันการลบข้อความ', 'Confirm deleting the message')}
      aria-live="polite"
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHold(false)
      }}
    >
      <Trash2 size={16} aria-hidden className="shrink-0 text-danger max-[359px]:hidden" />
      <span className="min-w-0 flex-1">{t('ลบจริงไหม', 'Delete it?')}</span>
      <Button
        size="sm"
        variant="dark"
        onClick={() => {
          close(false)
          onConfirm()
        }}
      >
        {t('ลบเลย', 'Delete')}
      </Button>
      <Button ref={noRef} size="sm" variant="ghost" onClick={() => close(true)}>
        {t('ไม่ลบ', 'Keep')}
      </Button>
    </motion.span>
  )
}

function StatusBadge({ status }: { status: AdminReport['status'] }) {
  return status === 'resolved' ? (
    <span className="inline-flex min-h-7 items-center gap-1 rounded-full bg-mint-light px-2.5 text-xs font-semibold text-ink">
      <CheckCheck size={14} aria-hidden className="text-success" />
      {t('เคลียร์แล้ว', 'Resolved')}
    </span>
  ) : (
    <span className="inline-flex min-h-7 items-center gap-1 rounded-full bg-cream-3 px-2.5 text-xs font-semibold text-ink">
      <CircleSlash size={14} aria-hidden />
      {t('ไม่ผิดกติกา', 'No violation')}
    </span>
  )
}
