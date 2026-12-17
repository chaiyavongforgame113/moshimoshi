import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, LogOut, Mail, UserRound } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Section } from '@/components/ui'
import { signOut, useAuth } from '@/lib/auth'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { toneVars } from './bubble'

/** Live mode only: which account this is, and a way out (after a quick "แน่ใจไหม"). */
export function Account({ tone = 'peach' }: { tone?: MochiColor }) {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const email = session?.user.email
  const viaGoogle = session?.user.app_metadata?.provider === 'google'
  const ids = useId()

  // asking takes the focus to the safe answer; "ยังก่อน" hands it back to "ออกจากระบบ"
  const out = useRef<HTMLButtonElement>(null)
  const stay = useRef<HTMLButtonElement>(null)
  const focusTo = useRef<'stay' | 'out' | null>(null)
  useEffect(() => {
    const to = focusTo.current
    focusTo.current = null
    if (to === 'stay') stay.current?.focus()
    else if (to === 'out') out.current?.focus()
  }, [asking])
  const ask = (on: boolean) => {
    focusTo.current = on ? 'stay' : 'out'
    setAsking(on)
  }

  const leave = async () => {
    setLeaving(true)
    try {
      await signOut()
      navigate('/', { replace: true })
    } finally {
      setLeaving(false)
    }
  }

  // grouped rows like the settings list: who I am, then "ออกจากระบบ" (which asks first, right under it)
  return (
    <Section tone={tone} icon={<UserRound size={20} strokeWidth={2.4} />} title={t('บัญชีของเรา', 'My account')}>
      <ul className="divide-y divide-line/70">
        <li className="flex min-h-16 items-center gap-3 py-3">
          <span className="zone-icon" style={toneVars('sky')} aria-hidden>
            <Mail size={20} strokeWidth={2.4} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-ink-soft">{viaGoogle ? t('เข้าสู่ระบบด้วย Google', 'Signed in with Google') : t('เข้าสู่ระบบด้วยอีเมล', 'Signed in with email')}</span>
            <span className="block truncate font-semibold text-ink">{email ?? t('บัญชีนี้', 'This account')}</span>
          </span>
        </li>
        <li>
          <button
            ref={out}
            type="button"
            aria-expanded={asking}
            aria-controls={asking ? `${ids}-ask` : undefined}
            onClick={() => ask(!asking)}
            className="group -mx-2 flex min-h-16 w-[calc(100%+1rem)] items-center gap-3 rounded-[1.25rem] px-2 py-3 text-left transition-[scale,background-color] duration-150 ease-squish hover:bg-cream active:scale-[0.98] active:bg-cream-2"
          >
            <span className="zone-icon" style={toneVars('peach')} aria-hidden>
              <LogOut size={20} strokeWidth={2.4} />
            </span>
            <span className="min-w-0 flex-1 font-semibold text-ink">{t('ออกจากระบบ', 'Sign out')}</span>
            <ChevronDown size={20} strokeWidth={2.4} className={`shrink-0 text-ink-soft transition-[rotate] duration-200 ${asking ? 'rotate-180' : ''}`} aria-hidden />
          </button>

          <AnimatePresence initial={false}>
            {asking && (
              <motion.div
                key="ask"
                id={`${ids}-ask`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={spring.soft}
                className="overflow-hidden"
              >
                <div role="group" aria-labelledby={`${ids}-q`} className="tile mb-1 p-3.5">
                  <p id={`${ids}-q`} className="font-display font-semibold text-ink">
                    {t('ออกจากระบบตอนนี้เลยไหม?', 'Sign out now?')}
                  </p>
                  <p id={`${ids}-what`} className="text-sm text-ink-soft">
                    {t('แชทและโปรไฟล์ยังอยู่ครบ กลับมาเข้าด้วยบัญชีเดิมได้ทุกเมื่อ', 'Your chats and profile stay safe. Come back with the same account any time')}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button ref={stay} variant="secondary" className="min-w-0 px-4 max-[359px]:px-3" disabled={leaving} aria-describedby={`${ids}-q ${ids}-what`} onClick={() => ask(false)}>
                      {t('ยังก่อน', 'Not now')}
                    </Button>
                    <Button variant="dark" className="min-w-0 px-4 max-[359px]:px-3" icon={<LogOut size={17} className="shrink-0 max-[359px]:hidden" aria-hidden />} disabled={leaving} onClick={leave}>
                      {leaving ? t('กำลังออก…', 'Signing out…') : t('ออกเลย', 'Sign out')}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      </ul>
      {!asking && (
        <p className="mt-1 text-xs text-ink-soft">
          {t('ออกจากระบบแล้ว แชทและโปรไฟล์ยังอยู่ครบ กลับมาเข้าด้วยบัญชีเดิมได้ทุกเมื่อ', 'Your chats and profile stay safe when you sign out. Come back with the same account any time')}
        </p>
      )}
    </Section>
  )
}
