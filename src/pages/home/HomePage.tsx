import { motion, useReducedMotion } from 'motion/react'
import { ChevronRight, Smartphone, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { InstallSheet } from '@/app/InstallSheet'
import { KineticText } from '@/components/motion'
import { Avatar, PageHeader } from '@/components/ui'
import { useDataReady } from '@/data/hooks'
import { useInstallPrompt } from '@/lib/hooks'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { closeFirstSteps } from '@/lib/progress'
import { useMoshi } from '@/lib/store'
import { Block, toneVars } from './Block'
import { EventNotifications } from './EventNotifications'
import { FIRST_STEPS_TOTAL, FirstSteps, useFirstSteps, type FirstStepsState } from './FirstSteps'
import { FirstStepsFollowUp } from './FirstStepsFollowUp'
import { greeting } from './greeting'
import { MochiCard } from './MochiCard'
import { NextStep, useNextStep, type Next } from './NextStep'
import { SoftSkeleton } from './Soft'

/** My Moshi: a mood check-in and one next step. */
export default function HomePage() {
  const onboarded = useMoshi((s) => s.onboarded)
  const name = useMoshi((s) => s.me.name)
  const color = useMoshi((s) => s.me.color)
  const g = useMemo(() => greeting(), [])
  const install = useInstallPrompt()
  const [installOpen, setInstallOpen] = useState(false)
  const reduce = useReducedMotion()
  // 'เรา' is the stored default display name (data, not UI text), so it stays Thai here
  const showName = onboarded && name && name !== 'เรา'

  const ready = useDataReady()
  const steps = useFirstSteps()
  const next = useNextStep(steps.myId)
  const showSteps = ready && !steps.stepsClosed && steps.done < FIRST_STEPS_TOTAL
  // the same test WhatsNext uses to hide itself: with nothing next, the mascot card takes the room
  const nextShown = !ready || showSteps || !!next

  return (
    // roomy on phones: the page is the screen's height, so the mascot card reaches down to the tab bar instead of leaving a bare band
    <div className={nextShown ? 'contents' : 'flex flex-col max-md:min-h-[calc(100dvh-var(--nav-space))]'}>
      <PageHeader
        title={
          <span className="inline-flex max-w-full items-center gap-2 align-bottom text-[1.375rem] max-[359px]:text-xl lg:text-3xl">
            <motion.span
              aria-hidden
              initial={reduce ? false : { rotate: -30, scale: 0.6, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ ...spring.bouncy, delay: 0.15 }}
              // the narrowest phones give its room to the greeting so it stays on one line
              className="zone-icon size-9 rounded-full max-[359px]:hidden lg:size-10"
              style={toneVars('butter')}
            >
              <g.Icon size={20} strokeWidth={2.4} />
            </motion.span>
            <KineticText className="min-w-0" text={`${g.hello}${showName ? t(` ${name}`, `, ${name}`) : ''}`} />
          </span>
        }
        subtitle={g.sub}
        action={
          <div className="flex shrink-0 items-center gap-2">
            <EventNotifications />
            {/* phones: the profile lives up here (the tab bar holds คลื่นเดียวกัน) */}
            <Link
              to="/app/me"
              aria-label={t('โปรไฟล์ของเรา', 'My profile')}
              className="inline-flex size-11 items-center justify-center rounded-full bg-white shadow-[var(--shadow-clay)] ring-1 ring-line/70 transition-[scale] duration-150 ease-squish active:scale-90 lg:hidden"
            >
              <Avatar color={color} size={38} face="happy" />
            </Link>
          </div>
        }
      />

      <div className="flex flex-1 flex-col gap-4 md:gap-6">
        <MochiCard roomy={!nextShown} />
        <WhatsNext ready={ready} steps={steps} next={next} showSteps={showSteps} />
        {!install.installed && <InstallCard onOpen={() => setInstallOpen(true)} />}
      </div>

      <InstallSheet open={installOpen} onClose={() => setInstallOpen(false)} />
      {ready && onboarded && steps.myId && steps.done === FIRST_STEPS_TOTAL && (
        <FirstStepsFollowUp userId={steps.myId} open={!steps.followUpSeen && !installOpen} />
      )}
    </div>
  )
}

/** Home zone 2, "ทำอะไรต่อดี": the first steps until they're done (or hidden), then NextStep. */
function WhatsNext({ ready, steps, next, showSteps }: { ready: boolean; steps: FirstStepsState; next: Next | null; showSteps: boolean }) {
  const allDone = steps.done === FIRST_STEPS_TOTAL
  const { myId, stepsClosed } = steps

  useEffect(() => {
    if (ready && myId && allDone && !stepsClosed) closeFirstSteps(myId)
  }, [ready, myId, allDone, stepsClosed])

  if (ready && !showSteps && !next) return null

  return (
    <Block
      id="home-next"
      tone="mint"
      title={t('ทำอะไรต่อดี', "What's next")}
      note={showSteps ? t('ทำทีละขั้น เดี๋ยวโมชิติ๊กให้เอง', 'One at a time. Mochi ticks them off for you') : undefined}
      icon={<Sparkles size={20} strokeWidth={2.4} />}
    >
      {!ready ? <SoftSkeleton rows={1} /> : showSteps ? <FirstSteps steps={steps} /> : next && <NextStep next={next} userId={myId} />}
    </Block>
  )
}

/** Phones only: "put the app on your home screen", as a small card at the foot of the page. */
function InstallCard({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={spring.bouncy}
      className="card group flex w-full items-center gap-3 p-4 text-left lg:hidden"
    >
      <span className="zone-icon size-12 rounded-[1.125rem]" style={toneVars('sky')} aria-hidden>
        <Smartphone size={22} strokeWidth={2.4} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base leading-snug font-semibold text-ink">{t('ติดตั้งแอปไว้บนหน้าจอโฮม', 'Add the app to your home screen')}</span>
        <span className="mt-0.5 block text-xs text-ink-soft">{t('เปิดได้ในแตะเดียว เต็มจอ และได้แจ้งเตือนรอบคุย', 'One tap away, full screen, with session reminders')}</span>
      </span>
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-sky-light text-ink">
        <ChevronRight size={18} strokeWidth={2.6} />
      </span>
    </motion.button>
  )
}
