import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { BadgeCheck, LockKeyhole, MessageCircleMore, Signal, SignalHigh, Sparkles, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Avatar, ReasonIcon, SignalMeter, WaveMatch, type MochiFace } from '@/components/ui'
import { MOCHI, SIGNAL_GRADIENT } from '@/lib/colors'
import { L, loc, t, tx, type Txt } from '@/lib/i18n'
import { signalMeta } from '@/lib/matching'
import { spring } from '@/lib/motion'
import type { MatchReasonKind, MochiColor, SignalLevel } from '@/lib/types'
import { Drifter } from './fx'
import { SectionIntro, Squiggle, Twinkle, toneVars } from './shared'

// Example reasons unlock one by one as the signal gets stronger.
interface ExampleReason {
  kind: MatchReasonKind
  text: string
  from: SignalLevel
}

const REASONS: ExampleReason[] = [
  loc<ExampleReason>({ kind: 'room', text: L('อยู่ห้องนั่งเล่นเหมือนกัน', 'You both hang out in The Lounge'), from: 1 }),
  loc<ExampleReason>({ kind: 'tag', text: L('ชอบคาเฟ่เงียบๆ เหมือนกัน', 'You both love quiet cafés'), from: 2 }),
  loc<ExampleReason>({ kind: 'time', text: L('ออนไลน์ช่วงดึกเหมือนกัน', "You're both night owls"), from: 3 }),
  loc<ExampleReason>({ kind: 'intent', text: L('กำลังหาเพื่อนเล่นเกมชิลๆ คืนนี้เหมือนกัน', 'You both want a chill gaming buddy tonight'), from: 4 }),
  loc<ExampleReason>({ kind: 'rareTag', text: L('ชอบ Hollow Knight เหมือนกัน ซึ่งหาคนชอบยากมาก', "You both love Hollow Knight, and that's a rare find"), from: 5 }),
]

const FACES: Record<SignalLevel, [MochiFace, MochiFace]> = {
  1: ['smile', 'smile'],
  2: ['smile', 'talk'],
  3: ['happy', 'smile'],
  4: ['happy', 'happy'],
  5: ['wink', 'happy'],
}

// panel tint warms up from lavender to peach as the level rises
const TINT: Record<SignalLevel, MochiColor> = { 1: 'lavender', 2: 'lavender', 3: 'pink', 4: 'peach', 5: 'peach' }

const clampLevel = (n: number) => Math.min(5, Math.max(1, n)) as SignalLevel

const PROMISES: [LucideIcon, MochiColor, Txt][] = [
  [SignalHigh, 'lavender', L('สเกล ไม่ใช่คะแนน', 'A scale, not a score')],
  [MessageCircleMore, 'butter', L('บอกเหตุผลทุกครั้ง', 'Always tells you why')],
  [BadgeCheck, 'mint', L('ระดับไหนก็เริ่มคุยได้', 'Any level can say hi')],
]

