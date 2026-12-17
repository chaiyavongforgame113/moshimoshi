import { DoorOpen, Flag, Home } from 'lucide-react'
import { Link } from 'react-router'
import { t } from '@/lib/i18n'

/** The two staff pages as one pill switch: butter = where I am (MASTER §2). */
export function StaffNav({ current }: { current: 'reports' | 'rooms' }) {
  const items = [
    { key: 'reports', to: '/admin', label: t('รายงาน', 'Reports'), Icon: Flag },
    { key: 'rooms', to: '/admin/rooms', label: t('ห้องและอีเวนต์', 'Rooms & events'), Icon: DoorOpen },
  ] as const
  return (
    <nav
      aria-label={t('เมนูทีมงาน', 'Staff menu')}
      className="grid grid-cols-2 gap-1 rounded-full bg-cream-2 p-1 shadow-[inset_0_2px_4px_rgb(201_120_90/0.12),inset_0_-1px_0_rgb(255_255_255/0.8)] md:w-fit"
    >
      {items.map(({ key, to, label, Icon }) => {
        const here = key === current
        return (
          <Link
            key={key}
            to={to}
            aria-current={here ? 'page' : undefined}
            className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-3 font-display text-sm font-semibold transition-[scale,background-color] duration-150 ease-squish active:scale-95 md:px-6 ${
              here ? 'bg-butter text-ink shadow-[var(--shadow-puffy)]' : 'text-ink-soft hover:bg-cream-3 hover:text-ink'
            }`}
          >
            {/* under 360px the icon gives its room to the label ("ห้องและอีเวนต์" would be cut) */}
            <Icon size={17} strokeWidth={2.4} aria-hidden className="shrink-0 max-[359px]:hidden" />
            <span className="truncate">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

/** Back to the app: a 44px white circle in both staff page headers. */
export function HomeLink() {
  return (
    <Link
      to="/app"
      aria-label={t('กลับเข้าแอป', 'Back to the app')}
      title={t('กลับเข้าแอป', 'Back to the app')}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70 transition-[scale,background-color] duration-150 ease-squish hover:bg-cream active:scale-90"
    >
      <Home size={18} strokeWidth={2.4} aria-hidden />
    </Link>
  )
}
