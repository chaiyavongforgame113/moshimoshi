import { motion, useReducedMotion } from 'motion/react'
import { CircleHelp, Megaphone, MessageCircle, MessageCircleHeart, Plus, Radio, Search, Sun, UserRound, UsersRound, Wifi } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { KineticText } from '@/components/motion'
import { Avatar, Button, ButtonLink, Chip, IconButton, PageHeader, ReasonIcon, ShowMore, SignalMeter, Tabs, tabId, tabPanelId, Zone, zoneAction, type MochiFace, type TabItem } from '@/components/ui'
import { useChats, useDailyPick, useDataReady, useInviteBoard, usePeople, useWavelengthMatches } from '@/data/hooks'
import { MOCHI } from '@/lib/colors'
import { known, t } from '@/lib/i18n'
import { fadeUp, pop, spring, stagger } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { MatchResult, MochiColor, User } from '@/lib/types'
import { chatToOpen } from '@/pages/chats/lib'
import { InviteButton } from '@/pages/home/Soft'
import { useWave, waveHref } from '@/pages/me/wave'
import { InviteCard } from './InviteCard'
import { InterestSearch } from './InterestSearch'
import { ageLabel, statusLabel } from './lib'
import { PersonRow } from './PersonRow'
import { Rings } from './profile/Rings'
import { SignalInfoSheet } from './SignalScale'
import { ListSkeleton } from './Skeleton'
type TabKey = 'wave' | 'search' | 'invites'

export default function PeoplePage() {
  const [params, setParams] = useSearchParams()
  const requestedTab = params.get('tab')
  const tab = requestedTab === 'search' || requestedTab === 'invites' ? requestedTab : 'wave'
  useEffect(() => {
    if (requestedTab !== 'intros') return
    setParams((p) => {
      p.delete('tab')
      return p
    }, { replace: true, preventScrollReset: true })
  }, [requestedTab, setParams])

  const idBase = `people${useId().replace(/:/g, '')}`
  const [infoOpen, setInfoOpen] = useState(false)
  const closeInfo = useCallback(() => setInfoOpen(false), [])

  const setTab = (next: TabKey) =>
    setParams(
      (p) => {
        if (next === 'wave') p.delete('tab')
        else p.set('tab', next)
        if (next !== 'search') p.delete('q')
        return p
      },
      { replace: true },
    )

  // the same words as the tab bar; all three stay on one line at 320px
  const tabs: TabItem<TabKey>[] = [
    { key: 'wave', label: t('คลื่นเดียวกัน', 'Wavelength'), icon: <Radio size={16} strokeWidth={2.4} /> },
    { key: 'search', label: t('ค้นหา', 'Search'), icon: <Search size={16} strokeWidth={2.4} /> },
    { key: 'invites', label: t('ชวนเล่น', 'Invites'), icon: <Megaphone size={16} strokeWidth={2.4} /> },
  ]

  return (
    <div>
      <PageHeader
        title={<KineticText text={t('คนคลื่นเดียวกัน', 'People on your wavelength')} />}
        subtitle={t('คนที่ถูกคอกับเรา และคำชวนที่น่าไปด้วย', 'Who clicks with you, and invites to join')}
        action={
          <IconButton label={t('สัญญาณถูกคอคืออะไร', "What's a vibe signal?")} onClick={() => setInfoOpen(true)}>
            <CircleHelp size={20} />
          </IconButton>
        }
      />

      <Tabs items={tabs} value={tab} onChange={setTab} idBase={idBase} className="w-full sm:w-fit" />

      <div role="tabpanel" id={tabPanelId(idBase, tab)} aria-labelledby={tabId(idBase, tab)}>
        {tab === 'wave' ? <WaveTab /> : tab === 'search' ? <InterestSearch /> : <InvitesTab />}
      </div>

      <SignalInfoSheet open={infoOpen} onClose={closeInfo} />
    </div>
  )
}

// ---------- คลื่นเดียวกัน ----------

