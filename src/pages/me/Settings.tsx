import { motion } from 'motion/react'
import {
  Ban,
  Check,
  ChevronRight,
  Download,
  Flag,
  Info,
  Languages,
  MessageCircleHeart,
  Radio,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { useCallback, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { InstallSheet } from '@/app/InstallSheet'
import { Avatar, Button, ButtonLink, LangToggle, Section, Sheet, ShowMore } from '@/components/ui'
import { useDataMode } from '@/data/hooks'
import { useInstallPrompt } from '@/lib/hooks'
import { L, loc, t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi, type MoshiPolicy as Who } from '@/lib/store'
import type { MochiColor } from '@/lib/types'
import { LegalLinks } from '@/pages/legal/LegalLinks'
import { BlockedPeopleSheet } from './BlockedPeople'
import { toneVars } from './bubble'

type SheetKind = 'who' | 'blocked' | 'install' | 'reset' | 'about'

type WhoOption = { key: Who; label: string; hint: string }

const WHO: WhoOption[] = [
  loc<WhoOption>({
    key: 'everyone',
    label: L('ทุกคน', 'Everyone'),
    hint: L('ใครก็ทักแชทมาได้ เราเลือกตอบรับหรือไม่รับเองได้เสมอ', 'Anyone can say hi. You always choose whether to accept'),
  }),
  loc<WhoOption>({
    key: 'rooms',
    label: L('คนที่อยู่ห้องเดียวกัน', 'People in my rooms'),
    hint: L('เฉพาะคนที่อยู่ห้องความสนใจเดียวกับเรา (ห้องนั่งเล่นไม่นับ)', "Only people in the same interest rooms as you (The Lounge doesn't count)"),
  }),
  loc<WhoOption>({
    key: 'chatted',
    label: L('คนที่เคยคุยกัน', "People I've chatted with"),
    hint: L('เฉพาะคนที่เคยคุยแชทกับเรามาแล้ว คนใหม่จะยังทักแชทมาไม่ได้นะ', "Only people you've chatted with before. New people can't say hi yet"),
  }),
]

export function Settings() {
  const demo = useDataMode() === 'demo'
  const who = useMoshi((s) => s.moshiPolicy)
  const setWho = useMoshi((s) => s.setMoshiPolicy)
  const blockedCount = useMoshi((s) => s.blocked.length)
  const [sheet, setSheet] = useState<SheetKind | null>(null)
  const install = useInstallPrompt()
  const close = useCallback(() => setSheet(null), [])
  // the first three show; the rest wait behind "ตั้งค่าอื่นๆ"
  const rows: { key: string; node: ReactNode }[] = [
    { key: 'lang', node: <LangRow /> },
    {
      key: 'who',
      node: (
        <Row
          icon={MessageCircleHeart}
          tone="pink"
          label={t('ใครทักแชทหาเราได้บ้าง', 'Who can say hi to me')}
          value={WHO.find((w) => w.key === who)?.label}
          onClick={() => setSheet('who')}
        />
      ),
    },
    {
      key: 'blocked',
      node: (
        <Row
          icon={Ban}
          tone="peach"
          label={t('คนที่บล็อกไว้', 'Blocked people')}
          value={blockedCount ? t(`${blockedCount} คน`, blockedCount === 1 ? '1 person' : `${blockedCount} people`) : t('ยังไม่ได้บล็อกใคร', 'No one yet')}
          onClick={() => setSheet('blocked')}
        />
      ),
    },
    {
      key: 'install',
      node: (
        <Row
          icon={Download}
          tone="mint"
          label={t('ติดตั้งแอป', 'Install the app')}
          value={install.installed ? t('ติดตั้งแล้ว', 'Installed') : t('เปิดไวจากหน้าจอโฮม', 'Opens fast from your home screen')}
          onClick={() => setSheet('install')}
        />
      ),
    },
    {
      key: 'redo',
      node: <Row icon={Sparkles} tone="butter" label={t('แนะนำตัวใหม่อีกรอบ', 'Redo my intro')} value={t('เลือกเรื่องที่ชอบใหม่ทีละขั้น', 'Pick your interests again, step by step')} to="/onboarding" />,
    },
    ...(demo
      ? [
          {
            key: 'reset',
            node: <Row icon={RotateCcw} tone="lavender" label={t('รีเซ็ตเดโม', 'Reset demo')} value={t('เริ่มใหม่หมดทุกอย่าง', 'Start everything over')} onClick={() => setSheet('reset')} />,
          },
        ]
      : []),
    {
      key: 'about',
      node: (
        <Row
          icon={Info}
          tone="sky"
          label={t('เกี่ยวกับ moshimoshi', 'About moshimoshi')}
          value={t('หลักการ ข้อตกลง และความเป็นส่วนตัว', 'Principles, terms and privacy')}
          onClick={() => setSheet('about')}
        />
      ),
    },
  ]
  return (
    <Section
      tone="cream"
      // cream is nearly white: the header bubble takes the zone's deeper shade so the section still has a colour anchor
      className="[&>.zone-head_.zone-icon]:[--zone:var(--zone-shade)]"
      icon={<SlidersHorizontal size={20} strokeWidth={2.4} />}
      title={t('ตั้งค่า', 'Settings')}
    >
      <ShowMore
        items={rows}
        initial={3}
        getKey={(r) => r.key}
        render={(r) => r.node}
        // grouped rows straight on the zone, split by hairlines (no card inside the zone)
        listClassName="divide-y divide-line/70"
        moreLabel={(n) => t(`ตั้งค่าอื่นๆ (อีก ${n})`, `More settings (${n} more)`)}
      />

      <Sheet open={sheet === 'who'} onClose={close} title={t('ใครทักแชทหาเราได้บ้าง', 'Who can say hi to me')}>
        <WhoForm value={who} onChange={setWho} onDone={close} />
      </Sheet>
      <BlockedPeopleSheet open={sheet === 'blocked'} onClose={close} />
      <InstallSheet open={sheet === 'install'} onClose={close} />
      {demo && (
        <Sheet open={sheet === 'reset'} onClose={close} title={t('รีเซ็ตเดโม', 'Reset demo')}>
          <ResetConfirm onClose={close} />
        </Sheet>
      )}
      <Sheet open={sheet === 'about'} onClose={close} title={t('เกี่ยวกับ moshimoshi', 'About moshimoshi')}>
        <About demo={demo} />
      </Sheet>
    </Section>
  )
}

/**
 * ไทย | EN switch. The label stays in both languages so it's easy to spot
 * whichever language the app is in.
 */
function LangRow() {
  return (
    <div className="flex min-h-16 w-full items-center gap-3 py-3">
      <span className="zone-icon" style={toneVars('sky')} aria-hidden>
        <Languages size={20} strokeWidth={2.4} />
      </span>
      <span className="min-w-0 flex-1">
        {/* wraps rather than cuts; under 360px "Language" drops under "ภาษา" in the hint's place, so the row stays as tall as the others */}
        <span className="block font-semibold text-ink">
          ภาษา<span className="max-[359px]:hidden"> / </span>
          <span className="max-[359px]:block max-[359px]:text-sm max-[359px]:font-normal max-[359px]:text-ink-soft">Language</span>
        </span>
        <span className="block text-sm text-ink-soft max-[359px]:sr-only">{t('ภาษาที่ใช้ในแอป', "The app's language")}</span>
      </span>
      <LangToggle size="sm" />
    </div>
  )
}

function Row({
  icon: Icon,
  tone,
  label,
  value,
  onClick,
  to,
}: {
  icon: LucideIcon
  /** the icon bubble's colour */
  tone: MochiColor
  label: string
  value?: ReactNode
  onClick?: () => void
  to?: string
}) {
  const inner = (
    <>
      <span className="zone-icon" style={toneVars(tone)} aria-hidden>
        <Icon size={20} strokeWidth={2.4} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{label}</span>
        {value && <span className="block truncate text-sm text-ink-soft">{value}</span>}
      </span>
      <ChevronRight size={20} strokeWidth={2.4} className="shrink-0 text-ink-soft transition-[translate] duration-150 group-hover:translate-x-0.5" aria-hidden />
    </>
  )
  // the row's press area reaches 8px past the zone's padding on both sides, so the icons still line up with the language row
  const cls =
    'group -mx-2 flex min-h-16 w-[calc(100%+1rem)] items-center gap-3 rounded-[1.25rem] px-2 py-3 text-left transition-[scale,background-color] duration-150 ease-squish hover:bg-cream active:scale-[0.98] active:bg-cream-2'
  // ShowMore puts each row in its own <li>
  return to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  )
}

function WhoForm({ value, onChange, onDone }: { value: Who; onChange: (w: Who) => void; onDone: () => void }) {
  const name = useId()
  return (
    <div className="space-y-4 pb-2">
      <p className="text-sm text-ink-soft">
        {t(
          'ไม่ว่าเลือกแบบไหน ทุกคำทักต้องมีข้อความทักมาด้วย และเราเลือกตอบรับเองได้เสมอ',
          'Whatever you pick, every hello comes with a message, and you always decide whether to accept',
        )}
      </p>
      <fieldset>
        <legend className="sr-only">{t('ใครทักแชทหาเราได้บ้าง', 'Who can say hi to me')}</legend>
        <div className="grid gap-3">
          {WHO.map((w) => {
            const on = value === w.key
            // the picked one: butter with a deeper ring and a check (MASTER §7.6)
            return (
              <label
                key={w.key}
                className={`relative flex cursor-pointer items-start gap-3 rounded-[1.25rem] p-4 transition-[scale,background-color,box-shadow] duration-150 ease-squish active:scale-[0.98] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus ${
                  on ? 'bg-butter-light ring-2 ring-butter-shade' : 'bg-white ring-1 ring-line/70 shadow-[var(--shadow-clay)] hover:bg-cream'
                }`}
              >
                <input type="radio" name={name} checked={on} onChange={() => onChange(w.key)} className="peer sr-only" />
                <span
                  aria-hidden
                  className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors ${on ? 'bg-butter-shade text-ink' : 'bg-cream-2 ring-1 ring-line'}`}
                >
                  {on && (
                    <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={spring.bouncy} className="inline-flex">
                      <Check size={15} strokeWidth={3} />
                    </motion.span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[1.0625rem] font-semibold text-ink">{w.label}</span>
                  <span className="block text-sm text-ink-soft">{w.hint}</span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <Button block size="lg" onClick={onDone}>
        {t('เรียบร้อย', 'Done')}
      </Button>
    </div>
  )
}

function ResetConfirm({ onClose }: { onClose: () => void }) {
  const resetDemo = useMoshi((s) => s.resetDemo)
  const [done, setDone] = useState(false)
  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={spring.soft} className="flex flex-col items-center gap-3 pb-3 text-center" role="status">
        <Avatar color="butter" size={88} face="happy" />
        <h3 className="font-display text-xl font-semibold">{t('รีเซ็ตเรียบร้อย', 'All reset!')}</h3>
        <p className="text-ink-soft">
          {t('ทุกอย่างกลับเป็นเหมือนวันแรก จะเริ่มเลือกเรื่องที่ชอบใหม่เลยก็ได้นะ', "Everything's back to day one. Feel free to pick your interests all over again")}
        </p>
        <div className="mt-2 flex w-full flex-col gap-2">
          <ButtonLink to="/onboarding" block size="lg" icon={<Sparkles size={18} aria-hidden />}>
            {t('เริ่มแนะนำตัวใหม่', 'Start my intro again')}
          </ButtonLink>
          <Button variant="secondary" block onClick={onClose}>
            {t('อยู่หน้านี้ต่อ', 'Stay here')}
          </Button>
        </div>
      </motion.div>
    )
  }
  return (
    <div className="space-y-4 pb-3">
      <div className="card flex items-center gap-3 p-4">
        <Avatar color="lavender" size={52} face="wow" />
        <p className="text-ink">
          {t(
            'แน่ใจนะ? แชท ชวนเล่น ห้องที่เข้า และโปรไฟล์ที่ลองแก้ไว้ จะกลับเป็นค่าเริ่มต้นทั้งหมด',
            'Sure? Your chats, invites, joined rooms and any profile edits will all go back to the start',
          )}
        </p>
      </div>
      {/* two equal halves, the safe answer first, like every confirm on this page; under 360px the icon steps aside */}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" className="min-w-0 px-4 max-[359px]:px-3" onClick={onClose}>
          {t('ยังก่อน', 'Not yet')}
        </Button>
        <Button
          variant="dark"
          className="min-w-0 px-4 max-[359px]:px-3"
          icon={<RotateCcw size={18} className="shrink-0 max-[359px]:hidden" aria-hidden />}
          onClick={() => {
            resetDemo()
            setDone(true)
          }}
        >
          {t('รีเซ็ตเลย', 'Reset it')}
        </Button>
      </div>
    </div>
  )
}

type Principle = { Icon: LucideIcon; tone: MochiColor; title: string; text: string }

const PRINCIPLES: Principle[] = [
  loc<Principle>({
    Icon: Radio,
    tone: 'lavender',
    title: L('สัญญาณถูกคอ ไม่ใช่คะแนน', 'A vibe signal, not a score'),
    text: L('บอกความคล้ายเป็นขีดสัญญาณ 5 ระดับ ไม่มีเปอร์เซ็นต์ ไม่มีตัวเลขมาตัดสินใคร', 'How alike you are shows as 5 signal bars. No percentages, no numbers judging anyone'),
  }),
  loc<Principle>({
    Icon: MessageCircleHeart,
    tone: 'pink',
    title: L('ทักแชท = ยินยอมทั้งสองฝ่าย', 'Saying hi = both sides say yes'),
    text: L('แชท 1:1 ได้ก็ต่อเมื่ออีกฝ่ายกดตอบรับคำทักแล้วเท่านั้น', '1:1 chats only open once the other person accepts your hello'),
  }),
  loc<Principle>({
    Icon: ShieldCheck,
    tone: 'mint',
    title: L('บันไดความไว้ใจ', 'The trust ladder'),
    text: L('คุยกันก่อน ตกลงกันได้แล้วค่อยแลกรูป ลิงก์ หรือไลน์ ไม่ต้องรีบ', 'Chat first. Swap photos, links or LINE only once you both agree. No rush'),
  }),
  loc<Principle>({
    Icon: Flag,
    tone: 'peach',
    title: L('รายงานและบล็อกได้ทุกที่', 'Report and block from anywhere'),
    text: L('ไม่สบายใจตรงไหน บอกเราได้เลย ทีมงานพร้อมดูแล', "If anything feels off, tell us. The team's here to help"),
  }),
]

function About({ demo }: { demo: boolean }) {
  return (
    <div className="space-y-5 pb-3">
      <div className="flex items-center gap-4">
        <img src="/logo.svg" alt="" className="size-16 shrink-0 rounded-[1.25rem] shadow-[var(--shadow-clay)]" />
        <div className="min-w-0">
          <p className="font-display text-2xl font-semibold">moshimoshi</p>
          <p className="text-sm text-ink-soft">
            {demo ? t('เวอร์ชันเดโม', 'Demo version') : t('เวอร์ชันแรก', 'First version')} · {t('โมชิโมชิ แปลว่า "ฮัลโหล"', '"moshi moshi" is a friendly Japanese "hello"')}
          </p>
        </div>
      </div>
      <p className="text-ink">
        {t(
          'ที่ที่ให้เราเจอเพื่อนจากเรื่องที่ชอบเหมือนกัน ไม่ว่าจะเป็นอนิเมะ เกม คาเฟ่ หรือแค่อยากมีใครสักคนถามว่า "วันนี้เป็นไงบ้าง"',
          `A place to meet friends who love the same things, whether that's anime, games, cafés, or just wanting someone to ask "how was your day?"`,
        )}
      </p>
      <ul className="card divide-y divide-line/70 px-4">
        {PRINCIPLES.map(({ Icon, tone, title, text }) => (
          <li key={title} className="flex items-start gap-3 py-3.5">
            <span className="zone-icon" style={toneVars(tone)} aria-hidden>
              <Icon size={20} strokeWidth={2.4} />
            </span>
            <span className="min-w-0">
              <span className="block font-display font-semibold">{title}</span>
              <span className="block text-sm text-ink-soft">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-center text-sm text-ink-soft">{t('ทำด้วยความอบอุ่น ให้ทุกคนมีเพื่อนคุยกันนะ', 'Made with warmth, so everyone has someone to talk to')}</p>
      <LegalLinks className="justify-center" />
    </div>
  )
}
