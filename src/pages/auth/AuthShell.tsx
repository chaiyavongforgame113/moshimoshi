import { motion, useReducedMotion } from 'motion/react'
import { CircleAlert } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { Avatar, LangToggle, type MochiFace } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'

interface AuthShellProps {
  face: MochiFace
  color?: MochiColor
  /** a little speech bubble above the card */
  bubble?: string
  children: ReactNode
}

/** The halo takes a neighbouring pastel so the mochi stands out from it instead of melting into its own colour. */
const HALO: Record<MochiColor, MochiColor> = { peach: 'butter', butter: 'peach', mint: 'sky', sky: 'lavender', lavender: 'pink', pink: 'lavender', cream: 'peach' }

/** Shared frame for the auth pages: logo row, a mochi on a pastel halo peeking over one clay card tinted in its colour. */
export function AuthShell({ face, color = 'peach', bubble, children }: AuthShellProps) {
  const reduce = useReducedMotion()
  const p = MOCHI[color]
  const h = MOCHI[HALO[color]]
  // the card is a zone in the mochi's colour: a tint under the top edge and a glow in its corner
  const tone = { '--zone': p.base, '--zone-shade': p.shade, '--zone-light': p.light, '--zone-ink': p.ink } as CSSProperties
  return (
    <div className="relative z-10 flex min-h-dvh flex-col overflow-x-clip">
      <header className="safe-top flex items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full pr-2 font-display text-xl font-semibold text-ink"
          aria-label={t('moshimoshi หน้าแรก', 'moshimoshi home')}
        >
          <Avatar color="cream" size={36} face="happy" />
          moshimoshi
        </Link>
        <LangToggle size="sm" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-3 pb-6 sm:px-6 sm:pb-12">
        <div className="w-full max-w-md">
          <div className="relative flex flex-col items-center">
            {bubble && (
              <motion.p
                key={bubble}
                initial={reduce ? false : { opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={spring.bouncy}
                className="relative z-20 mb-1.5 rounded-full bg-white px-4 py-1.5 font-display text-sm font-semibold text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70"
                aria-hidden
              >
                {bubble}
                <span className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 rounded-[3px] bg-white" />
              </motion.p>
            )}
            <div className="relative -mb-10 flex size-[7.5rem] items-end justify-center">
              {/* a solid pastel halo with a white rim the mochi sits on; the card slides over its lower part */}
              <motion.span
                aria-hidden
                initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={spring.bouncy}
                className="absolute inset-0 rounded-full shadow-[inset_0_-4px_0_rgb(59_38_34/0.08),inset_0_3px_0_rgb(255_255_255/0.7)] ring-[3px] ring-white"
                style={{ background: `radial-gradient(circle at 50% 30%, ${h.light}, ${h.base} 58%, ${h.shade})` }}
              />
              <motion.div
                initial={reduce ? false : { y: 24, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={spring.bouncy}
                className="relative z-10"
              >
                {/* the float lives on its own layer: a CSS animation would override the entrance transform */}
                <span className={`block ${reduce ? '' : 'animate-float'}`}>
                  {/* a little wiggle each time the face changes (pressed, error, blocked…) */}
                  <motion.span key={face} className="block" animate={reduce ? undefined : { rotate: [0, -7, 6, -3, 0] }} transition={{ duration: 0.5, ease: 'easeOut' }}>
                    <Avatar color={color} size={96} face={face} />
                  </motion.span>
                </span>
              </motion.div>
            </div>
          </div>

          <motion.section
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring.soft}
            className="zone relative z-[1] px-5 pt-12 pb-5 max-[360px]:px-4 sm:px-8 sm:pb-7"
            style={tone}
          >
            {children}
          </motion.section>
        </div>
      </main>
    </div>
  )
}

/** The small divider with a word in the middle ("หรือ"). */
export function Divider({ label }: { label: string }) {
  return (
    <div className="my-4 flex items-center gap-3 text-sm font-semibold text-ink-soft" role="separator" aria-label={label}>
      <span className="h-0.5 flex-1 rounded-full bg-line" />
      {label}
      <span className="h-0.5 flex-1 rounded-full bg-line" />
    </div>
  )
}

/** Error under a button: a compact pink note with an icon (announced as an alert). Takes no room while empty. */
export function ErrorNote({ id, text }: { id: string; text: string | null }) {
  return (
    <p
      id={id}
      role="alert"
      className={text ? 'flex items-start gap-2.5 rounded-[1.25rem] bg-pink-light px-3.5 py-2.5 text-sm font-semibold text-ink' : ''}
    >
      {text && (
        <>
          <CircleAlert size={18} strokeWidth={2.4} className="mt-0.5 shrink-0 text-danger" aria-hidden />
          <span className="min-w-0">{text}</span>
        </>
      )}
    </p>
  )
}

/** Three little mochi friends hopping in turn: "working on it". Decorative; pair it with words in a status region. */
export function LoadingDots() {
  return (
    <span className="flex items-end justify-center gap-3" aria-hidden>
      {(['peach', 'butter', 'mint'] as const).map((c, i) => (
        <span key={c} className="animate-bounce" style={{ animationDelay: `${i * 0.18}s` }}>
          <Avatar color={c} size={30} face={i === 1 ? 'happy' : 'smile'} />
        </span>
      ))}
    </span>
  )
}
