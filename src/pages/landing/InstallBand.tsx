import { motion, useReducedMotion, type MotionStyle } from 'motion/react'
import type { CSSProperties } from 'react'
import {
  ArrowRight,
  BatteryFull,
  BellRing,
  DoorOpen,
  Download,
  Feather,
  MessageCircle,
  MoonStar,
  Plus,
  SignalHigh,
  Smartphone,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Avatar, Button, ButtonLink, RoomIcon, SignalMeter } from '@/components/ui'
import { ROOM_BY_ID } from '@/data/mock'
import { L, t, tx, type Txt } from '@/lib/i18n'
import { roomInLang } from '@/lib/i18n/catalog'
import { MOCHI } from '@/lib/colors'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { Magnetic, useTilt } from './fx'
import { KineticTitle } from './kinetic'
import { Eyebrow, Squiggle, Twinkle, toneVars } from './shared'

const BENEFITS: [LucideIcon, MochiColor, Txt, Txt][] = [
  [Zap, 'butter', L('เปิดไว เต็มจอ', 'Quick & full screen'), L('เหมือนแอปทั่วไป ไม่มีแถบเบราว์เซอร์', 'Just like any app, no browser bar')],
  [BellRing, 'mint', L('ไม่พลาดรอบคุย', 'Never miss a session'), L('แจ้งเตือนเมื่อมีคนตอบหรือรอบคุยเริ่ม', 'A ping when someone replies or a session starts')],
  [Feather, 'sky', L('เบาเครื่อง', 'Featherlight'), L('ไม่ต้องโหลดจากสโตร์ ไม่กินพื้นที่', 'No app store, barely takes up space')],
]

