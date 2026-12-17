import { EyeOff, ShieldCheck } from 'lucide-react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import type { MochiColor } from '@/lib/types'
import { LegalLinks } from '@/pages/legal/LegalLinks'
import { ErrorNote } from '../AuthShell'
import { GoogleButton } from './GoogleButton'

interface GoogleStepProps {
  busy: boolean
  error: string | null
  onGoogle: () => void
  /** a card above the button (inside an app's browser: how to open this page in a real one) */
  notice?: ReactNode
  /** a note right under the button */
  hint?: ReactNode
  /** Google won't work here: the button looks dimmed but still answers a press */
  blocked?: boolean
  /** id of the text that explains why, read with the button */
  describedBy?: string
  /** id for the Google button itself */
  googleId?: string
}

/** An icon bubble in a mochi tone, outside a zone (MASTER §7.2). */
const bubble = (tone: MochiColor) => ({ '--zone': MOCHI[tone].base, '--zone-ink': MOCHI[tone].ink, '--zone-shade': MOCHI[tone].shade }) as CSSProperties

/** Sign-in is Google only: one friendly button, no passwords, no codes. */
export function GoogleStep({ busy, error, onGoogle, notice, hint, blocked, describedBy, googleId }: GoogleStepProps) {
  const id = useId()
  const promises: { tone: MochiColor; Icon: typeof ShieldCheck; text: string }[] = [
    {
      tone: 'mint',
      Icon: ShieldCheck,
      text: t('เราใช้แค่ชื่อกับอีเมลจาก Google เพื่อสร้างบัญชี และไม่โพสต์อะไรแทนเธอแน่นอน', "We only use your name and email from Google to make your account, and we'll never post anything for you"),
    },
    {
      tone: 'lavender',
      Icon: EyeOff,
      text: t('อีเมลไม่โชว์ให้ใครเห็น ในแอปเธอคือโมจิกับชื่อเล่นที่ตั้งเอง', "Nobody sees your email. In the app, you're a mochi with a nickname you pick"),
    },
  ]
  return (
    <>
      <h1 className="text-center font-display text-[1.625rem] leading-snug font-bold text-ink">{t('มาเข้าโมชิกัน', 'Hop into moshimoshi')}</h1>
      <p className="mx-auto mt-1 max-w-[19rem] text-center text-[15px] leading-relaxed text-balance text-ink-soft">
        {t('เข้าด้วย Google คลิกเดียว ไม่ต้องจำรหัสผ่าน มาครั้งแรกก็สมัครให้เลย', "One click with Google, no passwords. New here? We'll set you up right away")}
      </p>

      {notice && <div className="mt-4">{notice}</div>}
      <div className="mt-5">
        <GoogleButton id={googleId} busy={busy} disabled={busy} blocked={blocked} describedBy={describedBy} onClick={onGoogle} />
      </div>
      {hint}
      <div className={error ? 'mt-3' : ''}>
        <ErrorNote id={`${id}-err`} text={error} />
      </div>

      <ul className="tile mt-4 divide-y divide-line/70 px-3.5 text-sm leading-snug text-ink">
        {promises.map(({ tone, Icon, text }) => (
          <li key={tone} className="flex items-center gap-3 py-3">
            <span className="zone-icon" style={bubble(tone)} aria-hidden>
              <Icon size={18} strokeWidth={2.4} />
            </span>
            <span className="min-w-0">{text}</span>
          </li>
        ))}
      </ul>

      <LegalLinks consent className="mt-4 text-center text-balance" />
      <p className="mt-1 text-center">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center justify-center rounded-full px-3 py-1 text-sm font-semibold text-balance text-ink-soft underline decoration-peach decoration-2 underline-offset-4 transition-[scale,color] duration-150 ease-squish hover:text-ink active:scale-95"
        >
          {t('ยังไม่พร้อม? ไปดูหน้าแรกก่อนก็ได้', 'Not ready? Look around the home page first')}
        </Link>
      </p>
    </>
  )
}
