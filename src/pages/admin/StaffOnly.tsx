import { motion, useReducedMotion } from 'motion/react'
import { Home, LogIn, RotateCcw, ShieldCheck } from 'lucide-react'
import { Avatar, Button, ButtonLink, type MochiFace } from '@/components/ui'
import { L, loc, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { toneVars } from '@/pages/home/Block'

export type GateReason = 'demo' | 'signedOut' | 'denied' | 'error'

type Copy = { face: MochiFace; text: string }

const COPY: Record<GateReason, Copy> = {
  demo: loc<Copy>({
    face: 'sleepy',
    text: L('ตอนนี้แอปอยู่ในโหมดตัวอย่าง หน้านี้เปิดได้เฉพาะตอนเชื่อมต่อระบบจริงนะ', "The app is running on sample data. This page only opens when it's connected to the real backend"),
  }),
  signedOut: loc<Copy>({ face: 'wink', text: L('เข้าสู่ระบบด้วยบัญชีทีมงานก่อนนะ แล้วเดี๋ยวพากลับมาที่นี่', "Sign in with a staff account first, and we'll bring you right back here") }),
  denied: loc<Copy>({ face: 'smile', text: L('บัญชีนี้ยังไม่มีสิทธิ์ดูหน้านี้ ถ้าคิดว่าควรมี ทักทีมงานได้เลย', "This account doesn't have access to this page. If you think it should, contact the team") }),
  error: loc<Copy>({ face: 'sleepy', text: L('เช็กสิทธิ์ไม่สำเร็จ สัญญาณอาจหลุดไปนิด ลองใหม่อีกทีนะ', "Couldn't check your access. The connection may have dropped. Try again") }),
}

/** Mochi with a little staff badge on its corner. */
function StaffMochi({ face, size }: { face: MochiFace; size: number }) {
  const reduce = useReducedMotion()
  return (
    <span className="relative inline-flex">
      <span className="motion-safe:animate-float">
        <Avatar color="lavender" size={size} face={face} />
      </span>
      <motion.span
        aria-hidden
        initial={reduce ? false : { scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ ...spring.bouncy, delay: 0.25 }}
        className="zone-icon absolute -right-1 bottom-0 size-9 rounded-full ring-[3px] ring-white"
        style={toneVars('butter')}
      >
        <ShieldCheck size={18} strokeWidth={2.4} />
      </motion.span>
    </span>
  )
}

/** Friendly wall for anyone who isn't on the team (or when the app runs on sample data). */
export function StaffOnly({ reason, onRetry }: { reason: GateReason; onRetry?: () => void }) {
  const { face, text } = COPY[reason]
  // one main (coral) button; going home is the quiet way out when there is something else to do
  const other = reason === 'signedOut' || (reason === 'error' && !!onRetry)
  return (
    <main className="relative z-10 flex min-h-dvh items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring.soft}
        className="card flex w-full max-w-sm flex-col items-center gap-3 px-6 py-8 text-center"
        role={reason === 'error' ? 'alert' : undefined}
      >
        <StaffMochi face={face} size={96} />
        <h1 className="mt-1 font-display text-2xl leading-snug font-bold text-ink">{t('หน้านี้สำหรับทีมงาน', 'Staff only')}</h1>
        <p className="max-w-xs text-ink-soft">{text}</p>
        <div className="mt-2 flex w-full flex-col gap-2">
          {reason === 'signedOut' && (
            <ButtonLink to="/login?next=%2Fadmin" block icon={<LogIn size={18} aria-hidden />}>
              {t('เข้าสู่ระบบ', 'Sign in')}
            </ButtonLink>
          )}
          {reason === 'error' && onRetry && (
            <Button block icon={<RotateCcw size={18} aria-hidden />} onClick={onRetry}>
              {t('ลองใหม่', 'Try again')}
            </Button>
          )}
          <ButtonLink to={reason === 'demo' ? '/' : '/app'} block variant={other ? 'secondary' : 'primary'} icon={<Home size={18} aria-hidden />}>
            {t('กลับหน้าหลัก', 'Back to home')}
          </ButtonLink>
        </div>
      </motion.div>
    </main>
  )
}

export function StaffLoading() {
  return (
    <main className="relative z-10 flex min-h-dvh items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-center" role="status">
        <span className="motion-safe:animate-bounce">
          <Avatar color="lavender" size={80} face="happy" />
        </span>
        <p className="font-display text-lg font-semibold text-ink">{t('กำลังเช็กสิทธิ์…', 'Checking access…')}</p>
      </div>
    </main>
  )
}