export function SignalShowcase() {
  const reduce = !!useReducedMotion()
  const [level, setLevel] = useState<SignalLevel>(reduce ? 4 : 1)
  const touched = useRef(false)
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.45 })
  // the card tips up from the table as it scrolls in
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [18, 0])
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.9, 1])
  // a short rise, so no wide gap opens under the intro while the card tips up
  const cardY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [36, 0])

  // first time the card is on screen, it tunes itself 1 → 4 as a little demo
  useEffect(() => {
    if (!seen || reduce) return
    const timers = ([2, 3, 4] as SignalLevel[]).map((l, i) =>
      setTimeout(() => {
        if (!touched.current) setLevel(l)
      }, 600 + i * 700),
    )
    return () => timers.forEach(clearTimeout)
  }, [seen, reduce])

  const choose = (l: SignalLevel) => {
    touched.current = true
    setLevel(l)
  }

  return (
    <section id="signal" aria-labelledby="signal-title" className="relative scroll-mt-24 px-4 py-8 outline-none sm:px-6 sm:py-16 lg:py-32">
      <div className="relative mx-auto max-w-6xl">
        <Drifter distance={70} rotate={20} className="absolute top-4 left-[6%] hidden md:block">
          <Twinkle className="size-10" color="var(--color-lavender)" />
        </Drifter>
        <Drifter distance={110} rotate={-12} className="absolute top-24 right-[8%] hidden md:block">
          <Squiggle className="w-24" color="var(--color-peach)" />
        </Drifter>
        <Drifter distance={50} className="absolute top-40 left-[14%] hidden md:block">
          <Twinkle className="size-5" />
        </Drifter>
        <SectionIntro
          center
          id="signal-title"
          eyebrow={t('สัญญาณถูกคอ', 'Vibe signal')}
          icon={<Signal size={15} />}
          tone="lavender"
          title={t('ไม่ใช่คะแนน แต่เป็นขีดสัญญาณ', 'Not a score, just signal\u00A0bars')}
        >
          {t(
            'เหมือนขีดสัญญาณโทรศัพท์ ยิ่งขีดเยอะ ยิ่งน่าจะคุยกันถูกคอ ไม่มีเปอร์เซ็นต์ ไม่มีใครถูกตัดสินว่าน้อยกว่าใคร ลองเลื่อนจูนดูได้เลย',
            "Just like the bars on your phone: more bars, better odds you'll click. No percentages, and nobody gets ranked below anyone. Go on, slide to tune in.",
          )}
        </SectionIntro>

        <motion.div
          ref={ref}
          style={{ rotateX, scale, y: cardY, transformPerspective: 1200, transformOrigin: '50% 100%' }}
          className="relative mx-auto mt-6 grid max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-lift)] sm:mt-10 lg:mt-12 lg:grid-cols-[1.05fr_1fr]"
        >
          <Tuner level={level} onChange={choose} reduce={reduce} />
          <Explain level={level} />
        </motion.div>

        {/* three equal promise tiles: one row on every screen, so the row stays balanced */}
        <ul className="mx-auto mt-4 grid max-w-5xl grid-cols-3 gap-2 sm:mt-6 sm:gap-4" aria-label={t('สัญญาของสัญญาณถูกคอ', 'Vibe signal promises')}>
          {PROMISES.map(([Icon, tone, label], i) => (
            <motion.li
              key={tone}
              initial={reduce ? false : { opacity: 0, y: 14, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ ...spring.bouncy, delay: i * 0.08 }}
              className="card flex h-full flex-col items-center gap-2 px-1.5 py-3.5 text-center sm:flex-row sm:justify-center sm:gap-3 sm:p-3.5 sm:text-left"
            >
              <span className="zone-icon" style={toneVars(tone)} aria-hidden>
                <Icon size={20} strokeWidth={2.4} />
              </span>
              <span className="font-display text-xs leading-snug font-semibold text-balance text-ink sm:text-sm">{tx(label)}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- left: the tuner
function Tuner({ level, onChange, reduce }: { level: SignalLevel; onChange: (l: SignalLevel) => void; reduce: boolean }) {
  const meta = signalMeta(level)
  const faces = FACES[level]
  const shift = (level - 1) * 9
  const tint = MOCHI[TINT[level]]
  return (
    <motion.div
      className="relative p-5 sm:p-8"
      animate={{ backgroundImage: `linear-gradient(160deg, ${tint.light} 0%, rgba(255,255,255,0) 75%)` }}
      transition={{ duration: 0.5 }}
    >
      <p className="flex items-center justify-center gap-2 font-display text-sm font-semibold text-ink-soft lg:justify-start">
        <Twinkle className="size-3.5" color="var(--color-lavender)" />
        {t('ลองจูนดู', 'Try tuning in')}
        <Twinkle className="size-3.5" color="var(--color-coral)" />
      </p>

      <div className="relative mt-5 flex items-center gap-1">
        <motion.span animate={{ x: shift }} transition={spring.bouncy} className="relative z-10">
          <Avatar color="peach" size={64} face={faces[0]} label={t('เรา', 'You')} />
        </motion.span>
        <div className="min-w-0 flex-1">
          <WaveMatch level={level} height={60} />
        </div>
        <motion.span animate={{ x: -shift }} transition={spring.bouncy} className="relative z-10">
          <Avatar color="lavender" size={64} face={faces[1]} label={t('เพื่อนใหม่', 'New friend')} />
        </motion.span>
        <AnimatePresence>
          {level === 5 &&
            [
              { x: '38%', y: -18, s: 18, d: 0 },
              { x: '52%', y: -30, s: 24, d: 0.08 },
              { x: '62%', y: -12, s: 14, d: 0.16 },
            ].map((sp, i) => (
              <motion.span
                key={i}
                className="pointer-events-none absolute top-0"
                style={{ left: sp.x, width: sp.s, height: sp.s }}
                initial={{ scale: 0, rotate: -90, y: 0 }}
                animate={{ scale: 1, rotate: 0, y: sp.y }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ ...spring.bouncy, delay: reduce ? 0 : sp.d }}
                aria-hidden
              >
                <Twinkle className="size-full" color={i === 1 ? 'var(--color-coral)' : 'var(--color-butter)'} />
              </motion.span>
            ))}
        </AnimatePresence>
      </div>
      <div className="mt-1 flex justify-between px-3 text-xs font-semibold text-ink-soft" aria-hidden>
        <span>{t('เรา', 'You')}</span>
        <span>{t('เพื่อนใหม่', 'New friend')}</span>
      </div>

      <div className="mt-5 flex justify-center sm:mt-6">
        <SignalMeter key={level} level={level} size="lg" showLabel={false} />
      </div>
      <div className="relative mt-2 h-12" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={level}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={spring.bouncy}
            className="text-center font-display text-[1.75rem] leading-[1.6] font-semibold sm:text-3xl"
          >
            {/* English: the top level's full label is too long for one line on phones */}
            {t(meta.label, level === 5 ? meta.short : meta.label)}
          </motion.p>
        </AnimatePresence>
      </div>

      <SignalSlider level={level} onChange={onChange} />
    </motion.div>
  )
}

/** Five-notch slider: drag, tap a notch, or use arrow keys. Snaps to whole levels only. */
function SignalSlider({ level, onChange }: { level: SignalLevel; onChange: (l: SignalLevel) => void }) {
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const pct = ((level - 1) / 4) * 100

  const fromPointer = (clientX: number) => {
    const r = track.current?.getBoundingClientRect()
    if (!r) return level
    return clampLevel(Math.round(((clientX - r.left) / r.width) * 4) + 1)
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    onChange(fromPointer(e.clientX))
  }
  const stop = () => {
    dragging.current = false
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    // the button was released somewhere we never heard about (alt-tab, lost capture)
    if (e.pointerType === 'mouse' && e.buttons === 0) return stop()
    const l = fromPointer(e.clientX)
    if (l !== level) onChange(l)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? level + 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? level - 1
          : e.key === 'Home'
            ? 1
            : e.key === 'End'
              ? 5
              : null
    if (next === null) return
    e.preventDefault()
    onChange(clampLevel(next))
  }

  return (
    <div className="mt-4">
      <div
        role="slider"
        tabIndex={0}
        aria-label={t('จูนระดับสัญญาณถูกคอ', 'Tune the vibe signal')}
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={level}
        aria-valuetext={signalMeta(level).label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onKeyDown={onKeyDown}
        className="relative h-14 cursor-grab touch-pan-y rounded-full select-none active:cursor-grabbing"
      >
        <div ref={track} className="absolute inset-x-5 top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-cream-3 shadow-[inset_0_1px_2px_rgb(201_120_90/0.15)]">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: `linear-gradient(90deg, ${SIGNAL_GRADIENT.join(', ')})` }}
            animate={{ width: `${pct}%` }}
            transition={spring.soft}
          />
          {[1, 2, 3, 4, 5].map((l) => (
            <span
              key={l}
              aria-hidden
              className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
              style={{ left: `${((l - 1) / 4) * 100}%`, background: l <= level ? SIGNAL_GRADIENT[l - 1] : 'var(--color-line)' }}
            />
          ))}
          <motion.span
            tabIndex={-1}
            aria-hidden
            className="absolute top-1/2 flex size-10 items-center justify-center rounded-full bg-white shadow-[var(--shadow-puffy)] ring-1 ring-line/70"
            style={{ x: '-50%', y: '-50%' }}
            animate={{ left: `${pct}%` }}
            whileTap={{ scale: 0.9 }}
            transition={spring.bouncy}
          >
            <SignalHigh size={18} strokeWidth={2.6} className="text-ink" />
          </motion.span>
        </div>
      </div>
      <div className="flex justify-between px-1 text-xs font-semibold text-ink-soft" aria-hidden>
        <span>{signalMeta(1).label}</span>
        <span>{signalMeta(5).label}</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- right: what it means
function Explain({ level }: { level: SignalLevel }) {
  const meta = signalMeta(level)
  return (
    <div className="relative border-t border-line/70 p-5 sm:p-8 lg:border-t-0 lg:border-l">
      <p className="text-xs font-semibold text-ink-soft">{t('ระดับนี้แปลว่า', 'This level means')}</p>
      <div className="min-h-[3.5rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={level}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-1 text-lg text-ink"
          >
            {meta.hint}
          </motion.p>
        </AnimatePresence>
      </div>

      <p className="mt-5 text-xs font-semibold text-ink-soft">{t('เหตุผลที่เราจะบอกให้รู้เสมอ', "Reasons we'll always show you")}</p>
      <ul className="mt-2 space-y-2">
        {REASONS.map((r, i) => {
          const on = r.from <= level
          return (
            <li key={r.text} className="relative min-h-11" aria-hidden={!on}>
              <AnimatePresence initial={false} mode="popLayout">
                {on ? (
                  <motion.div
                    key="on"
                    initial={{ opacity: 0, x: -18, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 18, scale: 0.97 }}
                    transition={spring.bouncy}
                    className="tile flex min-h-11 items-start gap-2.5 px-3 py-2.5 text-sm text-ink"
                  >
                    <ReasonIcon kind={r.kind} />
                    <span>{r.text}</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="off"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    // still locked: a pressed, empty well with a little lock (no dashed frame)
                    className="flex h-11 items-center gap-2.5 rounded-[1.25rem] bg-cream-2 px-3 shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)]"
                  >
                    <span className="inline-flex size-5 items-center justify-center text-ink-faint">
                      <LockKeyhole size={14} strokeWidth={2.4} />
                    </span>
                    <span className="h-2.5 rounded-full bg-cream-3" style={{ width: `${42 + ((i * 17) % 38)}%` }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 flex items-center gap-3 rounded-[1.25rem] bg-butter-light p-3.5 text-sm text-ink">
        <span className="zone-icon size-8 rounded-[0.75rem]" style={toneVars('butter')} aria-hidden>
          <Sparkles size={16} strokeWidth={2.4} />
        </span>
        <span>
          {t(
            `ระดับไหนก็เริ่มคุยได้นะ เพื่อนสนิทหลายคนก็เริ่มจาก “${signalMeta(1).label}” นี่แหละ`,
            `Any level is a great place to start. Plenty of best friends began at “${signalMeta(1).label}”.`,
          )}
        </span>
      </p>
    </div>
  )
}
