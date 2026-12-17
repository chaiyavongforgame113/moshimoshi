import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  Ban,
  BatteryLow,
  CameraOff,
  Check,
  CloudDrizzle,
  Coffee,
  EyeOff,
  Flag,
  Hand,
  MessagesSquare,
  PartyPopper,
  Send,
  ShieldCheck,
  Smile,
  UserRoundPlus,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState, type ComponentType } from 'react'
import { Avatar, RoomIcon, type MochiFace } from '@/components/ui'
import { ROOM_BY_ID, USER_BY_ID } from '@/data/mock'
import { L, loc, t } from '@/lib/i18n'
import { roomInLang } from '@/lib/i18n/catalog'
import { MOCHI } from '@/lib/colors'
import { fadeUp, pop, spring, stagger } from '@/lib/motion'
import type { MochiColor, Mood } from '@/lib/types'
import { Drifter, TiltCard } from './fx'
import { KineticTitle } from './kinetic'
import { SectionIntro, Squiggle, Tape, Twinkle, toneVars } from './shared'

export function ListenSection() {
  return (
    <section id="safe" aria-labelledby="safe-title" className="relative scroll-mt-24 px-4 py-8 outline-none sm:px-6 sm:py-16 lg:py-32">
      <div className="relative mx-auto max-w-6xl">
        <Drifter distance={90} rotate={-16} className="absolute -top-2 right-[4%] hidden md:block">
          <Twinkle className="size-12" color="var(--color-pink)" />
        </Drifter>
        <Drifter distance={60} rotate={10} className="absolute top-28 right-[18%] hidden lg:block">
          <Squiggle className="w-20" color="var(--color-mint)" />
        </Drifter>
        <SectionIntro
          id="safe-title"
          eyebrow={t('อุ่นใจ', 'Safe space')}
          icon={<MessagesSquare size={15} />}
          tone="pink"
          // its own line: the story's listen chapter is already "มีคนรับฟังเสมอ"
          title={t('เล่าได้ ไม่มีใครตัดสิน', 'Share freely, no\u00A0judgment')}
        >
          {t(
            'บางวันก็แค่อยากเล่าให้ใครสักคนฟัง ที่นี่มีมุมให้เล่า มีเพื่อนที่พร้อมฟัง และมีพี่โมชิคอยดูแลให้ทุกคนรู้สึกปลอดภัย',
            "Some days you just need someone to hear you out. There's a cozy corner to share, friends ready to listen, and Mochi hosts keeping everyone safe.",
          )}
        </SectionIntro>

        <div className="mt-6 grid gap-4 sm:mt-10 sm:gap-6 lg:mt-12 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
          <ListenCorner />
          <div className="grid gap-4 sm:gap-6 lg:gap-8">
            <MoodCheckIn />
            <HostCard />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center text-center sm:mt-16 lg:mt-20">
          <span className="zone-icon size-12 rounded-[1.125rem]" style={toneVars('mint')} aria-hidden>
            <ShieldCheck size={24} strokeWidth={2.4} />
          </span>
          <KineticTitle as="h3" text={t('สัญญาเล็กๆ เพื่อความอุ่นใจ', 'Little promises, big peace\u00A0of\u00A0mind')} className="mt-3 text-[1.625rem] leading-[1.35] font-bold sm:text-4xl" />
          <p className="mt-1.5 max-w-md text-pretty text-ink-soft">{t('ปลอดภัยตั้งแต่วิธีเจอกัน ไม่ต้องรอให้มีเรื่องก่อน', "Safety starts with how you meet, not after something's gone wrong.")}</p>
        </div>
        <motion.ul
          variants={stagger(0.12)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-6 grid gap-4 sm:mt-10 md:grid-cols-3 md:gap-6"
        >
          {PROMISES.map((p) => (
            <motion.li key={p.title} variants={fadeUp}>
              <PromiseCard promise={p} />
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- listening corner
function ChatLine({ color, name, text, host, face = 'smile' }: { color: MochiColor; name: string; text: string; host?: boolean; face?: MochiFace }) {
  return (
    <motion.li variants={fadeUp} className="flex items-end gap-2.5">
      <Avatar color={color} size={36} face={face} ring={host} />
      <span className={`max-w-[82%] rounded-[1.25rem] rounded-bl-md px-3.5 py-2.5 text-sm ${host ? 'bg-pink-light' : 'tile'}`}>
        <span className="mb-0.5 block text-xs font-semibold text-ink-soft">{name}</span>
        {text}
      </span>
    </motion.li>
  )
}

function ListenCorner() {
  const room = ROOM_BY_ID['listen'] && roomInLang(ROOM_BY_ID['listen'])
  const host = USER_BY_ID[room?.hostIds[0] ?? '']
  if (!room) return null
  return (
    <TiltCard rotate={-0.8} className="h-full" radius="rounded-[1.75rem]">
      <Tape color="pink" className="-top-3 left-12 -rotate-6" />
      <article className="zone h-full p-5 sm:p-8" style={toneVars('pink')}>
        <div className="flex items-center gap-3">
          <RoomIcon room={room} size={56} />
          <div className="min-w-0">
            <h3 className="font-display text-[1.375rem] leading-snug font-semibold sm:text-2xl">{room.name}</h3>
            <p className="flex items-center gap-1.5 text-sm text-ink-soft">
              <span className="size-2 rounded-full bg-success" aria-hidden />
              {t(`${room.onlineCount} คนนั่งฟังกันอยู่`, `${room.onlineCount} people listening in`)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[15px] text-ink-soft sm:text-base">{room.vibe}</p>

        <motion.ul
          variants={stagger(0.45, 0.2)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="mt-5 space-y-3 sm:mt-6"
          aria-label={t('ตัวอย่างบทสนทนาในมุมเล่าให้ฟัง', 'A sample chat in the Listening Corner')}
        >
          <ChatLine color="sky" name="ไอซ์" face="sleepy" text={t('วันนี้งานหนักมาก แต่ไม่รู้จะเล่าให้ใครฟังดี', "Work was brutal today, and I don't know who to tell")} />
          <ChatLine
            color={host?.color ?? 'peach'}
            host
            name={t(`พี่${host?.name ?? 'โมชิ'} · พี่โมชิ`, `${host?.name ?? 'Mochi'} · Mochi host`)}
            text={t('เล่าให้ฟังได้เลยนะ ไม่ต้องรีบ เราอยู่ตรงนี้', "Tell us all about it, no rush. We're right here")}
          />
          <ChatLine color="mint" name="แพรวา" face="happy" text={t('เหมือนกันเลย วันนี้เราก็เหนื่อย มานั่งพักด้วยกันนะ', "Same here, I'm wiped too. Come rest with us")} />
          <motion.li variants={pop} className="flex pl-12">
            <span className="tile inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold">
              {t('เหมือนกัน!', 'Same!')}
              <span className="flex -space-x-1.5" aria-hidden>
                <Avatar color="pink" size={18} />
                <Avatar color="butter" size={18} />
                <Avatar color="lavender" size={18} />
              </span>
              <span className="text-ink-soft">{t('5 คน', '5 people')}</span>
            </span>
          </motion.li>
        </motion.ul>
      </article>
    </TiltCard>
  )
}

// ---------------------------------------------------------------- "how was your day?"
interface MoodOption {
  key: Mood
  label: string
  color: MochiColor
  reply: string
  face: MochiFace
  Icon: LucideIcon
}

const MOODS: MoodOption[] = [
  loc<MoodOption>({
    key: 'happy',
    Icon: Smile,
    label: L('สดใส', 'Sunny'),
    color: 'butter',
    face: 'happy',
    reply: L('ดีใจด้วยน้า~ วันนี้มีเรื่องอะไรดีๆ เล่าให้ฟังหน่อยสิ', 'Yay, love that~ What good stuff happened today? Tell me!'),
  }),
  loc<MoodOption>({
    key: 'chill',
    Icon: Coffee,
    label: L('ชิลๆ', 'Chill'),
    color: 'mint',
    face: 'smile',
    reply: L('ชิลแบบนี้แหละดีที่สุด แวะไปนั่งเล่นในห้องนั่งเล่นกันไหม', 'Chill is the best. Wanna come hang out in The Lounge?'),
  }),
  loc<MoodOption>({
    key: 'tired',
    Icon: BatteryLow,
    label: L('เหนื่อย', 'Tired'),
    color: 'sky',
    face: 'smile',
    reply: L('เหนื่อยมาทั้งวันเลยเนอะ พักก่อนนะ มุมเล่าให้ฟังเปิดรออยู่เสมอ', 'Long day, huh? Take a breather. The Listening Corner is always open.'),
  }),
  loc<MoodOption>({
    key: 'lonely',
    Icon: CloudDrizzle,
    label: L('เหงาๆ', 'Lonely'),
    color: 'lavender',
    face: 'happy',
    reply: L('ไม่เป็นไรเลยนะ คืนนี้มีเพื่อนออนไลน์อยู่หลายคน ไปทักกันไหม', "That's okay. Lots of friends are online tonight. Shall we go say hi?"),
  }),
  loc<MoodOption>({
    key: 'excited',
    Icon: PartyPopper,
    label: L('ตื่นเต้น', 'Excited'),
    color: 'pink',
    face: 'wow',
    reply: L('อะไรน้า~ อยากรู้ด้วย! เล่าให้ฟังทีสิ', 'Ooh, what is it~ I wanna know! Spill!'),
  }),
]

function TypingDots() {
  const reduce = useReducedMotion()
  return (
    <span className="tile inline-flex items-center gap-1 rounded-[1.25rem] rounded-tl-md px-3.5 py-3" aria-label={t('น้องโมชิกำลังพิมพ์', 'Little Mochi is typing')}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-ink-soft"
          animate={reduce ? undefined : { y: [0, -3, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  )
}

function MoodButton({ mood, on, onPick, reduce }: { mood: MoodOption; on: boolean; onPick: () => void; reduce: boolean }) {
  const p = MOCHI[mood.color]
  return (
    <motion.button
      type="button"
      aria-pressed={on}
      onClick={onPick}
      whileHover={reduce ? undefined : { y: -3 }}
      whileTap={{ scale: 0.9 }}
      transition={spring.bouncy}
      className="flex min-h-11 min-w-0 flex-col items-center gap-1.5 rounded-[1.25rem] pt-1 pb-0.5"
    >
      <motion.span
        animate={reduce ? undefined : on ? { rotate: [0, -10, 10, 0], scale: [1, 1.12, 1] } : { rotate: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative inline-flex aspect-square w-full max-w-[3.25rem] items-center justify-center rounded-[1.125rem] text-ink sm:max-w-14"
        style={{
          background: `radial-gradient(circle at 32% 24%, rgb(255 255 255 / 0.6), transparent 50%), ${on ? p.base : p.light}`,
          boxShadow: on
            ? `inset 0 -4px 0 ${p.shade}, inset 0 2px 0 rgb(255 255 255 / 0.7), 0 10px 18px -10px ${p.shade}`
            : `inset 0 -3px 0 ${p.base}, inset 0 2px 0 rgb(255 255 255 / 0.8)`,
        }}
      >
        <mood.Icon size={24} strokeWidth={on ? 2.6 : 2.3} aria-hidden />
        {on && (
          <motion.span
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={spring.bouncy}
            aria-hidden
            className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-white text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70"
          >
            <Check size={12} strokeWidth={3.4} />
          </motion.span>
        )}
      </motion.span>
      <span className={`max-w-full text-center font-display text-xs leading-tight text-balance ${on ? 'font-bold text-ink' : 'font-semibold text-ink-soft'}`}>{mood.label}</span>
    </motion.button>
  )
}

function MoodCheckIn() {
  const reduce = useReducedMotion()
  const [mood, setMood] = useState<Mood | null>(null)
  const [typing, setTyping] = useState(false)
  const m = MOODS.find((x) => x.key === mood)

  // a short "typing…" pause so the reply feels like someone answering
  useEffect(() => {
    if (!mood) return
    setTyping(true)
    const timer = setTimeout(() => setTyping(false), reduce ? 0 : 850)
    return () => clearTimeout(timer)
  }, [mood, reduce])

  return (
    <article className="zone relative p-4 sm:p-6" style={toneVars('butter')}>
      <div className="flex items-center gap-3">
        <motion.span key={typing ? 'talk' : (m?.face ?? 'smile')} initial={{ scale: 0.85 }} animate={{ scale: 1 }} transition={spring.bouncy} className="shrink-0">
          <Avatar color="peach" size={52} face={typing ? 'talk' : (m?.face ?? 'smile')} ring label={t('น้องโมชิ', 'Little Mochi')} />
        </motion.span>
        {/* the question as an incoming chat bubble, its tail pointing at Mochi */}
        {/* a well in the zone like the other bubbles here (a shadowed white card in a zone is a third level) */}
        <div className="tile relative min-w-0 px-4 py-2.5">
          <span aria-hidden className="absolute top-1/2 -left-1.5 size-3.5 -translate-y-1/2 rotate-45 rounded-[3px] bg-[color-mix(in_srgb,var(--zone-light)_60%,white)]" />
          <p className="relative text-xs font-semibold text-ink-soft">{t('น้องโมชิ', 'Little Mochi')}</p>
          <h3 className="relative font-display text-[1.0625rem] leading-snug font-semibold sm:text-lg">
            <span className="whitespace-nowrap">{t('โมชิโมชิ~', 'Moshi moshi~')}</span>{' '}
            <span className="whitespace-nowrap">{t('วันนี้เป็นไงบ้าง?', 'how was your day?')}</span>
          </h3>
        </div>
      </div>
      {/* five equal mood buttons in one row: an icon bubble over its label (the home page's mood grid) */}
      <div role="group" aria-label={t('เลือกความรู้สึกวันนี้', 'Pick how you feel today')} className="mt-4 grid grid-cols-5 items-start gap-1 sm:gap-2">
        {MOODS.map((x) => (
          <MoodButton key={x.key} mood={x} on={mood === x.key} onPick={() => setMood(x.key)} reduce={!!reduce} />
        ))}
      </div>
      <div className="mt-4 min-h-[4.75rem]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {!m ? (
            <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="tile flex min-h-[4.75rem] items-center justify-center gap-2 px-4 text-center text-sm text-ink-soft">
              <Hand size={18} className={reduce ? '' : 'animate-wiggle'} aria-hidden />
              {t('แตะเลือกได้เลย ไม่มีคำตอบไหนผิด', 'Tap one, there are no wrong answers')}
            </motion.p>
          ) : typing ? (
            <motion.div key="typing" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pl-1">
              <TypingDots />
            </motion.div>
          ) : (
            <motion.p
              key={m.key}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={spring.bouncy}
              className="tile inline-block rounded-[1.25rem] rounded-tl-md px-4 py-3 text-[15px] text-ink"
            >
              {m.reply}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </article>
  )
}

// ---------------------------------------------------------------- hosts
function HostCard() {
  const hosts = ['u-plaifon', 'u-tonkhao', 'u-boss', 'u-mint'].map((id) => USER_BY_ID[id]).filter(Boolean)
  const points: [LucideIcon, MochiColor, string][] = [
    [UserRoundPlus, 'mint', t('ทักคนมาใหม่ ไม่ปล่อยให้ใครเคว้ง', 'Greet newcomers so no one feels lost')],
    [MessagesSquare, 'sky', t('จัดรอบคุยประจำทุกสัปดาห์', 'Run regular sessions every week')],
    [EyeOff, 'lavender', t('ไม่เห็นแชทส่วนตัวของใคร', "Never see anyone's private chats")],
  ]
  return (
    <article className="zone relative p-4 sm:p-6" style={toneVars('peach')}>
      {/* phones: the hosts' faces over a centred title; wider: faces beside it */}
      <div className="flex flex-col items-center gap-2.5 text-center sm:flex-row sm:gap-4 sm:text-left">
        <span className="flex shrink-0 -space-x-3.5">
          {hosts.map((h, i) => (
            <motion.span
              key={h.id}
              className="rounded-full bg-white ring-2 ring-white"
              initial={{ y: 12, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ ...spring.bouncy, delay: i * 0.08 }}
            >
              <Avatar color={h.color} size={44} ring face={i % 2 ? 'happy' : 'smile'} />
            </motion.span>
          ))}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-[1.1875rem] leading-snug font-semibold sm:text-xl">{t('พี่โมชิ คอยดูแลทุกห้อง', 'Mochi hosts look after every room')}</h3>
          <p className="text-sm leading-snug text-ink-soft">{t('อาสาที่ทีมเลือกมา ใจดีและพร้อมช่วย', 'Hand-picked volunteers, kind and ready to help')}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {points.map(([Icon, tone, text]) => (
          <li key={text} className="tile flex min-h-14 items-center gap-3 px-3 py-2 text-[15px] leading-snug">
            <span className="zone-icon" style={toneVars(tone)} aria-hidden>
              <Icon size={19} strokeWidth={2.4} />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </article>
  )
}

// ---------------------------------------------------------------- safety promises
function AvatarIllo() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <span className="absolute top-1/2 left-1/2 flex h-16 w-14 translate-x-1 -translate-y-[60%] rotate-12 items-center justify-center rounded-[1rem] bg-white shadow-[var(--shadow-clay)] ring-1 ring-line/70">
        <CameraOff size={22} className="text-ink-soft" aria-hidden />
      </span>
      <span className="relative -translate-x-6">
        <Avatar color="pink" size={70} face="wink" />
      </span>
    </div>
  )
}

function ConsentIllo() {
  return (
    <div className="flex h-full items-center justify-center gap-2">
      <Avatar color="peach" size={44} face="happy" />
      <span className="flex flex-col items-center gap-1.5">
        <span className="inline-flex h-7 items-center gap-1 rounded-full bg-white px-2.5 text-xs font-semibold shadow-[var(--shadow-clay)]">
          <Send size={12} aria-hidden /> {t('ทักแชท', 'Say hi')}
        </span>
        <span className="inline-flex h-7 items-center gap-1 rounded-full bg-mint px-2.5 text-xs font-semibold text-ink shadow-[var(--shadow-puffy)]">
          <Check size={12} strokeWidth={3} aria-hidden /> {t('ตอบรับแล้ว', 'Picked up')}
        </span>
      </span>
      <Avatar color="sky" size={44} face="smile" />
    </div>
  )
}

function BlockIllo() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <span className="w-40 rounded-[1.25rem] bg-white p-1.5 text-xs font-semibold shadow-[var(--shadow-clay)]">
        <span className="flex items-center gap-2 rounded-xl px-2.5 py-1.5">
          <Ban size={15} aria-hidden /> {t('บล็อก', 'Block')}
        </span>
        <span className="flex items-center gap-2 rounded-xl bg-lavender-light px-2.5 py-1.5">
          <Flag size={15} aria-hidden /> {t('รายงาน', 'Report')}
        </span>
      </span>
      <span className="absolute top-2 right-[calc(50%-5.5rem)] inline-flex size-10 rotate-12 items-center justify-center rounded-full bg-lavender shadow-[var(--shadow-puffy)]">
        <ShieldCheck size={20} className="text-ink" aria-hidden />
      </span>
    </div>
  )
}

interface SafetyPromise {
  title: string
  body: string
  color: MochiColor
  rotate: number
  Illo: ComponentType
}

const PROMISES: SafetyPromise[] = [
  loc<SafetyPromise>({
    title: L('อวาตาร์แทนรูปจริง', 'Avatars, not real photos'),
    body: L(
      'ไม่ต้องโชว์หน้า ใช้น้องโมชิเป็นตัวแทนเรา รูปจริงค่อยแชร์เมื่อสนิทใจกันแล้ว',
      'No need to show your face. A little mochi stands in for you, and real photos can wait until you feel close.',
    ),
    color: 'pink',
    rotate: -2,
    Illo: AvatarIllo,
  }),
  loc<SafetyPromise>({
    title: L('ยินยอมทั้งสองฝ่ายก่อนแชท', 'Both say yes before you chat'),
    body: L(
      'ส่งข้อความทักไปก่อน อีกฝ่ายตอบรับเมื่อไหร่ถึงเริ่มแชทกันได้ ไม่มีใครทักเข้ามาเองได้',
      'Send a hello first. The chat only opens once they accept, so nobody can slide into your DMs uninvited.',
    ),
    color: 'mint',
    rotate: 1.5,
    Illo: ConsentIllo,
  }),
  loc<SafetyPromise>({
    title: L('บล็อก/รายงานได้ทุกที่', 'Block or report anywhere'),
    body: L(
      'ไม่สบายใจตรงไหน กดบล็อกหรือรายงานได้ทันที ทุกห้อง ทุกแชท ทุกโปรไฟล์',
      'Something feels off? Block or report it right away, in every room, every chat, every profile.',
    ),
    color: 'lavender',
    rotate: -1,
    Illo: BlockIllo,
  }),
]

function PromiseCard({ promise }: { promise: SafetyPromise }) {
  const p = MOCHI[promise.color]
  return (
    <TiltCard rotate={promise.rotate} className="h-full">
      <Tape color={promise.color} className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
      <article className="card h-full p-3.5 sm:p-4">
        <div className="h-32 rounded-[1.25rem] sm:h-36" style={{ background: `radial-gradient(circle at 30% 25%, white, ${p.light} 55%, ${p.base})` }}>
          <promise.Illo />
        </div>
        <h4 className="mt-3 px-1 font-display text-[1.1875rem] leading-snug font-semibold sm:mt-4 sm:text-xl">{promise.title}</h4>
        <p className="mt-1 px-1 pb-1 text-[15px] text-ink-soft">{promise.body}</p>
      </article>
    </TiltCard>
  )
}
