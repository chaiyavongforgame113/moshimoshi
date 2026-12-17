import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, ChevronDown, ChevronLeft, Clock3, ImagePlus, Lightbulb, Lock, MessageCircleHeart, MessageCircleOff, Radio, Send, ShieldCheck, Shuffle } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Avatar, Button, ButtonLink, ReasonIcon, SignalMeter } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MatchResult, MochiColor, SignalLevel, User } from '@/lib/types'
import { statusLabel } from '@/pages/people/lib'
import { Rings } from '@/pages/people/profile/Rings'
import { toneVars, type ChatPhase } from '../lib'

export function ChatHeader({
  them,
  level,
  typing,
  waiting,
  incoming = false,
}: {
  them: User
  level: SignalLevel
  typing: boolean
  waiting: boolean
  /** they said hi and we haven't answered yet */
  incoming?: boolean
}) {
  const status = typing ? t('กำลังพิมพ์…', 'Typing…') : waiting ? t('รอเขาตอบรับคำทัก…', 'Waiting for them to accept…') : incoming ? t('ทักแชทมาหาเรา', 'Said hi to you') : statusLabel(them)
  return (
    // solid cream on phones (no live blur over the page), with a soft cream fade under it
    <header className="safe-top sticky top-0 z-30 flex items-center gap-2 bg-cream px-3 pb-2 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-cream after:to-transparent lg:static lg:rounded-t-[2rem] lg:border-b lg:border-line/70 lg:bg-white lg:px-5 lg:pt-4 lg:pb-3 lg:after:hidden">
      <Link
        to={waiting ? '/app/chats?tab=sent' : '/app/chats'}
        aria-label={t('กลับไปหน้าแชท', 'Back to chats')}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70 transition-[scale,background-color] duration-150 ease-squish hover:bg-cream active:scale-90"
      >
        <ChevronLeft size={22} strokeWidth={2.6} aria-hidden />
      </Link>
      <Link
        to={`/app/people/${them.id}`}
        className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full py-0.5 pr-2 pl-0.5 transition-[scale,background-color] duration-150 ease-squish hover:bg-cream-2 active:scale-[0.98]"
      >
        <Avatar color={them.color} size={44} online={them.isOnline} face={typing ? 'talk' : 'smile'} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate font-display text-[1.0625rem] leading-snug font-semibold">{them.name}</span>
            <SignalMeter level={level} size="xs" showLabel={false} className="shrink-0" />
          </span>
          <span className="block" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={status}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className={`block truncate text-xs leading-snug ${typing ? 'font-semibold text-ink' : 'text-ink-soft'}`}
              >
                {status}
              </motion.span>
            </AnimatePresence>
          </span>
        </span>
      </Link>
    </header>
  )
}

export interface Topic {
  tip: string
  text: string
}

