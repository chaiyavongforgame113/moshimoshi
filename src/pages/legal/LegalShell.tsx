import { motion, useReducedMotion } from 'motion/react'
import { ArrowUp, CalendarDays, ChevronLeft, ChevronRight, ListOrdered, Mail, Sparkles, TriangleAlert } from 'lucide-react'
import { useEffect, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Avatar, Chip, LangToggle, zoneAction } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { appTitle, getLang, t } from '@/lib/i18n'
import { fadeUp, spring, stagger } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { useReviewNotes } from './bits'
import { LegalLinks } from './LegalLinks'
import { IS_DRAFT, LAST_UPDATED_ISO, lastUpdated } from './placeholders'

export interface LegalSection {
  id: string
  title: string
  body: ReactNode
}

interface LegalShellProps {
  title: string
  /** opening paragraph under the title */
  lead: ReactNode
  /** plain-language bullets for "อ่านสั้นๆ ก่อน" */
  summary: ReactNode[]
  sections: LegalSection[]
  /** the closing "questions? write to us" line */
  contact: ReactNode
}

/** Each numbered section takes the next pastel in turn (its contents row matches, so colour leads the eye); no butter: that one means "you are here". */
const SECTION_TONES: MochiColor[] = ['peach', 'mint', 'lavender', 'sky', 'pink']
const toneOf = (i: number) => SECTION_TONES[i % SECTION_TONES.length]

/** The zone recipe's colour variables for a tone (a zone, its icon bubble and its tiles read them). */
const zoneVars = (tone: MochiColor) => {
  const p = MOCHI[tone]
  return { '--zone': p.base, '--zone-shade': p.shade, '--zone-light': p.light, '--zone-ink': p.ink } as CSSProperties
}

/** Back to wherever the person came from; straight to the landing page on a direct visit. */
function BackLink() {
  const navigate = useNavigate()
  const { key } = useLocation()
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (key === 'default' || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(-1)
  }
  // the app's white back circle (PageHeader's), as a link so a direct visit still has somewhere to go
  return (
    <motion.span tabIndex={-1} whileTap={{ scale: 0.88 }} transition={spring.bouncy} className="inline-flex shrink-0 justify-self-start">
      <Link
        to="/"
        onClick={onClick}
        aria-label={t('ย้อนกลับ', 'Back')}
        title={t('ย้อนกลับ', 'Back')}
        className="inline-flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-clay)] ring-1 ring-line/70 transition-[background-color] hover:bg-cream"
      >
        <ChevronLeft size={22} strokeWidth={2.6} aria-hidden />
      </Link>
    </motion.span>
  )
}

function DraftBanner() {
  const review = useReviewNotes()
  return (
    <div role="note" className="tile flex items-start gap-3 p-3.5" style={zoneVars('butter')}>
      <span className="zone-icon" aria-hidden>
        <TriangleAlert size={20} strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <p className="font-display leading-snug font-semibold text-ink">
          {t('ฉบับร่าง · อยู่ระหว่างให้ทนายตรวจ ยังไม่มีผลใช้บังคับ', 'Draft · Under legal review and not yet in force')}
        </p>
        {review && (
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            {t(
              'ข้อความใน [วงเล็บสีเหลือง] คือข้อมูลที่ยังต้องเติม ส่วนกล่องสีม่วงคือประเด็นที่ฝากทนายพิจารณา',
              'Text in [yellow brackets] is still to be filled in. Purple boxes are points for the lawyer to consider.',
            )}
          </p>
        )}
      </div>
    </div>
  )
}

/** One area of the document as a zone card: a tone icon bubble, the title, then the body. */
function Block({
  tone,
  icon,
  title,
  titleId,
  focusable,
  as: Tag = 'section',
  children,
}: {
  tone: MochiColor
  icon: ReactNode
  title: ReactNode
  titleId: string
  /** the heading takes focus after a jump from the contents */
  focusable?: boolean
  as?: 'section' | 'nav' | 'footer'
  children: ReactNode
}) {
  return (
    <motion.div variants={fadeUp}>
      <Tag aria-labelledby={titleId} className="zone" style={zoneVars(tone)}>
        <header className="zone-head">
          <div className="flex min-w-0 items-center gap-3">
            <span className="zone-icon" aria-hidden>
              {icon}
            </span>
            <h2
              id={titleId}
              tabIndex={focusable ? -1 : undefined}
              className="min-w-0 scroll-mt-6 font-display text-[1.1875rem] leading-snug font-semibold text-ink sm:text-xl"
            >
              {title}
            </h2>
          </div>
        </header>
        <div className="zone-body">{children}</div>
      </Tag>
    </motion.div>
  )
}