function WaveTab() {
  const ready = useDataReady()
  const myAge = useMoshi((s) => s.me.age)
  const people = usePeople()
  const byId = useMemo(() => new Map(people.map((u) => [u.id, u])), [people])
  const daily = useDailyPick()
  const matches = useWavelengthMatches()
  const [onlineOnly, setOnlineOnly] = useState(false)

  const dailyUser = daily && byId.get(daily.userId)
  const rest = useMemo(
    () =>
      matches.flatMap((m) => {
        const u = m.userId === daily?.userId ? undefined : byId.get(m.userId)
        return u ? [{ m, u }] : []
      }),
    [matches, byId, daily?.userId],
  )
  const shown = useMemo(() => (onlineOnly ? rest.filter(({ u }) => u.isOnline) : rest), [rest, onlineOnly])
  const onlineCount = useMemo(() => rest.filter(({ u }) => u.isOnline).length, [rest])
  const wave = useWave()

  if (!ready) return <ListSkeleton count={3} label={t('กำลังหาคนคลื่นเดียวกัน…', 'Finding people on your wavelength…')} />

  if (!dailyUser && !rest.length) {
    const nobody = people.length === 0
    // one next step: the piece of my wave that's still missing (it opens right there), or, with
    // the wave already clear, bringing friends along
    const missing = wave.next
    return (
      <EmptyState
        color="lavender"
        face="sleepy"
        title={nobody ? t('ยังไม่มีเพื่อนคนอื่นแวะมาเลย', 'Nobody else has dropped by yet') : t('ยังไม่เจอคนที่คลื่นตรงกันพอ', 'No one quite on your wavelength yet')}
        text={
          nobody
            ? missing
              ? t(
                  'ชุมชนเพิ่งเริ่มต้น เล่าเรื่องของเราไว้ก่อนนะ พอมีคนที่ชอบเหมือนกันเข้ามา โมชิจะพามาเจอเราทันที',
                  "The community's just getting started. Tell us about yourself now, and Mochi will bring people who like the same things to you as soon as they join.",
                )
              : t(
                  'ชุมชนเพิ่งเริ่มต้น ชวนเพื่อนมาเล่นด้วยกันสิ พอมีคนที่ชอบเหมือนกันเข้ามา โมชิจะพามาเจอเราทันที',
                  "The community's just getting started. Bring your friends along, and Mochi will introduce you to people who like the same things as soon as they join.",
                )
            : missing?.item.key === 'tune'
              ? t(
                  'โมชิแนะนำเฉพาะคนที่ถูกคอกับเราจริงๆ ลองเล่นจูนคลื่นอีกนิด คลื่นจะชัดขึ้นและเจอคนที่ใช่ง่ายขึ้นนะ',
                  'Mochi only suggests people who really click with you. A few quick this-or-thats make your wave clearer and easier to match.',
                )
              : missing
                ? t(
                    'โมชิแนะนำเฉพาะคนที่ถูกคอกับเราจริงๆ เล่าเรื่องของเราอีกนิด คลื่นจะชัดขึ้นและเจอคนที่ใช่ง่ายขึ้นนะ',
                    'Mochi only suggests people who really click with you. Share a little more and your wave gets clearer and easier to match.',
                  )
                : t(
                    'โมชิแนะนำเฉพาะคนที่ถูกคอกับเราจริงๆ คลื่นของเราชัดแล้ว ยิ่งมีเพื่อนมาเล่นเยอะ ก็ยิ่งเจอคนที่ใช่ง่ายขึ้นนะ',
                    'Mochi only suggests people who really click with you. Your wave is clear, so the more friends join, the sooner your people turn up.',
                  )
        }
        action={
          missing ? (
            <ButtonLink to={waveHref(missing.item.open(wave.context))} size="lg" icon={<Radio size={18} strokeWidth={2.4} aria-hidden />} className="w-full sm:w-auto">
              {missing.item.cta(missing.left)}
            </ButtonLink>
          ) : (
            <InviteButton variant="primary" className="w-full sm:w-auto" />
          )
        }
      />
    )
  }

  // neighbouring zones never share a tone: today's person wears their own colour
  const listTone: MochiColor = dailyUser?.color === 'pink' ? 'lavender' : 'pink'

  return (
    <>
      {daily && dailyUser && <DailyHero match={daily} user={dailyUser} myAge={myAge} />}

      {rest.length > 0 && (
        <Zone
          bare
          tone={listTone}
          icon={<UsersRound size={20} strokeWidth={2.4} />}
          title={dailyUser ? t('คลื่นตรงกันอีก', 'More like you') : t('คนที่คลื่นตรงกัน', 'On your wave')}
          note={
            <>
              <span aria-live="polite">{t(`${shown.length} คน`, `${shown.length} ${shown.length === 1 ? 'person' : 'people'}`)}</span>
              {' · '}
              {t('คลื่นตรงสุดขึ้นก่อน', 'closest first')}
            </>
          }
          action={
            <Chip size="md" color="mint" selected={onlineOnly} onClick={() => setOnlineOnly((v) => !v)} icon={<Wifi size={15} strokeWidth={2.6} aria-hidden />}>
              {/* the word steps aside on the smallest phones so the title keeps one line */}
              <span className="max-[359px]:sr-only">{t('ออนไลน์', 'Online')}</span> {onlineCount}
            </Chip>
          }
          className="mt-4"
        >
          {shown.length > 0 ? (
            <ShowMore
              key={onlineOnly ? 'online' : 'all'}
              items={shown}
              initial={5}
              getKey={({ m }) => m.userId}
              render={({ m, u }) => <PersonRow match={m} user={u} myAge={myAge} />}
              listClassName="grid gap-3 md:grid-cols-2 md:[&>li:last-child:nth-child(odd)]:col-span-2"
            />
          ) : (
            <div className="card flex flex-col items-center gap-3 px-6 py-8 text-center">
              <Avatar color="mint" size={88} face="sleepy" />
              <p className="max-w-xs text-ink-soft">
                {t('ตอนนี้ยังไม่มีใครในคลื่นนี้ออนไลน์ แวะมาใหม่ช่วงหัวค่ำนะ', 'No one on your wavelength is online right now. Check back this evening!')}
              </p>
              <Button variant="secondary" onClick={() => setOnlineOnly(false)} className="w-full sm:w-auto">
                {t('ดูทุกคน', 'Show everyone')}
              </Button>
            </div>
          )}
        </Zone>
      )}
    </>
  )
}

