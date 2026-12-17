import { motion } from 'motion/react'
import { Check, MessageCircleHeart, Send, ShieldCheck, Sparkles } from 'lucide-react'
import { useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { Avatar, Button, Sheet, SignalMeter } from '@/components/ui'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MatchResult, User } from '@/lib/types'
import { toOpener } from '../lib'

const MAX = 200

export function SendMoshiSheet({
  open,
  onClose,
  user,
  match,
  onSend,
}: {
  open: boolean
  onClose: () => void
  user: User
  match: MatchResult
  onSend: (text: string) => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title={t(`ทักแชทหา${user.name}`, `Say hi to ${user.name}`)} width={560}>
      {/* mounted fresh on every open, so the draft starts clean */}
      <MoshiForm user={user} match={match} onSend={onSend} />
    </Sheet>
  )
}

function MoshiForm({ user, match, onSend }: { user: User; match: MatchResult; onSend: (text: string) => void }) {
  const id = useId()
  const area = useRef<HTMLTextAreaElement>(null)
  const openers = useMemo(() => {
    const list = match.icebreakers.map((i) => toOpener(i, user.name))
    if (!list.length)
      list.push({
        text: t(`หวัดดี~ เห็นโปรไฟล์แล้วรู้สึกว่าน่าจะคุยกันสนุก ขอทักมาทำความรู้จักนะ`, "Hi~ Saw your profile and figured we'd have fun chatting. Just saying hello!"),
        from: t('ทักทายแบบง่ายๆ', 'A simple hello'),
      })
    return list
  }, [match.icebreakers, user.name])
  // starts with the same ready line the profile suggests (openers[0]), so one tap sends it, or edit away
  const [text, setText] = useState(() => openers[0].text.slice(0, MAX))
  const [picked, setPicked] = useState<number | null>(0)
  // the button stays live while the sheet animates out: one hello per open
  const sent = useRef(false)

  const pick = (i: number) => {
    setPicked(i)
    setText(openers[i].text.slice(0, MAX))
    requestAnimationFrame(() => {
      const el = area.current
      if (!el) return
      el.focus({ preventScroll: true })
      el.setSelectionRange(el.value.length, el.value.length)
    })
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const msg = text.trim()
    if (!msg || sent.current) return
    sent.current = true
    onSend(msg)
  }

  return (
    <form onSubmit={submit} className="space-y-5 pb-2">
      <div className="flex items-center gap-3 rounded-3xl bg-white p-3 ring-1 ring-line/70 shadow-[var(--shadow-clay)]">
        <Avatar color={user.color} size={52} face="talk" online={user.isOnline} />
        <div className="min-w-0 flex-1">
          <p className="font-display font-semibold">{user.name}</p>
          <SignalMeter level={match.level} size="xs" />
        </div>
        <p className="hidden max-w-[12rem] text-right text-xs text-ink-soft sm:block">{t('ข้อความทักดีๆ ช่วยให้เขาอยากตอบกลับนะ', 'A warm hello makes it easier for them to say yes')}</p>
      </div>

      <fieldset>
        <legend className="flex items-center gap-1.5 font-display font-semibold">
          <Sparkles size={16} aria-hidden /> {t('ไอเดียข้อความทัก', 'Ideas for your hello')}
        </legend>
        <p className="text-sm text-ink-soft">{t('แตะเพื่อใส่ในช่องข้อความ แล้วแก้ให้เป็นสไตล์เราได้เลย', 'Tap one to drop it in, then make it your own')}</p>
        <ul className="mt-3 grid gap-2">
          {openers.map((o, i) => {
            const on = picked === i
            return (
              <li key={o.text}>
                <motion.button
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(i)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...spring.soft, delay: 0.08 + i * 0.06 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative block w-full rounded-[1.25rem] bg-white px-4 py-3 pr-11 text-left ring-1 ring-line/70 shadow-[var(--shadow-clay)]"
                >
                  {on && (
                    <motion.span
                      layoutId={`${id}-picked`}
                      transition={spring.soft}
                      className="absolute inset-0 rounded-[1.25rem] bg-butter-light ring-2 ring-butter-shade"
                    >
                      <Check size={18} strokeWidth={2.8} aria-hidden className="absolute top-3 right-3.5 text-ink" />
                    </motion.span>
                  )}
                  <span className="relative block text-xs font-semibold text-ink-soft">{o.from}</span>
                  <span className="relative block text-base leading-relaxed text-ink">{o.text}</span>
                </motion.button>
              </li>
            )
          })}
        </ul>
      </fieldset>

      <div>
        <label htmlFor={`${id}-text`} className="font-display font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <MessageCircleHeart size={17} aria-hidden /> {t('ข้อความทักของเรา', 'Your hello')}
          </span>
        </label>
        <textarea
          ref={area}
          id={`${id}-text`}
          value={text}
          maxLength={MAX}
          rows={3}
          onChange={(e) => {
            setText(e.target.value)
            setPicked(null)
          }}
          placeholder={t('ทักแบบเป็นกันเอง เล่าว่าเห็นอะไรในโปรไฟล์แล้วอยากคุยด้วย', 'Keep it friendly: say what in their profile made you want to chat')}
          aria-describedby={`${id}-count`}
          className="mt-2 block min-h-12 w-full resize-none rounded-[1.25rem] bg-white px-4 py-3 text-base text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] outline-none placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus"
        />
        <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-ink-soft">
          <span>{t('สั้นๆ จริงใจ ดีที่สุด', 'Short and sincere works best')}</span>
          <span id={`${id}-count`} className={text.length >= MAX ? 'font-semibold text-ink' : ''}>
            {text.length}/{MAX} {t('ตัวอักษร', 'characters')}
          </span>
        </div>
      </div>

      <p className="flex items-start gap-3 rounded-[1.25rem] bg-mint-light p-3 text-sm text-ink">
        <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center rounded-[0.75rem] bg-mint text-[var(--color-ink)]">
          <ShieldCheck size={18} strokeWidth={2.4} />
        </span>
        {t(
          'ข้อความทักจะไปอยู่ในแชทของเขา เขาจะเห็นโปรไฟล์กับข้อความของเรา ถ้ากดตอบรับถึงจะเริ่มแชทกันได้ ไม่มีใครต้องฝืนใจ',
          "Your hello lands in their chats. They'll see your profile and your message, and the chat opens only once they accept, so nobody feels pressured.",
        )}
      </p>

      <Button type="submit" block size="lg" icon={<Send size={20} aria-hidden />} disabled={!text.trim()}>
        {t('ส่งข้อความทัก', 'Send hello')}
      </Button>
    </form>
  )
}