export function InstallBand({ onInstall }: { onInstall: () => void }) {
  const tilt = useTilt(6)
  return (
    <section id="install" aria-labelledby="install-title" className="relative scroll-mt-24 px-4 py-8 outline-none sm:px-6 sm:py-16 lg:py-24">
      <div
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        className="grain relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] shadow-[var(--shadow-lift)] sm:rounded-[2.5rem]"
        style={{ backgroundImage: `linear-gradient(135deg, ${MOCHI.peach.light} 0%, ${MOCHI.butter.light} 52%, ${MOCHI.pink.light} 100%)` }}
      >
        {/* soft shapes for depth */}
        <span aria-hidden className="absolute -top-24 -right-16 size-80 rounded-full bg-white/50 blur-2xl" />
        <span aria-hidden className="absolute -bottom-28 left-1/3 size-72 rounded-full bg-peach/30 blur-3xl" />
        <Squiggle className="absolute top-8 right-[42%] hidden w-28 rotate-6 opacity-70 lg:block" />
        <Twinkle className="absolute top-12 left-[46%] hidden size-6 animate-float lg:block" />

        {/* phones: intro, then the phone picture, then the perks and the buttons; desktop: words left, phone right */}
        <div className="relative grid items-center gap-6 p-5 sm:gap-8 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-x-10 lg:gap-y-0 lg:p-14">
          <div className="max-lg:text-center lg:self-end">
            <Eyebrow icon={<Smartphone size={15} />} tone="peach">
              {t('แอปบนมือถือ', 'On your phone')}
            </Eyebrow>
            <KineticTitle
              id="install-title"
              text={t('เก็บโมชิไว้ บนหน้าจอโฮม', 'Keep Mochi on your home\u00A0screen')}
              className="mt-3 text-[1.875rem] leading-[1.35] font-bold tracking-tight min-[400px]:text-[2.125rem] sm:mt-4 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.25]"
            />
            <p className="mt-2 text-base text-pretty text-ink-soft max-lg:mx-auto max-lg:max-w-md sm:mt-3 sm:text-lg">
              {t(
                'ติดตั้งได้ในไม่กี่วินาที เปิดปุ๊บก็เจอเพื่อนๆ ทันที เหมือนมีเพื่อนอยู่ในกระเป๋า',
                'Installs in seconds. Tap it open and your friends are right there, like carrying them in your pocket.',
              )}
            </p>
          </div>

          <div className="relative flex justify-center py-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:py-6">
            <PhoneMockup style={tilt.style} />
            <AppIconSticker />
          </div>

          <div className="lg:self-start">
            {/* perks are white wells pressed into the band (one surface level, no card on a card) */}
            <ul className="grid gap-2.5 sm:grid-cols-3 sm:gap-3 lg:mt-6 lg:grid-cols-1" style={{ '--zone-light': 'var(--color-card)' } as CSSProperties}>
              {BENEFITS.map(([Icon, tone, title, body], i) => (
                <motion.li
                  key={title.th}
                  initial={{ opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ ...spring.soft, delay: i * 0.08 }}
                  className="tile flex items-center gap-3 p-3 sm:items-start"
                >
                  <span className="zone-icon" style={toneVars(tone)} aria-hidden>
                    <Icon size={19} strokeWidth={2.4} />
                  </span>
                  <span className="min-w-0 leading-snug">
                    <span className="block font-display font-semibold">{tx(title)}</span>
                    <span className="text-sm text-ink-soft">{tx(body)}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
            {/* phones: two full-width buttons, install first; wider: side by side */}
            <div className="mt-5 grid gap-3 sm:mt-8 sm:flex sm:flex-wrap">
              <Magnetic className="min-w-0">
                <Button size="lg" icon={<Download size={20} />} onClick={onInstall} className="max-sm:w-full">
                  {t('ติดตั้งแอป', 'Install app')}
                </Button>
              </Magnetic>
              <Magnetic className="min-w-0">
                <ButtonLink to="/app" size="lg" variant="secondary" iconRight={<ArrowRight size={18} strokeWidth={2.4} />} className="max-sm:w-full">
                  {t('เปิดในเบราว์เซอร์', 'Open in browser')}
                </ButtonLink>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AppIconSticker() {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: -30 }}
      whileInView={{ opacity: 1, scale: 1, rotate: -8 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ ...spring.bouncy, delay: 0.4 }}
      className="absolute bottom-6 left-0 z-10 sm:left-[8%] lg:-left-2"
      aria-hidden
    >
      <div className={`flex flex-col items-center gap-1 rounded-[1.4rem] bg-white p-2.5 shadow-[var(--shadow-lift)] ring-1 ring-line/70 ${reduce ? '' : 'animate-float'}`}>
        <img src="/logo.svg" alt="" width={56} height={56} className="size-14 rounded-[1.1rem]" />
        <span className="font-display text-xs font-semibold">moshimoshi</span>
      </div>
    </motion.div>
  )
}

/** A little picture of the app on a phone. Every word in it is still 13px or more, so it stays readable on a phone. */
function PhoneMockup({ style }: { style: MotionStyle }) {
  const reduce = useReducedMotion()
  const game = ROOM_BY_ID['game-night'] && roomInLang(ROOM_BY_ID['game-night'])
  const anime = ROOM_BY_ID['anime'] && roomInLang(ROOM_BY_ID['anime'])
  return (
    <motion.div
      style={style}
      // phones and tablets: only the top of the phone shows, fading out, so the band stays short
      className="relative w-[264px] max-lg:h-[23rem] max-lg:[mask-image:linear-gradient(to_bottom,#000_72%,transparent)] sm:w-[280px]"
      role="img"
      aria-label={t(
        'ตัวอย่างหน้าแอป moshimoshi บนมือถือ มีคนคลื่นเดียวกันและห้องที่คุยกันอยู่',
        'A preview of the moshimoshi app on a phone, with people on your wavelength and rooms chatting now',
      )}
    >
      <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        <div className="relative rounded-[2.6rem] bg-ink p-[9px] shadow-[0_40px_70px_-28px_rgb(59_38_34/0.55)]">
          <span className="absolute top-24 -left-[3px] h-10 w-[3px] rounded-l bg-ink" aria-hidden />
          <span className="absolute top-36 -left-[3px] h-14 w-[3px] rounded-l bg-ink" aria-hidden />
          <span className="absolute top-28 -right-[3px] h-16 w-[3px] rounded-r bg-ink" aria-hidden />
          <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2.1rem] bg-cream text-ink" aria-hidden>
            <span className="absolute top-2 left-1/2 z-20 h-[22px] w-[82px] -translate-x-1/2 rounded-full bg-ink" />
            {/* slide-in notification */}
            <motion.div
              className="absolute inset-x-2.5 top-10 z-20 flex items-center gap-2 rounded-[1.1rem] bg-white p-2 shadow-[var(--shadow-lift)] ring-1 ring-line/70"
              initial={reduce ? false : { y: -80, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ ...spring.bouncy, delay: 1 }}
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[0.75rem] bg-mint shadow-[inset_0_-2px_0_var(--color-mint-shade)]">
                <BellRing size={15} className={reduce ? '' : 'animate-wiggle'} />
              </span>
              <span className="min-w-0 leading-snug">
                <span className="block truncate text-xs font-semibold">{t('ห้องเกมดึกเริ่มคุยแล้ว~', 'Game night starts now~')}</span>
                <span className="block truncate text-xs text-ink-soft">{t('พี่บอสรออยู่ แวะมาเลย', 'Your host is waiting~')}</span>
              </span>
            </motion.div>

            <div className="flex h-full flex-col px-3 pt-2.5">
              <div className="flex items-center justify-between px-2 text-xs font-semibold">
                <span>21:04</span>
                <span className="flex items-center gap-1">
                  <SignalHigh size={12} />
                  <Wifi size={12} />
                  <BatteryFull size={14} />
                </span>
              </div>

              <div className="mt-[4.75rem] flex items-center gap-2">
                <Avatar color="peach" size={36} face="happy" />
                <span className="min-w-0 leading-snug">
                  <span className="block text-xs text-ink-soft">{t('โมชิโมชิ~', 'Moshi moshi~')}</span>
                  <span className="block truncate font-display text-[15px] font-semibold">{t('คืนนี้เป็นไงบ้าง?', "How's tonight going?")}</span>
                </span>
              </div>
              <div className="mt-2 flex gap-1">
                {[t('สดใส', 'Sunny'), t('ชิลๆ', 'Chill'), t('เหนื่อยหน่อย', 'Bit tired')].map((m, i) => (
                  <span key={m} className={`inline-flex h-6 items-center rounded-full px-2 text-xs font-semibold ${i === 0 ? 'bg-butter' : 'bg-white'}`}>
                    {m}
                  </span>
                ))}
              </div>

              <p className="mt-3 text-xs font-semibold text-ink-soft">{t('คนคลื่นเดียวกัน', 'On your wavelength')}</p>
              <div className="mt-1 rounded-[1rem] bg-white p-2 shadow-[var(--shadow-clay)]">
                <div className="flex items-center gap-2">
                  <Avatar color="lavender" size={30} online />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="block font-display text-sm font-semibold">เจได</span>
                    <SignalMeter level={4} size="xs" short />
                  </span>
                </div>
                <div className="mt-1.5 flex gap-1">
                  <span className="inline-flex h-6 items-center rounded-full bg-lavender-light px-2 text-xs font-semibold">Hollow Knight</span>
                  <span className="inline-flex h-6 items-center rounded-full bg-pink-light px-2 text-xs font-semibold">Frieren</span>
                </div>
              </div>

              <p className="mt-3 text-xs font-semibold text-ink-soft">{t('ห้องที่คุยกันอยู่', 'Rooms chatting now')}</p>
              <div className="mt-1 space-y-1.5">
                {[game, anime].filter(Boolean).map((r) => (
                  <div key={r.id} className="flex items-center gap-2 rounded-[0.9rem] bg-white p-1.5 pr-2">
                    <RoomIcon room={r} size={28} />
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block truncate text-xs font-semibold">{r.name}</span>
                      <span className="flex items-center gap-1 text-xs text-ink-soft">
                        <span className="size-1.5 shrink-0 rounded-full bg-success" />
                        <span className="truncate">{t(`${r.onlineCount} คนกำลังคุย`, `${r.onlineCount} chatting`)}</span>
                      </span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-auto mb-3 flex h-11 items-center justify-around rounded-2xl bg-white shadow-[var(--shadow-clay)]">
                <MoonStar size={16} />
                <DoorOpen size={16} />
                <span className="-mt-5 inline-flex size-9 items-center justify-center rounded-full bg-coral shadow-[var(--shadow-puffy)] ring-2 ring-cream">
                  <Plus size={18} strokeWidth={2.8} />
                </span>
                <MessageCircle size={16} />
                <Avatar color="peach" size={18} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