/** Shared frame for /privacy and /terms: back link, draft banner, summary, contents, numbered sections. */
export function LegalShell({ title, lead, summary, sections, contact }: LegalShellProps) {
  const reduce = useReducedMotion()
  const { hash } = useLocation()

  useEffect(() => {
    document.title = `${title} · moshimoshi`
    // keep draft wording out of search results
    const robots = IS_DRAFT ? document.createElement('meta') : null
    if (robots) {
      robots.name = 'robots'
      robots.content = 'noindex'
      document.head.append(robots)
    }
    return () => {
      // the default title, in whatever language is current by then (a language switch remounts this page)
      document.title = appTitle()
      robots?.remove()
    }
  }, [title])

  // a shared link like /privacy#rights lands on that section (the page chunk loads after the router's own scroll)
  useEffect(() => {
    if (!hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash])

  const jump = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    // the address shows the section so it can be shared; history.state is react-router's, keep it
    history.replaceState(history.state, '', `#${id}`)
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    el.focus({ preventScroll: true })
  }

  return (
    <div className="relative z-10 min-h-dvh">
      {/* phones: sticky like PageHeader (solid cream, a soft fade under it); desktop: part of the page */}
      <header className="safe-top sticky top-0 z-30 bg-cream pb-2.5 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-cream after:to-transparent lg:static lg:bg-transparent lg:after:hidden">
        <div className="mx-auto grid max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:px-6">
          <BackLink />
          <Link
            to="/"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-1 font-display text-lg font-semibold text-ink"
            aria-label={t('moshimoshi หน้าแรก', 'moshimoshi home')}
          >
            <Avatar color="cream" size={34} face="happy" />
            {/* just the mochi on narrow phones, so back circle + logo + toggle fit one row */}
            <span className="max-[400px]:sr-only">moshimoshi</span>
          </Link>
          <LangToggle size="sm" className="justify-self-end" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-2 pb-10 sm:px-6 lg:pt-4">
        <motion.article
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={stagger(0.05)}
          aria-labelledby="legal-top"
          className="flex flex-col gap-4"
        >
          {/* the opening: draft note, title, date, lead */}
          <motion.div variants={fadeUp} className="zone px-4 pt-4 pb-5 sm:px-5 sm:pt-5 sm:pb-6" style={zoneVars('peach')}>
            {IS_DRAFT && <DraftBanner />}
            <h1 id="legal-top" tabIndex={-1} className="mt-5 scroll-mt-6 font-display text-[1.75rem] leading-[1.3] font-bold text-ink sm:text-4xl">
              {title}
            </h1>
            {/* a static fact: the flat chip tint, not the white "tap me" pill */}
            <p className="mt-3">
              <Chip color="peach" size="sm" icon={<CalendarDays size={15} strokeWidth={2.4} aria-hidden />}>
                {t('แก้ไขล่าสุด', 'Last updated')} <time dateTime={LAST_UPDATED_ISO}>{lastUpdated()}</time>
              </Chip>
            </p>
            {getLang() === 'en' && (
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                This English version is a translation for convenience. If the two versions differ, the Thai version applies.
              </p>
            )}
            <p className="mt-4 text-base leading-[1.8] text-ink">{lead}</p>
          </motion.div>

          <Block tone="butter" icon={<Sparkles size={20} strokeWidth={2.4} />} title={t('อ่านสั้นๆ ก่อน', 'The short version')} titleId="legal-summary">
            <ul className="tile divide-y divide-line/70 px-3.5">
              {summary.map((s, i) => (
                <li key={i} className="flex items-start gap-3 py-3 text-[15px] leading-[1.75] text-ink">
                  <span
                    aria-hidden
                    className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-butter font-display text-sm font-bold text-ink shadow-[inset_0_-2px_0_rgb(59_38_34/0.1),inset_0_1.5px_0_rgb(255_255_255/0.6)]"
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">{s}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {t(
                'สรุปนี้ช่วยให้อ่านง่ายขึ้นเท่านั้น ถ้าไม่ตรงกัน ให้ยึดรายละเอียดในหัวข้อด้านล่าง',
                'This summary is only here to make things easier to read. If it differs from the sections below, the sections below apply.',
              )}
            </p>
          </Block>

          <Block as="nav" tone="sky" icon={<ListOrdered size={20} strokeWidth={2.4} />} title={t('สารบัญ', 'Contents')} titleId="legal-toc">
            {/* role: Safari drops list semantics from a styled list */}
            <ol role="list" className="grid gap-x-3 sm:grid-cols-2">
              {sections.map((s, i) => (
                <li key={s.id} className="border-b border-line/70 last:border-b-0 sm:nth-last-2:odd:border-b-0">
                  <a
                    href={`#${s.id}`}
                    onClick={jump(s.id)}
                    className="group -mx-2 flex min-h-12 items-center gap-3 rounded-[1rem] px-2 py-2 text-[15px] leading-snug font-semibold text-ink transition-[scale,background-color] duration-150 ease-squish hover:bg-ink/5 active:scale-[0.98]"
                  >
                    <span
                      aria-hidden
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold shadow-[inset_0_-2px_0_rgb(59_38_34/0.1),inset_0_1.5px_0_rgb(255_255_255/0.6)]"
                      style={{ background: MOCHI[toneOf(i)].base, color: MOCHI[toneOf(i)].ink }}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="sr-only">{i + 1}. </span>
                      {s.title}
                    </span>
                    <ChevronRight size={18} strokeWidth={2.4} className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
          </Block>

          {sections.map((s, i) => (
            <Block
              key={s.id}
              tone={toneOf(i)}
              icon={<span className="font-display text-lg leading-none font-bold">{i + 1}</span>}
              title={
                <>
                  {/* the number shows in the icon bubble; screen readers hear it here */}
                  <span className="sr-only">{i + 1}. </span>
                  {s.title}
                </>
              }
              titleId={s.id}
              focusable
            >
              {s.body}
            </Block>
          ))}

          <Block as="footer" tone="cream" icon={<Mail size={20} strokeWidth={2.4} />} title={t('มีคำถาม?', 'Questions?')} titleId="legal-contact">
            <p className="text-base leading-[1.8] text-ink">{contact}</p>
            <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
              <LegalLinks className="justify-center" />
              <a href="#legal-top" onClick={jump('legal-top')} className={`${zoneAction} w-full sm:w-auto`}>
                <ArrowUp size={16} strokeWidth={2.4} aria-hidden />
                {t('กลับขึ้นด้านบน', 'Back to top')}
              </a>
            </div>
          </Block>
        </motion.article>
      </main>
    </div>
  )
}
