import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { t } from '@/lib/i18n'
import type { MochiColor } from '@/lib/types'
import { IconButton } from './Button'
import { Zone } from './Zone'

/**
 * Page title row. Below lg it's sticky (solid cream, never see-through, a soft fade under it so
 * content slides away instead of being cut); `back` shows the white back circle.
 */
export function PageHeader({
  title,
  subtitle,
  back,
  action,
  className = '',
}: {
  title: ReactNode
  subtitle?: ReactNode
  back?: boolean | string
  action?: ReactNode
  className?: string
}) {
  const navigate = useNavigate()
  return (
    <header
      className={`safe-top sticky top-0 z-30 -mx-4 mb-4 flex min-h-[4.25rem] items-center gap-3 bg-cream px-4 pb-2.5 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-cream after:to-transparent lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-8 lg:after:hidden ${className}`}
    >
      {back && (
        <IconButton label={t('ย้อนกลับ', 'Back')} onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}>
          <ChevronLeft size={22} strokeWidth={2.6} aria-hidden />
        </IconButton>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="overflow-x-clip font-display text-2xl leading-[1.3] font-bold tracking-tight min-[400px]:text-[1.625rem] lg:text-3xl">{title}</h1>
        {subtitle && <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft sm:line-clamp-1 sm:text-sm">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

/** A framed zone of a page (see Zone): a title band with an optional action, then the content. */
export function Section({
  title,
  action,
  icon,
  note,
  tone,
  children,
  className = '',
}: {
  title?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  note?: ReactNode
  tone?: MochiColor
  children: ReactNode
  className?: string
}) {
  return (
    <Zone title={title} action={action} icon={icon} note={note} tone={tone} className={`mt-4 ${className}`}>
      {children}
    </Zone>
  )
}
