import { motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowRight, MessageCircleHeart } from 'lucide-react'
import { useRef, type MouseEvent } from 'react'
import { Link } from 'react-router'
import { MochiCrowd, View3D } from '@/components/three'
import { useStage } from '@/components/three/stage'
import { Avatar, ButtonLink, type MochiFace } from '@/components/ui'
import { useIsDesktop } from '@/lib/hooks'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { isLive } from '@/lib/supabase'
import type { MochiColor } from '@/lib/types'
import { LegalLinks } from '@/pages/legal/LegalLinks'
import { Magnetic } from './fx'
import { KineticTitle } from './kinetic'
import { SECTIONS } from './LandingNav'
import { toneVars, useTryCta } from './shared'
import { scrollToSection } from './smoothScroll'

const PEEKERS: { color: MochiColor; face: MochiFace; x: string; size: number }[] = [
  { color: 'pink', face: 'happy', x: '8%', size: 64 },
  { color: 'mint', face: 'smile', x: '24%', size: 52 },
  { color: 'butter', face: 'wink', x: '62%', size: 58 },
  { color: 'lavender', face: 'happy', x: '78%', size: 70 },
  { color: 'sky', face: 'smile', x: '90%', size: 48 },
]
const CROWD_WIDE: MochiColor[] = ['pink', 'mint', 'peach', 'lavender', 'butter']
const CROWD_PHONE: MochiColor[] = ['pink', 'peach', 'lavender']
const WORDMARK = 'moshimoshi'.split('')

/** Mochi peeking over the top edge of the footer card: 3D when we can, 2D stickers otherwise. */
function Peekers() {
  const reduce = useReducedMotion()
  const desktop = useIsDesktop()
  const failed = useStage((s) => s.failed)
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { margin: '60% 0px 60% 0px', once: true })
  if (failed) {
    return (
      <div className="pointer-events-none absolute inset-x-0 top-0 h-0" aria-hidden>
        {PEEKERS.map((p, i) => (
          <motion.span
            key={p.color}
            className="absolute bottom-0 -translate-x-1/2"
            style={{ left: p.x }}
            initial={reduce ? false : { y: p.size * 0.9 }}
            whileInView={{ y: p.size * 0.38 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ ...spring.bouncy, delay: 0.1 + i * 0.09 }}
          >
            <Avatar color={p.color} size={p.size} face={p.face} />
          </motion.span>
        ))}
      </div>
    )
  }
  // the opaque card covers the lower part of this box, so the mochi seem to peek over its edge
  return (
    <div ref={ref} className="absolute inset-x-[6%] -top-36 h-44 sm:-top-44 sm:h-52 lg:inset-x-[14%]">
      {near && (
        <View3D className="size-full" label={t('เพื่อนโมชิโผล่หน้ามาทักทาย', 'Mochi friends peeking over to say hi')}>
          <MochiCrowd colors={desktop ? CROWD_WIDE : CROWD_PHONE} />
        </View3D>
      )}
    </div>
  )
}

/** Giant wordmark: letters rise in on view and jiggle like jelly under the pointer. */
function Wordmark() {
  const reduce = useReducedMotion()
  return (
    // sized to the card's inner width on phones, so the last letter is never cut off
    <p aria-hidden className="pointer-events-auto mt-8 flex justify-center font-display text-[13.5vw] leading-[0.9] font-bold tracking-tighter text-peach-light select-none sm:mt-10 sm:text-[14vw] lg:text-[11.5rem]">
      {WORDMARK.map((ch, i) => (
        <motion.span
          tabIndex={-1}
          key={i}
          className="inline-block origin-bottom"
          initial={reduce ? false : { y: '60%', opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ ...spring.bouncy, delay: i * 0.04 }}
          whileHover={reduce ? undefined : { scaleY: 1.18, scaleX: 0.9, y: -10, color: 'var(--color-peach)' }}
          whileTap={reduce ? undefined : { scaleY: 1.18, scaleX: 0.9, y: -8, color: 'var(--color-peach)' }}
        >
          {ch}
        </motion.span>
      ))}
    </p>
  )
}

// every footer link is a full-width 44px row with a soft press
const link =
  'flex min-h-11 items-center rounded-[0.875rem] px-1 font-semibold text-ink transition-[scale,background-color] duration-150 ease-squish hover:bg-white active:scale-[0.97]'

