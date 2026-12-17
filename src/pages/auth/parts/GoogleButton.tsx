import { Button } from '@/components/ui'
import { t } from '@/lib/i18n'

/** The standard multicolour "G" (Google's sign-in branding asks for it as-is, on white). */
function GoogleMark() {
  return (
    <span aria-hidden className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white shadow-[inset_0_-2px_0_rgb(59_38_34/0.08),0_2px_6px_-2px_rgb(59_38_34/0.25)]">
      <svg viewBox="0 0 48 48" width={20} height={20}>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
    </span>
  )
}

interface GoogleButtonProps {
  id?: string
  busy: boolean
  disabled: boolean
  /** Google won't work here (an app's own browser): looks dimmed but stays pressable, and the press explains instead */
  blocked?: boolean
  describedBy?: string
  onClick: () => void
}

/** The page's one main action: a puffy coral pill with the G on its own white disc. */
export function GoogleButton({ id, busy, disabled, blocked = false, describedBy, onClick }: GoogleButtonProps) {
  return (
    <Button
      id={id}
      // blocked: the flat "not ready" cream look, without disabling the press
      variant={blocked ? 'soft' : 'primary'}
      size="lg"
      block
      icon={<GoogleMark />}
      disabled={disabled}
      onClick={onClick}
      aria-busy={busy || undefined}
      aria-disabled={blocked || undefined}
      aria-describedby={describedBy}
      // label centred on the button (span pr balances the disc); under 360px that room goes to the label so it never truncates
      className="pr-6 pl-2.5 max-[360px]:pr-3"
    >
      <span className="min-w-0 flex-1 truncate pr-8 text-center max-[360px]:pr-2">
        {busy ? t('กำลังพาไป Google…', 'Taking you to Google…') : t('เข้าด้วย Google', 'Continue with Google')}
      </span>
    </Button>
  )
}