/**
 * "คลื่นของวันนี้": today's person, compact enough that say hi sits above the tab bar on small
 * phones. A floating mochi with soft ripples, who they are, the signal, their bio, why the waves
 * line up, then say hi (coral) beside the profile.
 */
function DailyHero({ match, user, myAge }: { match: MatchResult; user: User; myAge: number }) {
  const reduce = useReducedMotion()
  const chat = chatToOpen(useChats(), user.id)
  const p = MOCHI[user.color]
  const profilePath = `/app/people/${user.id}`
  const chatLabel = chat ? t('ไปที่แชท', 'Go to chat') : t('ทักแชท', 'Say hi')
  const reasons = match.reasons.slice(0, 2)
  const bio = user.bio.trim()

  return (
    <Zone
      tone={user.color}
      icon={<Sun size={20} strokeWidth={2.4} />}
      title={t('คลื่นของวันนี้', "Today's wave")}
      note={t('โมชิเลือกให้วันละคน พรุ่งนี้มีคนใหม่', 'A new pick from Mochi every day')}
      className="mt-4"
      bodyClassName="pt-0"
    >
      <motion.div variants={stagger(0.06)} initial={reduce ? false : 'hidden'} animate="show" className="flex flex-col items-center text-center">
        <motion.div variants={pop} className="relative flex size-22 items-center justify-center">
          <span aria-hidden className="absolute inset-0.5 rounded-full" style={{ background: `radial-gradient(circle, ${p.light} 0 58%, transparent 72%)` }} />
          <Rings color={p.shade} size={84} count={2} speed={3.4} />
          <motion.span
            className="relative"
            animate={reduce ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Avatar color={user.color} size={80} online={user.isOnline} face={user.face ?? (match.level >= 4 ? 'happy' : 'smile')} />
          </motion.span>
        </motion.div>

        {/* the name and the signal share a row; the pill drops under the name only when it can't fit */}
        <motion.div variants={fadeUp} className="flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          <h3 className="max-w-full truncate font-display text-[1.375rem] leading-snug font-bold">{user.name}</h3>
          <span className="inline-flex max-w-full rounded-full px-3 py-1" style={{ background: p.light }}>
            <SignalMeter level={match.level} size="sm" short />
          </span>
        </motion.div>
        <motion.p variants={fadeUp} className="mt-0.5 text-sm text-balance text-ink-soft">
          {[ageLabel(myAge, user.age), known(user.province), statusLabel(user)].filter(Boolean).join(' · ')}
        </motion.p>

        {bio && (
          <motion.p variants={fadeUp} className="mt-2.5 line-clamp-2 max-w-md text-sm leading-snug text-balance [overflow-wrap:anywhere] text-ink">
            {bio}
          </motion.p>
        )}

        {reasons.length > 0 && (
          <motion.ul variants={fadeUp} aria-label={t('ทำไมคลื่นตรงกัน', 'Why your waves line up')} className="mt-3 grid w-full gap-2 text-left sm:grid-cols-2">
            {reasons.map((reason, i) => (
              // the second reason shows from sm up, so say hi stays above the tab bar on phones
              <li
                key={reason.text}
                className={`min-w-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm leading-snug text-ink ${i ? 'hidden sm:flex' : 'flex'}`}
                style={{ background: p.light }}
              >
                <span className="inline-flex shrink-0 rounded-full bg-white p-[3px] [&>span]:mt-0">
                  <ReasonIcon kind={reason.kind} size={18} />
                </span>
                <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">{reason.text}</span>
              </li>
            ))}
          </motion.ul>
        )}

        {/* side by side on phones too (coral wider); equal halves from sm; below 360px the profile button keeps only its icon */}
        <motion.div variants={fadeUp} className="mt-3 flex w-full gap-2.5">
          <ButtonLink
            to={chat ? `/app/chats/${chat.id}` : `${profilePath}?send=1`}
            size="lg"
            icon={chat ? <MessageCircle size={20} aria-hidden /> : <MessageCircleHeart size={20} aria-hidden />}
            aria-label={t(`${chatLabel}กับ ${user.name}`, `${chatLabel} · ${user.name}`)}
            className="min-w-0 flex-1"
          >
            {chatLabel}
          </ButtonLink>
          <ButtonLink
            to={profilePath}
            variant="secondary"
            size="lg"
            icon={<UserRound size={20} aria-hidden />}
            aria-label={t(`ดูโปรไฟล์ของ ${user.name}`, `View ${user.name}'s profile`)}
            className="shrink-0 max-[359px]:w-14 max-[359px]:px-0 min-[360px]:px-4 sm:flex-1 sm:px-7"
          >
            <span className="max-[359px]:sr-only">{t('ดูโปรไฟล์', 'Profile')}</span>
          </ButtonLink>
        </motion.div>
      </motion.div>
    </Zone>
  )
}

// ---------- ชวนเล่น ----------

function InvitesTab() {
  const ready = useDataReady()
  const board = useInviteBoard()

  if (!ready) return <ListSkeleton count={2} label={t('กำลังโหลดคำชวน…', 'Loading invites…')} />

  if (!board.length)
    return (
      <EmptyState
        color="butter"
        face="wink"
        title={t('ยังไม่มีคำชวนที่ใช่สำหรับเรา', 'No invites for you yet')}
        text={t(
          'เป็นคนเริ่มเองเลยไหม บอกว่าอยากทำอะไร แล้วคนที่คลื่นตรงกันจะเห็นก่อนใคร',
          "Why not start one? Say what you'd like to do, and people on your wavelength will see it first.",
        )}
        action={
          <ButtonLink to="/app/people/invites/compose" size="lg" icon={<Plus size={18} strokeWidth={2.8} aria-hidden />} className="w-full sm:w-auto">
            {t('ชวนเล่น', 'Invite to play')}
          </ButtonLink>
        }
      />
    )

  return (
    <Zone
      bare
      tone="butter"
      icon={<Megaphone size={20} strokeWidth={2.4} />}
      title={t('คำชวนที่น่าไปด้วย', 'Invites for you')}
      // Thai lines break between phrases only, so no word is left alone on the last line. Phones keep
      // the first two phrases (2 lines beside the pill, not 4); each card says who sees a "ฉันด้วย"
      note={
        <>
          <span className="[&:lang(th)]:whitespace-nowrap">{t('จากคนที่ถูกคอกับเรา', 'From people you click with,')}</span>{' '}
          <span className="[&:lang(th)]:whitespace-nowrap">{t('เรื่องที่เราชอบขึ้นก่อน', 'your interests first.')}</span>
          <span className="max-sm:hidden">
            {' '}
            <span className="[&:lang(th)]:whitespace-nowrap">{t('กด "ฉันด้วย"', 'Tap "Me too!"')}</span>{' '}
            <span className="[&:lang(th)]:whitespace-nowrap">{t('แล้วเจ้าของโพสต์จะเห็น', 'and the poster sees it')}</span>
          </span>
        </>
      }
      action={
        <Link to="/app/people/invites/compose" className={zoneAction}>
          <Plus size={16} strokeWidth={2.6} aria-hidden />
          <span className="max-[359px]:sr-only">{t('ชวนเล่น', 'Invite')}</span>
        </Link>
      }
      className="mt-4"
    >
      <ShowMore
        items={board}
        initial={5}
        getKey={({ intent }) => intent.id}
        render={({ intent, poster, match }) => <InviteCard intent={intent} poster={poster} match={match} />}
        listClassName="grid gap-3 md:grid-cols-2 md:[&>li:last-child:nth-child(odd)]:col-span-2"
      />
    </Zone>
  )
}

// ---------- shared ----------

/** A warm empty state with exactly one next step. */
function EmptyState({ color, face, title, text, action }: { color: MochiColor; face: MochiFace; title: string; text: string; action: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring.soft}
      className="card mt-4 flex flex-col items-center gap-3 px-6 py-8 text-center"
    >
      <motion.span initial={reduce ? false : { scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...spring.bouncy, delay: 0.12 }}>
        <Avatar color={color} size={96} face={face} />
      </motion.span>
      <h2 className="font-display text-xl font-semibold text-balance">{title}</h2>
      <p className="max-w-sm text-ink-soft">{text}</p>
      <div className="mt-1 flex w-full justify-center">{action}</div>
    </motion.div>
  )
}
