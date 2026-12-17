import type { EmailOtpType } from '@supabase/supabase-js'
import { House, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ButtonLink } from '@/components/ui'
import { clearNext, pathAfterSignIn, peekNext } from '@/lib/auth'
import { t } from '@/lib/i18n'
import { db, isLive } from '@/lib/supabase'
import { AuthShell, LoadingDots } from './AuthShell'
import { authErrorText } from './errors'

let handling: { href: string; result: Promise<string> } | null = null

/**
 * Finishes any sign-in that lands here: PKCE `?code=` (Google, magic link —
 * usually already exchanged by the client on start-up), `?token_hash=` links,
 * or an error from the provider. Resolves to where we should go next.
 */
function finishSignIn(href: string): Promise<string> {
  if (handling?.href === href) return handling.result
  const result = (async () => {
    const url = new URL(href)
    const hash = new URLSearchParams(url.hash.slice(1))
    const pick = (k: string) => url.searchParams.get(k) ?? hash.get(k)
    const failed = pick('error_code') ?? pick('error')
    if (failed) throw { code: failed, message: pick('error_description') ?? '' }

    const auth = db().auth
    let session = (await auth.getSession()).data.session
    if (!session) {
      const tokenHash = url.searchParams.get('token_hash')
      const code = url.searchParams.get('code')
      if (tokenHash) {
        const type = (url.searchParams.get('type') ?? 'email') as EmailOtpType
        const { data, error } = await auth.verifyOtp({ token_hash: tokenHash, type })
        if (error) throw error
        session = data.session
      } else if (code) {
        const { data, error } = await auth.exchangeCodeForSession(code)
        if (error) throw error
        session = data.session
      }
    }
    if (!session) throw { code: 'no_session' }
    return pathAfterSignIn(url.searchParams.get('next') ?? peekNext())
  })()
  handling = { href, result }
  return result
}

/** '/auth/callback' — a quick "opening the door" moment, then on to the app. */
export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLive) return
    let gone = false
    finishSignIn(window.location.href)
      .then((path) => {
        if (gone) return
        clearNext()
        navigate(path, { replace: true })
      })
      .catch((err) => {
        console.warn('[moshi] sign-in callback', err)
        if (!gone) setError(authErrorText(err))
      })
    return () => {
      gone = true
    }
  }, [navigate])

  if (!isLive) return <Navigate to="/" replace />

  if (error) {
    return (
      <AuthShell face="sleepy" color="sky" bubble={t('ประตูติดนิดนึง', "The door's a bit stuck")}>
        <div className="text-center">
          <h1 className="font-display text-[1.625rem] leading-snug font-bold text-ink">{t('เข้าไม่สำเร็จ', "Couldn't sign you in")}</h1>
          <p className="tile mt-3 px-4 py-3 text-[15px] leading-relaxed text-ink" role="alert">
            {error}
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <ButtonLink to="/login" replace size="lg" block icon={<RotateCcw size={18} aria-hidden />}>
              {t('ลองเข้าอีกครั้ง', 'Try signing in again')}
            </ButtonLink>
            <ButtonLink to="/" replace variant="secondary" block icon={<House size={18} aria-hidden />}>
              {t('กลับหน้าแรก', 'Back to home')}
            </ButtonLink>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell face="talk" color="mint" bubble={t('แป๊บนึงนะ', 'One sec!')}>
      <div className="flex flex-col items-center py-2 text-center" role="status">
        <h1 className="font-display text-[1.625rem] leading-snug font-bold text-ink">{t('กำลังเปิดประตูให้…', 'Opening the door for you…')}</h1>
        <p className="mt-1 max-w-[19rem] text-[15px] leading-relaxed text-ink-soft">
          {t('เช็กว่าเป็นเธอจริงๆ แล้วจะพาเข้าบ้านโมชิเลย', "Making sure it's really you, then we'll head into Mochi's place")}
        </p>
        <span className="tile mt-5 flex w-full justify-center px-4 pt-5 pb-3">
          <LoadingDots />
        </span>
      </div>
    </AuthShell>
  )
}