export function Footer({ onInstall }: { onInstall: () => void }) {
  const reduce = useReducedMotion()
  const tryCta = useTryCta()
  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToSection(id, reduce)
  }
  return (
    <footer className="relative px-4 pt-28 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-40">
      <div className="relative mx-auto max-w-6xl">
        <Peekers />

        {/* a light clay card (peach glow, like a zone) closes the page softly instead of a dark slab */}
        <div className="zone relative overflow-hidden rounded-[2rem] px-5 pt-8 pb-4 max-[359px]:px-4 sm:rounded-[2.5rem] sm:px-10 sm:pt-12 sm:pb-6 lg:px-14 lg:pt-16" style={toneVars('peach')}>
          <span aria-hidden className="absolute -bottom-40 -left-20 size-96 rounded-full bg-lavender-light blur-3xl" />

          <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
            <div className="max-lg:text-center">
              <p className="tile inline-flex h-10 items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 font-display text-sm font-semibold text-ink">
                <span className="zone-icon size-7 rounded-full" aria-hidden>
                  <MessageCircleHeart size={15} className={reduce ? '' : 'animate-wiggle'} />
                </span>
                {t('โมชิโมชิ~ ได้ยินไหม?', 'Moshi moshi~ can you hear me?')}
              </p>
              <KineticTitle
                text={t('มีเพื่อนรอคุยอยู่นะ', 'Friends are waiting to\u00A0chat')}
                className="mt-3 text-[1.875rem] leading-[1.35] font-bold tracking-tight text-ink min-[400px]:text-[2.125rem] sm:mt-4 sm:text-5xl lg:text-6xl lg:leading-[1.25]"
              />
              <p className="mt-2 max-w-md text-pretty text-ink-soft max-lg:mx-auto sm:mt-3">
                {t('เริ่มจากเรื่องที่ชอบสักเรื่อง ที่เหลือค่อยๆ เป็นไปเอง ไม่ต้องรีบเลย', 'Start with one thing you love. The rest happens on its own, no rush at all.')}
              </p>
              {/* phones: two equal buttons on one row, like the hero */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:flex sm:flex-wrap sm:justify-center lg:justify-start">
                <Magnetic className="min-w-0">
                  <ButtonLink to="/onboarding" size="lg" className="max-sm:w-full max-sm:px-3" iconRight={<ArrowRight size={20} strokeWidth={2.6} />}>
                    {t('เริ่มเลย', 'Jump in')}
                  </ButtonLink>
                </Magnetic>
                <Magnetic className="min-w-0">
                  <ButtonLink to={tryCta.to} size="lg" variant="secondary" className="max-sm:w-full max-sm:px-3">
                    {tryCta.label}
                  </ButtonLink>
                </Magnetic>
              </div>
            </div>

            {/* under 360px: a little less padding and 14px, so every link ("สัญญาณถูกคอ") keeps to one line */}
            <nav aria-label={t('ลิงก์ท้ายหน้า', 'Footer links')} className="grid grid-cols-2 gap-3 text-[15px] max-[359px]:text-sm sm:gap-6">
              <div className="tile p-3 max-[359px]:px-2 sm:p-4">
                <h3 className="px-1 font-display text-sm font-semibold text-ink-soft">{t('รู้จักโมชิ', 'Get to know us')}</h3>
                <ul className="mt-1">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} onClick={go(s.id)} className={link}>
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="tile p-3 max-[359px]:px-2 sm:p-4">
                <h3 className="px-1 font-display text-sm font-semibold text-ink-soft">{t('เริ่มต้น', 'Get started')}</h3>
                <ul className="mt-1">
                  <li>
                    <Link to="/onboarding" className={link}>
                      {t('สร้างโปรไฟล์', 'Create a profile')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/app" className={link}>
                      {t('เข้าแอป', 'Open app')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/app/rooms" className={link}>
                      {t('ดูห้องทั้งหมด', 'Browse all rooms')}
                    </Link>
                  </li>
                  <li>
                    <button type="button" onClick={onInstall} className={`${link} w-full text-left`}>
                      {t('ติดตั้งแอป', 'Install app')}
                    </button>
                  </li>
                </ul>
              </div>
            </nav>
          </div>

          <Wordmark />

          <div className="relative mt-3 flex flex-col items-center gap-1 border-t border-line/70 pt-4 text-center text-sm text-ink-soft sm:mt-4 sm:pt-6 lg:flex-row lg:items-center lg:justify-between lg:text-left">
            <span className="flex items-center gap-2.5">
              <img src="/logo.svg" alt="" width={32} height={32} className="size-8 rounded-[0.7rem] shadow-[var(--shadow-clay)]" />
              <span className="font-display text-lg font-bold text-ink">moshimoshi</span>
            </span>
            <div className="flex flex-col items-center sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-5 lg:justify-end">
              <LegalLinks className="justify-center" />
              <span className="text-xs text-pretty sm:text-sm">{isLive ? '© 2026 moshimoshi' : t('ต้นแบบเพื่อการสาธิต ข้อมูลในแอปเป็นตัวอย่างทั้งหมด · © 2026', 'A demo prototype: everything in the app is sample data · © 2026')}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
