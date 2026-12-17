import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, MessageCircle, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Avatar, Button, ButtonLink, SignalMeter } from '@/components/ui'
import { CallScene, View3D } from '@/components/three'
import { MOCHI } from '@/lib/colors'
import { L, loc, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { SignalLevel, User } from '@/lib/types'
import { Rings } from './Rings'

// kept to the top band: the canvas draws behind the DOM, so these pills would hide the mochi
interface Floater {
  text: string
  x: string
  y: string
  delay: number
}

const FLOATERS: Floater[] = [
  loc<Floater>({ text: L('ทักแล้ว~', 'Hi sent~'), x: '4%', y: '7%', delay: 0.3 }),
  loc<Floater>({ text: L('หวัดดีจ้า!', 'Hello there!'), x: '27%', y: '0%', delay: 1.1 }),
  loc<Floater>({ text: L('ติ๊ง!', 'Ding!'), x: '55%', y: '8%', delay: 1.9 }),
]

/** Success moment after sending a hello: a chat bubble floats between our two mochi. */
export function HelloSent({ user, chatId, opener, onBack }: { user: User; chatId: string; opener: string; onBack: () => void }) {
  const reduce = useReducedMotion()
  const meColor = useMoshi((s) => s.me.color)
  const heading = useRef<HTMLHeadingElement>(null)
  const [bars, setBars] = useState<SignalLevel>(5)
  const p = MOCHI[user.color]

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  // signal bars sweep up while the hello is on its way
  useEffect(() => {
    if (reduce) return
    const timer = setInterval(() => setBars((b) => ((b % 5) + 1) as SignalLevel), 420)
    return () => clearInterval(timer)
  }, [reduce])

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={spring.soft}
      className="flex flex-col items-center pt-2 pb-6 text-center"
    >
      <div className="relative w-full max-w-md">
        <Rings color={p.shade} size={230} speed={1.8} count={3} />
        <View3D className="h-72 w-full sm:h-80" label={t(`น้องโมชิของเรากำลังส่งข้อความทักหา${user.name}`, `Your little Mochi is sending ${user.name} a hello`)}>
          <CallScene via="chat" fromColor={meColor} toColor={user.color} fromAccessory="none" fromText={t('หวัดดี~ ขอทักหน่อยนะ', 'Hi~ just saying hello')} toText="..." />
        </View3D>
        {!reduce &&
          FLOATERS.map((f) => (
            <motion.span
              key={f.text}
              aria-hidden
              className="absolute rounded-full bg-white px-3 py-1 font-display text-sm font-semibold text-ink shadow-[var(--shadow-clay)]"
              style={{ left: f.x, top: f.y }}
              initial={{ opacity: 0, y: 10, scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], y: [10, 0, -8, -18], scale: [0.6, 1, 1, 0.9] }}
              transition={{ duration: 2.6, delay: f.delay, repeat: Infinity, repeatDelay: 1.2 }}
            >
              {f.text}
            </motion.span>
          ))}
        <span className="absolute top-6 right-[14%] flex size-14 animate-wiggle items-center justify-center rounded-full bg-coral text-ink shadow-[var(--shadow-puffy)] ring-4 ring-cream">
          <Send size={22} strokeWidth={2.4} aria-hidden />
        </span>
      </div>

      <p className="relative z-10 -mt-4 inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-sm font-semibold text-ink ring-1 ring-line/70 shadow-[var(--shadow-clay)]" aria-hidden>
        <SignalMeter level={bars} size="sm" showLabel={false} />
        {t(`กำลังส่งข้อความทักหา${user.name}…`, `Sending your hello to ${user.name}…`)}
      </p>

      <h2 ref={heading} tabIndex={-1} className="mt-4 font-display text-[1.75rem] font-semibold outline-none sm:text-3xl">
        {t('ส่งข้อความทักแล้ว! รอเขาตอบรับนะ', 'Hello sent! Waiting for them to accept')}
      </h2>
      <p className="mt-2 max-w-sm text-ink-soft">
        {t(
          `${user.name}จะเห็นโปรไฟล์กับข้อความทักของเรา ถ้าเขากดตอบรับเมื่อไหร่ ก็แชทคุยกันต่อได้เลย`,
          `${user.name} will see your profile and your hello. Once they accept, you two can keep chatting.`,
        )}
      </p>

      <motion.figure
        initial={{ opacity: 0, y: 14, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring.bouncy, delay: 0.25 }}
        className="mt-5 flex max-w-sm items-end gap-2 self-center"
      >
        <blockquote className="rounded-3xl rounded-br-md bg-peach-light px-4 py-2.5 text-left text-base text-ink ring-1 ring-peach-shade/40 shadow-[var(--shadow-clay)]">{opener}</blockquote>
        <Avatar color={meColor} size={34} face="happy" />
        <figcaption className="sr-only">{t('ข้อความทักที่เราส่ง', 'The hello you sent')}</figcaption>
      </motion.figure>

      <div className="mt-6 flex w-full max-w-sm flex-col gap-2">
        <ButtonLink to={`/app/chats/${chatId}`} size="lg" block icon={<MessageCircle size={20} aria-hidden />}>
          {t('เปิดแชท', 'Open chat')}
        </ButtonLink>
        <Button variant="ghost" block onClick={onBack} icon={<ArrowLeft size={18} aria-hidden />}>
          {t('กลับไปที่โปรไฟล์', 'Back to profile')}
        </Button>
      </div>
    </motion.section>
  )
}
