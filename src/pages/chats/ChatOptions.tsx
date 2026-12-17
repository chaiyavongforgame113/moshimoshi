import { motion } from 'motion/react'
import { ChevronRight, Ellipsis, MessageCircleOff, Star } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, IconButton, Sheet } from '@/components/ui'
import { t } from '@/lib/i18n'
import { toggleChatStar } from '@/lib/progress'
import { useMoshi } from '@/lib/store'
import { spring } from '@/lib/motion'
import type { Chat, MochiColor } from '@/lib/types'
import { chatPhase, toneVars } from './lib'

type Step = 'options' | 'confirm' | 'final'

export function ChatOptions({ chat, name, userId, starred }: { chat: Chat; name: string; userId: string; starred: boolean }) {
  const closeChat = useMoshi((s) => s.closeChat)
  const [step, setStep] = useState<Step | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)
  const inFlight = useRef(false)
  const cancel = useRef<HTMLButtonElement>(null)
  const canClose = chatPhase(chat) === 'open'
  const optionsLabel = t(`ตัวเลือกแชทกับ ${name}`, `Chat options for ${name}`)

  useEffect(() => {
    if (step === 'confirm' || step === 'final') cancel.current?.focus()
  }, [step])

  const dismiss = () => {
    if (inFlight.current) return
    setStep(null)
    setFailed(false)
    setAcknowledged(false)
  }

  const confirmClose = async () => {
    if (inFlight.current || step !== 'final' || !canClose || !acknowledged) return
    inFlight.current = true
    setBusy(true)
    setFailed(false)
    try {
      if (await closeChat(chat.id)) setStep(null)
      else setFailed(true)
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <IconButton label={optionsLabel} variant="ghost" onClick={() => setStep('options')} aria-haspopup="dialog">
        <Ellipsis size={20} aria-hidden />
      </IconButton>
      <Sheet
        open={step !== null}
        title={step === 'options' || step === null ? optionsLabel : t('ปิดแชทสำหรับทั้งสองคน?', 'Close chat for both people?')}
        onClose={dismiss}
        width={420}
      >
        {step === 'options' ? (
          <div className="grid gap-2 pb-2">
            <OptionRow
              tone="butter"
              icon={<Star size={20} strokeWidth={2.4} fill={starred ? 'currentColor' : 'none'} aria-hidden />}
              label={starred ? t('เอาดาวออก', 'Unstar chat') : t('ติดดาวแชท', 'Star chat')}
              onClick={() => {
                toggleChatStar(userId, chat.id)
                dismiss()
              }}
            />
            {canClose && (
              <OptionRow tone="cream" icon={<MessageCircleOff size={20} strokeWidth={2.4} aria-hidden />} label={t('ปิดแชท', 'Close chat')} onClick={() => setStep('confirm')} />
            )}
          </div>
        ) : step && (
          <div className="space-y-3 pb-2">
            <p className="tile flex items-start gap-3 p-4 text-sm leading-relaxed text-ink">
              <span className="zone-icon size-9 shrink-0 rounded-[0.875rem]" style={toneVars('cream')} aria-hidden>
                <MessageCircleOff size={18} strokeWidth={2.4} />
              </span>
              <span className="min-w-0">
                {chat.closedAt
                  ? t('แชทนี้ปิดสำหรับทั้งสองคนแล้ว', 'This chat is already closed for both people.')
                  : step === 'confirm'
                    ? t(`ถ้าปิดแชท เธอกับ ${name} จะส่งข้อความหากันในแชทนี้ไม่ได้ ทั้งสองคนยังอ่านประวัติได้`, `If you close this chat, you and ${name} will no longer be able to message each other here. Both of you can still read the history.`)
                    : t('ปิดแล้วเปิดใหม่ไม่ได้ ยืนยันอีกครั้งเพื่อปิดแชทสำหรับทั้งสองคน', 'This can’t be undone. Confirm to permanently close the chat for both people.')}
              </span>
            </p>
            {step === 'final' && canClose && (
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[1.25rem] bg-white px-4 py-2 text-sm font-semibold text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)]">
                <input
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(event) => setAcknowledged(event.target.checked)}
                  disabled={busy}
                  className="size-5 shrink-0 cursor-pointer accent-[var(--color-ink)]"
                />
                {t('เข้าใจแล้วว่าปิดแชทถาวร', 'I understand this closes the chat permanently')}
              </label>
            )}
            {failed && <p role="alert" className="text-sm font-semibold text-ink">{t('ปิดแชทไม่สำเร็จ ลองใหม่อีกครั้งนะ', 'Couldn’t close the chat. Please try again.')}</p>}
            {/* the step's answer on top, the way back under it: full width, so long words never squeeze */}
            <div className="grid gap-2 pt-1">
              {canClose && (step === 'confirm' ? (
                <Button key="continue" variant="secondary" block onClick={() => setStep('final')}>
                  {t('ไปต่อ', 'Continue')}
                </Button>
              ) : (
                <Button key="close" variant="dark" block icon={<MessageCircleOff size={18} aria-hidden />} onClick={confirmClose} disabled={busy || !acknowledged}>
                  {busy ? t('กำลังปิด…', 'Closing…') : t('ยืนยันปิดแชท', 'Confirm close chat')}
                </Button>
              ))}
              <Button ref={cancel} variant="ghost" block onClick={dismiss} disabled={busy}>{t('ยกเลิก', 'Cancel')}</Button>
            </div>
          </div>
        )}
      </Sheet>
    </>
  )
}

/** One choice in the options sheet: a toned icon bubble and a label, the whole row one button. */
function OptionRow({ tone, icon, label, onClick }: { tone: MochiColor; icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      transition={spring.bouncy}
      className="flex min-h-15 w-full items-center gap-3 rounded-[1.25rem] bg-white px-3 py-2.5 text-left font-display text-base font-semibold text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)] transition-colors hover:bg-surface-2"
    >
      <span className="zone-icon" style={toneVars(tone)}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">{label}</span>
      <ChevronRight size={20} strokeWidth={2.4} className="shrink-0 text-ink-soft" aria-hidden />
    </motion.button>
  )
}