/** Pinned topic card: tap "ใช้หัวข้อนี้" to drop a ready opener into the composer. A compact butter strip, so the chat stays in view. */
export function IcebreakerCard({ topics, onUse }: { topics: Topic[]; onUse: (text: string) => void }) {
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(true)
  const id = useId()
  if (!topics.length) return null
  const topic = topics[i % topics.length]
  return (
    <motion.section layout transition={spring.soft} aria-labelledby={`${id}-h`} className="zone p-3" style={toneVars('butter')}>
      <div className="flex items-start gap-3">
        <span className="zone-icon" aria-hidden>
          <Lightbulb size={20} strokeWidth={2.4} />
        </span>
        <div className="min-w-0 flex-1">
          {/* the toggle rides on the label row, so the tip below gets the strip's full width */}
          <div className="flex items-center justify-between gap-2">
            <h2 id={`${id}-h`} className="font-display text-xs leading-5 font-semibold text-ink-soft">
              {t('หัวข้อชวนคุย', 'Conversation starters')}
            </h2>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={open ? t('ย่อหัวข้อชวนคุย', 'Collapse conversation starters') : t('ขยายหัวข้อชวนคุย', 'Expand conversation starters')}
              className={`${toggle} -my-3 -mr-1.5`}
            >
              <motion.span animate={{ rotate: open ? 0 : -90 }} transition={spring.bouncy} className="inline-flex">
                <ChevronDown size={20} strokeWidth={2.4} aria-hidden />
              </motion.span>
            </button>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={topic.tip}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="text-[15px] leading-normal text-ink"
            >
              <span className={open ? '' : 'line-clamp-1'}>{topic.tip}</span>
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring.soft}
            // the strip's padding moves inside the clip, so the buttons' puffy shadow and hit area aren't sliced off
            className="-mx-3 -mb-3 overflow-hidden px-3 pb-3"
          >
            <div className={`grid gap-2 pt-2.5 ${topics.length > 1 ? 'grid-cols-2' : ''}`}>
              <Button size="sm" block className="min-w-0 px-3" onClick={() => onUse(topic.text)}>
                <span className="truncate">{t('ใช้หัวข้อนี้', 'Use this one')}</span>
              </Button>
              {topics.length > 1 && (
                <Button size="sm" variant="secondary" block className="min-w-0 px-3" icon={<Shuffle size={16} strokeWidth={2.4} className="shrink-0" aria-hidden />} onClick={() => setI((n) => n + 1)}>
                  <span className="truncate">{t('หัวข้ออื่น', 'Another one')}</span>
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}

/** the small round show/hide toggle at a strip's right edge (44px hit area, no frame of its own) */
const toggle =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-[scale,background-color] duration-150 ease-squish hover:bg-ink/5 active:scale-90'

/**
 * บันไดความไว้ใจ — step 2 (photos) needs both people to switch it on. Each side controls only
 * their own switch; either one turning it off locks new photos again. Links and LINE ids can't be
 * locked in plain text, so for those the card just asks to agree first.
 * A compact mint strip: the switch, the two-step track and one status line; the rest folds away.
 */
export function TrustLadder({
  name,
  consent,
  onToggle,
}: {
  name: string
  consent: { me: boolean; them: boolean }
  onToggle: (on: boolean) => void
}) {
  const id = useId()
  const reduce = useReducedMotion()
  const [more, setMore] = useState(false)
  const both = consent.me && consent.them
  // read out as the switch's description: its name stays the same whatever the state
  const status = both
    ? t('ปลดล็อกแล้ว! ส่งรูปหากันได้เลย', 'Unlocked! You can send each other photos')
    : consent.me
      ? t(`เรากดยินยอมแล้ว รอ${name}กดด้วยนะ`, `You've agreed. Waiting for ${name}`)
      : consent.them
        ? t(`${name}กดยินยอมแล้ว ถ้าเราโอเคก็เปิดได้เลย`, `${name} agreed. Switch it on if you're okay too`)
        : t('ยังไม่มีใครกดยินยอม', 'Neither of you has agreed yet')
  return (
    <section aria-labelledby={`${id}-h`} className="zone p-3" style={toneVars('mint')}>
      <div className="flex items-center gap-3">
        <span className="zone-icon" aria-hidden>
          <ShieldCheck size={20} strokeWidth={2.4} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-h`} className="font-display text-xs leading-5 font-semibold text-ink-soft">
            {t('บันไดความไว้ใจ', 'Trust ladder')}
          </h2>
          <label id={`${id}-label`} htmlFor={`${id}-switch`} className="block cursor-pointer font-display text-[15px] leading-snug font-semibold text-ink">
            {t('เรายินยอมให้ส่งรูปหากัน', "I'm okay with sending photos")}
          </label>
        </div>
        <button
          id={`${id}-switch`}
          type="button"
          role="switch"
          aria-checked={consent.me}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-status`}
          onClick={() => onToggle(!consent.me)}
          className="relative -mr-1 inline-flex h-11 w-15 shrink-0 items-center justify-center rounded-full"
        >
          {/* the app's one switch look (as in the invite wizard): off a cream well with an ink-faint edge (5:1), on success green */}
          <span
            className={`relative h-7.5 w-13 rounded-full shadow-[inset_0_2px_3px_rgb(59_38_34/0.18)] transition-colors ${consent.me ? 'bg-success' : 'bg-cream-3 ring-[1.5px] ring-ink-faint ring-inset'}`}
          >
            <motion.span
              className="absolute top-0.75 left-0.75 size-6 rounded-full bg-white shadow-[0_2px_6px_rgb(59_38_34/0.25)]"
              initial={false}
              animate={{ x: consent.me ? 22 : 0 }}
              transition={spring.bouncy}
            />
          </span>
        </button>
      </div>

      <div className="mt-2 flex items-center gap-1">
        {/* the ladder: chat → photos, filled halfway per yes */}
        <ol className="flex min-w-0 flex-1 items-center gap-2" aria-label={t('ขั้นของบันไดความไว้ใจ', 'Trust ladder steps')}>
          <li className="flex shrink-0 items-center gap-1.5 font-display text-sm font-semibold text-ink">
            <span className="flex size-7 items-center justify-center rounded-full bg-mint shadow-[inset_0_-2px_0_rgb(59_38_34/0.1)]">
              <Check size={15} strokeWidth={3} aria-hidden />
            </span>
            {t('คุยกันได้', 'Chat')}
          </li>
          <li aria-hidden className="relative h-2.5 min-w-6 flex-1 overflow-hidden rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]">
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-linear-to-r from-mint to-butter"
              initial={false}
              animate={{ scaleX: both ? 1 : consent.me || consent.them ? 0.5 : 0 }}
              transition={spring.soft}
            />
          </li>
          <li className={`flex shrink-0 items-center gap-1.5 font-display text-sm font-semibold ${both ? 'text-ink' : 'text-ink-soft'}`}>
            <motion.span
              key={both ? 'open' : 'locked'}
              initial={false}
              animate={reduce ? undefined : { scale: [1, 1.15, 1] }}
              transition={spring.bouncy}
              className={`flex size-7 items-center justify-center rounded-full ${both ? 'bg-butter shadow-[inset_0_-2px_0_rgb(59_38_34/0.1)]' : 'bg-cream-3'}`}
            >
              {both ? <ImagePlus size={14} strokeWidth={2.6} aria-hidden /> : <Lock size={13} strokeWidth={2.6} aria-hidden />}
            </motion.span>
            {t('ส่งรูป', 'Photos')}
          </li>
        </ol>
        <button
          type="button"
          onClick={() => setMore((m) => !m)}
          aria-expanded={more}
          aria-label={more ? t('ซ่อนรายละเอียดบันไดความไว้ใจ', 'Hide trust ladder details') : t('ดูรายละเอียดบันไดความไว้ใจ', 'Show trust ladder details')}
          className={`${toggle} -my-2 -mr-1.5`}
        >
          <motion.span animate={{ rotate: more ? 180 : 0 }} transition={spring.bouncy} className="inline-flex">
            <ChevronDown size={20} strokeWidth={2.4} aria-hidden />
          </motion.span>
        </button>
      </div>
      {/* live: their yes (or no) is read out too */}
      <p id={`${id}-status`} aria-live="polite" className="mt-1 text-xs text-ink-soft">
        {status}
      </p>

      <AnimatePresence initial={false}>
        {more && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring.soft}
            className="overflow-hidden"
          >
            <div className="tile mt-2.5 space-y-2.5 p-3 text-xs leading-relaxed text-ink-soft">
              <p>
                <b className="font-semibold text-ink">{t('ขั้น 1: คุยกันได้แล้ว', 'Step 1: You can chat')}</b> ·{' '}
                {t('ขั้น 2: ส่งรูปได้เมื่อทั้งคู่กดยินยอม', 'Step 2: photos unlock once you both agree')}
              </p>
              {/* who said yes so far: plain lines (not pills), so nothing here looks tappable */}
              <ul className="grid grid-cols-2 gap-2" aria-label={t('ใครกดยินยอมแล้วบ้าง', 'Who has agreed')}>
                {[
                  { key: 'me', who: t('เรา', 'You'), on: consent.me },
                  { key: 'them', who: name, on: consent.them },
                ].map((p) => (
                  <li key={p.key} className="flex min-w-0 items-center gap-1.5 font-display font-semibold text-ink">
                    <span className={`flex size-5 shrink-0 items-center justify-center rounded-full ${p.on ? 'bg-mint' : 'bg-cream-3'}`}>
                      {p.on ? <Check size={12} strokeWidth={3} aria-hidden /> : <Clock3 size={12} strokeWidth={2.6} aria-hidden />}
                    </span>
                    <span className="min-w-0 truncate">{p.who}</span>
                    <span className="sr-only">{p.on ? t('ยินยอมแล้ว', 'agreed') : t('ยังไม่ได้กด', 'not yet')}</span>
                  </li>
                ))}
              </ul>
              <p>
                {t(
                  'เปลี่ยนใจได้ทุกเมื่อ ใครปิดก็ล็อกทันที · จะแลกลิงก์หรือไลน์ ตกลงกันก่อนนะ',
                  'Change your mind anytime: either switch off locks photos again · Agree before swapping links or LINE too',
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/**
 * The top of the thread: who this chat is with, centred. It grows into a short chat's spare room (no
 * bare band under the header or over the composer) and scrolls away once there's history.
 * Before the chat opens (or after it ends) it's the hero, with pulsing rings while a hello waits and
 * why your waves line up; in an open chat it's a small one (no reasons), so the topics and the messages stay close.
 */
export function ChatStart({ them, match, phase }: { them: User; match: MatchResult; phase: ChatPhase }) {
  const p = MOCHI[them.color]
  const glow = { background: `radial-gradient(circle, ${p.light} 0 58%, transparent 72%)` }
  const meter = (
    <span className="inline-flex max-w-full rounded-full px-3.5 py-1.5" style={{ background: p.light }}>
      <SignalMeter level={match.level} size="sm" />
    </span>
  )
  if (phase === 'open') {
    return (
      <div className="flex grow flex-col items-center justify-center py-1 text-center">
        <span className="relative flex size-16 items-center justify-center">
          <span aria-hidden className="absolute inset-0 rounded-full" style={glow} />
          <Avatar color={them.color} size={56} face="happy" />
        </span>
        <p className="max-w-full truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink">{them.name}</p>
        <span className="mt-1 max-w-full">{meter}</span>
      </div>
    )
  }
  const reasons = match.reasons.slice(0, 2)
  return (
    <div className="flex grow flex-col items-center justify-center py-2 text-center">
      <span className="relative flex size-24 items-center justify-center">
        <span aria-hidden className="absolute inset-0 rounded-full" style={glow} />
        {phase !== 'ended' && <Rings color={p.shade} size={88} count={2} speed={2.4} />}
        <Avatar color={them.color} size={80} face={phase === 'ended' ? 'sleepy' : phase === 'incoming' ? 'talk' : 'wow'} />
      </span>
      <p className="mt-1 max-w-full truncate font-display text-[1.1875rem] leading-snug font-semibold text-ink">{them.name}</p>
      <span className="mt-1.5 max-w-full">{meter}</span>
      {reasons.length > 0 && (
        <ul aria-label={t('ทำไมคลื่นตรงกัน', 'Why your waves line up')} className="mt-3 grid w-full max-w-lg gap-2 text-left sm:grid-cols-2">
          {reasons.map((reason) => (
            <li key={reason.text} className="flex min-w-0 items-center gap-2.5 rounded-[1.25rem] px-3 py-2.5 text-sm leading-snug text-ink" style={{ background: p.light }}>
              <span className="inline-flex shrink-0 rounded-full bg-white p-[3px] [&>span]:mt-0">
                <ReasonIcon kind={reason.kind} size={18} />
              </span>
              <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{reason.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** A hello's status under the chat's start: a toned bubble, a bold line and a soft line, as one compact strip. */
function Banner({ tone, icon, title, line }: { tone: MochiColor; icon: ReactNode; title: string; line: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }}
      transition={spring.soft}
      className="card flex items-center gap-3 overflow-hidden p-3"
      role="status"
    >
      <span className="zone-icon" style={toneVars(tone)} aria-hidden>
        {icon}
      </span>
      <p className="min-w-0 text-sm leading-relaxed">
        <b className="block font-display text-[15px] leading-snug font-semibold text-ink">{title}</b>
        <span className="text-ink-soft">{line}</span>
      </p>
    </motion.div>
  )
}

/** They said hi: their hello is in the list below; we decide whether to accept. */
export function IncomingBanner({ them }: { them: User }) {
  return (
    <Banner
      tone="pink"
      icon={<MessageCircleHeart size={20} strokeWidth={2.4} />}
      title={t(`${them.name}ทักแชทมาหาเรา`, `${them.name} said hi to you`)}
      line={t(
        'อ่านข้อความทักของเขาด้านล่างได้เลย อยากคุยด้วยก็กดตอบรับ ไม่สะดวกก็ไว้ก่อนได้',
        'Their hello is just below. Want to chat? Accept. Not a good time? Maybe later is fine',
      )}
    />
  )
}

/**
 * Where the composer (or what stands in for it) docks: at the foot of the screen, clear of the
 * home bar, over a cream fade so messages slip away under it. Inside the desktop chat card it sits still.
 */
export const dock =
  'sticky bottom-0 z-30 px-3 pt-4 pb-[var(--dock-bottom)] bg-linear-to-t from-cream from-55% to-transparent lg:static lg:bg-none lg:px-5 lg:pt-3'

/** the white clay bar inside the dock */
export const dockCard = 'rounded-[1.75rem] bg-white ring-1 ring-line/70 shadow-[inset_0_1.5px_0_rgb(255_255_255/0.95),var(--shadow-lift)]'

/** A note in the dock in place of the composer: a toned bubble and two lines. */
function DockNote({ tone, icon, title, children }: { tone: MochiColor; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="zone-icon" style={toneVars(tone)} aria-hidden>
        {icon}
      </span>
      <p className="min-w-0 text-sm leading-relaxed">
        <b className="block font-display text-[15px] leading-snug font-semibold text-ink">{title}</b>
        <span className="text-ink-soft">{children}</span>
      </p>
    </div>
  )
}

/**
 * Stands in for the composer while our hello waits for an answer: nobody can be
 * messaged first, so only the hello goes out until they accept.
 */
export function WaitingNote({ name }: { name: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring.soft} className={dock}>
      <div className={`${dockCard} p-3`}>
        <DockNote tone="pink" icon={<Send size={18} strokeWidth={2.4} />} title={t(`รอ${name}ตอบรับก่อนนะ แล้วค่อยแชทกันต่อ`, `Wait for ${name} to accept, then keep chatting`)}>
          {t('ส่งได้แค่ข้อความทักแรก ให้เขาได้เลือกเองว่าจะคุยด้วยไหม', 'Only your hello goes out for now, so they get to choose whether to chat')}
        </DockNote>
      </div>
    </motion.div>
  )
}

/** Stands in for the composer on a hello someone sent us: ตอบรับ / ไว้ก่อน. */
export function IncomingActions({ name, onAccept, onDecline }: { name: string; onAccept: () => void; onDecline: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring.soft} className={dock}>
      <div className={`${dockCard} p-3`}>
        <DockNote tone="pink" icon={<MessageCircleHeart size={20} strokeWidth={2.4} />} title={t(`คุยกับ${name}ไหม?`, `Chat with ${name}?`)}>
          {t(
            'ตอบรับแล้วแชทกันต่อได้เลย ถ้ากดไว้ก่อน ไม่มีใครเห็นคำว่าปฏิเสธนะ',
            'Accept and start chatting. Tap Maybe later and nobody ever sees the word "declined"',
          )}
        </DockNote>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button block icon={<MessageCircleHeart size={18} aria-hidden />} onClick={onAccept} className="sm:order-2">
            {t('ตอบรับ แชทกันเลย', 'Accept & chat')}
          </Button>
          <Button variant="soft" block icon={<Clock3 size={18} aria-hidden />} onClick={onDecline} className="sm:order-1">
            {t('ไว้ก่อน', 'Maybe later')}
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

/** The chat is closed (ended, or the hello was never accepted): no composer, a gentle way onward. */
export function EndedNote({ name, closedForBoth = false }: { name: string; closedForBoth?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring.soft} className={dock}>
      <div className={`${dockCard} p-3`}>
        <DockNote tone="cream" icon={<MessageCircleOff size={19} strokeWidth={2.4} />} title={t(`แชทกับ${name}ปิดไปแล้ว`, `Your chat with ${name} has closed`)}>
          {closedForBoth
            ? t('ทั้งสองคนยังอ่านประวัติได้ แต่ส่งข้อความเพิ่มไม่ได้', 'Both of you can read the history. Sending is disabled.')
            : t('ไม่เป็นไรเลยนะ ยังมีคนคลื่นเดียวกันรอคุยอยู่อีกเยอะ', "That's totally okay. Lots more people on your wavelength are waiting to chat")}
        </DockNote>
        <ButtonLink to="/app/people" variant="soft" block icon={<Radio size={18} aria-hidden />} className="mt-3">
          {t('หาคนคลื่นเดียวกัน', 'Find people on your wavelength')}
        </ButtonLink>
      </div>
    </motion.div>
  )
}
