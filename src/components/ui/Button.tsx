import { motion, type HTMLMotionProps } from 'motion/react'
import { forwardRef, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { spring } from '@/lib/motion'

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'dark'
type Size = 'sm' | 'md' | 'lg'

// not ready / disabled: a flat warm pill (ink-soft on cream-3 is 5.6:1), never faded or greyed out
const OFF = 'disabled:bg-cream-3 disabled:text-ink-soft disabled:shadow-none disabled:ring-0'

const VARIANT: Record<Variant, string> = {
  // coral fill + warm ink text keeps ≥4.5:1 contrast; the puffy lip squashes flat while pressed
  primary: `bg-coral text-ink shadow-[var(--shadow-puffy)] hover:bg-[color-mix(in_srgb,var(--color-coral),white_12%)] active:shadow-[inset_0_-1.5px_0_rgb(59_38_34/0.1),inset_0_2px_0_rgb(255_255_255/0.6)] ${OFF}`,
  // the one white pill: secondary buttons, icon buttons, zoneAction, back and close buttons
  secondary: `bg-white text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)] hover:bg-cream ${OFF}`,
  soft: `bg-cream-2 text-ink hover:bg-cream-3 ${OFF}`,
  ghost: 'bg-transparent text-ink hover:bg-ink/5 disabled:text-ink-faint',
  // final, can't-undo confirms only (block, report, delete)
  dark: `bg-ink text-cream shadow-[inset_0_-3px_0_rgb(0_0_0/0.25),inset_0_1.5px_0_rgb(255_255_255/0.12),0_10px_24px_-10px_rgb(59_38_34/0.6)] hover:bg-[color-mix(in_srgb,var(--color-ink),white_8%)] ${OFF}`,
}

const SIZE: Record<Size, string> = {
  // 40px tall, with an invisible 44px tap area
  sm: 'h-10 px-4 text-sm gap-1.5 rounded-full after:absolute after:inset-x-0 after:-inset-y-0.5',
  md: 'h-12 px-5 text-[15px] gap-2 rounded-full',
  lg: 'h-14 px-7 text-base gap-2.5 rounded-full',
}

const base =
  'relative select-none items-center justify-center whitespace-nowrap font-display font-semibold tracking-tight transition-[color,background-color,box-shadow] disabled:pointer-events-none'

// a bare display utility in className (e.g. "hidden md:inline-flex") must win over the default
const display = (className: string) => (/(^|\s)(hidden|block|flex|grid|inline-block)(\s|$)/.test(className) ? '' : 'inline-flex')

interface Common {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconRight?: ReactNode
  block?: boolean
}

export type ButtonProps = Common & Omit<HTMLMotionProps<'button'>, 'children'> & { children?: ReactNode }

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, iconRight, block, className = '', children, type = 'button', ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.94, y: 1 }}
      transition={spring.bouncy}
      className={`${base} ${display(className)} ${VARIANT[variant]} ${SIZE[size]} ${block ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </motion.button>
  )
})

const MotionLink = motion.create(Link)

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  block,
  className = '',
  children,
  ...rest
}: Common &
  Omit<LinkProps, 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'children'> & {
    children?: ReactNode
  }) {
  return (
    <MotionLink
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.94, y: 1 }}
      transition={spring.bouncy}
      className={`${base} ${display(className)} ${VARIANT[variant]} ${SIZE[size]} ${block ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </MotionLink>
  )
}

/** Round icon-only button, 44px (a white clay circle by default). `label` is required for screen readers. */
export function IconButton({
  label,
  children,
  className = '',
  variant = 'secondary',
  ...rest
}: { label: string; variant?: Variant } & Omit<HTMLMotionProps<'button'>, 'children'> & { children: ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.88 }}
      transition={spring.bouncy}
      className={`${display(className)} size-11 shrink-0 items-center justify-center rounded-full transition-[color,background-color,box-shadow] ${VARIANT[variant]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}
