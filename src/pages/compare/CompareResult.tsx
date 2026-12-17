import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeftRight, Heart, MessageCircle, MessageCircleHeart, Sparkles, Sprout } from 'lucide-react'
import { useMemo } from 'react'
import { ButtonLink, Chip, ReasonIcon, ShowMore, SignalMeter, TagChip, Zone } from '@/components/ui'
import { useChats, useMyWaveAnswers, usePersonWaveAnswers, type CompareView } from '@/data/hooks'
import { displayName, t } from '@/lib/i18n'
import { MOCHI } from '@/lib/colors'
import { lifeStageIcon, lifeStageLabel } from '@/lib/lifeStages'
import { signalMeta } from '@/lib/matching'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { MochiColor, User } from '@/lib/types'
import { sideIcon, sideLabel } from '@/lib/waveQuiz'
import { chatToOpen } from '@/pages/chats/lib'
import { Side, WaveLine } from './parts'
import { useWaveOf } from './useMyWaveCard'

/**
 * The comparison (signed in, someone else's card): both mochis and waves, the signal level (bars +
 * words, never a number), why our waves match, interests and "จูนคลื่น" picks in common, shared
 * life stages, and one "ทักแชท" (the usual hello flow, or "ไปที่แชท" when we already talk).
 */
export function CompareResult({ view, person }: { view: CompareView; person: User }) {
  const me = useMoshi((s) => s.me)
  const myAnswers = useMyWaveAnswers()
  const theirAnswers = usePersonWaveAnswers(person.id)
  const mine = useWaveOf(me, myAnswers)
  const theirs = useWaveOf(person, theirAnswers)
  const chat = chatToOpen(useChats(), person.id)
  const name = displayName(person.name)
  const { match, quiz, sharedTags, sharedLifeStages } = view
  const meta = match ? signalMeta(match.level) : undefined
  const reasons = useMemo(() => [...(match?.reasons ?? [])].sort((a, b) => b.weight - a.weight).slice(0, 3), [match])

  // the two mochis' colours wash in from their own side; the card itself stays opaque
  const wash = {
    background: `radial-gradient(circle at 20% 0%, ${MOCHI[me.color].light} 0, transparent 55%), radial-gradient(circle at 80% 0%, ${MOCHI[person.color].light} 0, transparent 55%), var(--color-card)`,
  }
  // neighbouring zones never share a colour: with no shared interests between them, the quiz takes butter
  const quizTone: MochiColor = reasons.length && !sharedTags.length ? 'butter' : 'lavender'

  return (
    <div className="space-y-4">
      <section aria-labelledby="compare-hero" className="card relative overflow-hidden px-4 pt-5 pb-4 sm:px-8 sm:pt-7 sm:pb-6" style={wash}>
        <h2 id="compare-hero" className="sr-only">
          {t(`คลื่นของเรากับ ${name}`, `Your wave and ${name}'s`)}
        </h2>
        <div className="flex items-start justify-center gap-1 sm:gap-0">
          <Side user={me} name={t('เรา', 'You')} archetype={mine?.archetype} />
          {/* the wave reaches into the empty margins beside both mochis, stopping short of them at 320px too */}
          <WaveLine level={match?.level} className="-mx-2 mt-8 h-10 w-16 shrink-0 sm:-mx-6 sm:mt-10 sm:w-36" />
          <Side user={person} name={name} archetype={theirs?.archetype} to={`/app/people/${person.id}`} />
        </div>
        <div className="tile mt-4 flex min-h-[4.5rem] flex-col items-center justify-center gap-1 px-4 py-3 text-center" aria-live="polite">
          {match && meta ? (
            <>
              <SignalMeter level={match.level} size="lg" />
              <p className="max-w-sm text-sm text-ink-soft">{meta.hint}</p>
            </>
          ) : (
            <p role="status" className="text-sm text-ink-soft">
              {t('กำลังเทียบคลื่น…', 'Comparing waves…')}
            </p>
          )}
        </div>
        <ButtonLink
          to={chat ? `/app/chats/${chat.id}` : `/app/people/${person.id}?send=1`}
          block
          size="lg"
          className="mt-4 flex sm:mx-auto sm:w-fit sm:min-w-64 sm:px-10"
          icon={chat ? <MessageCircle size={20} aria-hidden /> : <MessageCircleHeart size={20} aria-hidden />}
          aria-label={chat ? t(`ไปที่แชทกับ ${name}`, `Go to your chat with ${name}`) : t(`ทักแชท ${name}`, `Say hi to ${name}`)}
        >
          {chat ? t('ไปที่แชท', 'Go to chat') : t('ทักแชท', 'Say hi')}
        </ButtonLink>
      </section>

      {reasons.length > 0 && (
        <Zone tone="lavender" icon={<Sparkles size={20} strokeWidth={2.4} />} title={t('ทำไมคลื่นเราตรงกัน', 'Why your waves match')}>
          <ul className="-my-2.5 divide-y divide-line/70">
            {reasons.map((r) => (
              <li key={`${r.kind}:${r.text}`} className="flex min-h-14 items-center gap-3 py-2.5 text-[15px] leading-snug text-ink">
                <ReasonIcon kind={r.kind} />
                <span className="min-w-0 break-words">{r.text}</span>
              </li>
            ))}
          </ul>
        </Zone>
      )}

      {sharedTags.length > 0 && (
        <Zone
          tone="pink"
          icon={<Heart size={20} strokeWidth={2.4} />}
          title={t('เรื่องที่ชอบเหมือนกัน', 'Interests you share')}
          note={t(`ตรงกัน ${sharedTags.length} เรื่อง`, `${sharedTags.length} in common`)}
        >
          <ShowMore
            items={sharedTags}
            initial={8}
            getKey={(s) => s.tag.id}
            render={(s) => <TagChip tag={s.tag} rare={s.rare} />}
            listClassName="flex flex-wrap gap-2"
            itemClassName="max-w-full"
            moreLabel={(n) => t(`ดูอีก ${n} อย่าง`, `Show ${n} more`)}
          />
        </Zone>
      )}

      <QuizZone quiz={quiz} name={name} tone={quizTone} />

      {sharedLifeStages.length > 0 && (
        <Zone
          tone="mint"
          icon={<Sprout size={20} strokeWidth={2.4} />}
          title={t('ช่วงชีวิตเดียวกัน', 'Same stage of life')}
          note={t('กำลังเจอเรื่องคล้ายๆ กัน คุยกันเข้าใจง่ายแน่', "You're going through similar things, so you'll get each other")}
        >
          <ul className="flex flex-wrap gap-2">
            {sharedLifeStages.map((v) => {
              const Icon = lifeStageIcon(v)
              return (
                <li key={v} className="max-w-full">
                  <Chip color="mint" size="lg" icon={<Icon size={16} strokeWidth={2.4} aria-hidden className="shrink-0" />}>
                    {lifeStageLabel(v)}
                  </Chip>
                </li>
              )
            })}
          </ul>
        </Zone>
      )}
    </div>
  )
}

/** "จูนคลื่น": the same look as the profile's QuizBlock (score tile + dots, then the picks we share as rows). */
function QuizZone({ quiz, name, tone }: { quiz: CompareView['quiz']; name: string; tone: MochiColor }) {
  const { same, common, agreed, mine, theirs } = quiz
  const icon = <ArrowLeftRight size={20} strokeWidth={2.4} />
  const title = t('จูนคลื่น', 'Wave tuning')
  const play = (
    <ButtonLink to="/app/tune" variant="soft" block className="mt-3 sm:w-auto" icon={<ArrowLeftRight size={18} aria-hidden />}>
      {t('ไปจูนคลื่น', 'Tune your wave')}
    </ButtonLink>
  )
  if (!mine)
    return (
      <Zone tone={tone} icon={icon} title={title}>
        <p className="text-[15px] text-ink">
          {t(`เล่นจูนคลื่นแบบนี้หรือแบบนั้น 8 ข้อ แล้วมาดูว่าตอบตรงกับ ${name} กี่ข้อ`, `Play 8 quick this-or-that picks, then see how many match ${name}'s`)}
        </p>
        {play}
      </Zone>
    )
  if (!theirs)
    return (
      <Zone tone={tone} icon={icon} title={title}>
        <p className="text-[15px] text-ink">
          {t(`${name} ยังไม่ได้เล่นจูนคลื่น พอเล่นแล้วจะเห็นตรงนี้เลยว่าตอบตรงกันกี่ข้อ`, `${name} hasn't played wave tuning yet. Once they do, you'll see how many picks match right here`)}
        </p>
      </Zone>
    )
  if (!common)
    return (
      <Zone tone={tone} icon={icon} title={title}>
        <p className="text-[15px] text-ink">
          {t('ยังไม่ได้ตอบข้อเดียวกันเลย ลองเล่นรอบอื่นเพิ่ม แล้วมาดูกันใหม่นะ', "You haven't answered the same questions yet. Play another round and check back")}
        </p>
        {play}
      </Zone>
    )
  return (
    <Zone tone={tone} icon={icon} title={title}>
      <div className="tile flex items-center justify-between gap-3 p-4">
        <p className="font-display text-xl leading-snug font-semibold text-ink">
          {t('จูนคลื่นตรงกัน ', 'Tuned alike: ')}
          <span className="tabular-nums">
            {same}/{common}
          </span>
          {t(' ข้อ', '')}
        </p>
        {common <= 16 && <Dots same={same} common={common} />}
      </div>
      {same > 0 ? (
        <>
          <h3 className="mt-4 mb-2 text-sm font-semibold text-ink-soft">{t('ข้อที่เลือกเหมือนกันทั้งคู่', 'Picks you both made')}</h3>
          <ShowMore
            items={agreed}
            initial={6}
            getKey={(a) => a.question.id}
            listClassName="-my-2.5 divide-y divide-line/70 sm:my-0 sm:grid sm:grid-cols-2 sm:gap-x-4 sm:divide-y-0"
            moreLabel={(n) => t(`ดูอีก ${n} ข้อ`, `Show ${n} more`)}
            render={({ question, choice }) => (
              <div className="flex h-full min-h-14 items-center gap-3 py-2.5">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-[1rem] bg-[var(--zone-light)] text-xl">
                  {sideIcon(question.id, choice)}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold break-words text-ink">{sideLabel(question, choice)}</span>
                  <span className="block text-xs break-words text-ink-soft">
                    {t(`มากกว่า${sideLabel(question, choice === 0 ? 1 : 0)}`, `over ${sideLabel(question, choice === 0 ? 1 : 0)}`)}
                  </span>
                </span>
              </div>
            )}
          />
        </>
      ) : (
        <p className="mt-3 text-center text-[15px] text-ink-soft">
          {t('ตอบไม่เหมือนกันสักข้อ แบบนี้คุยสนุกแน่ มีเรื่องให้แลกมุมมองเพียบ', 'Not one pick in common, so you’ll have plenty of fun swapping takes')}
        </p>
      )}
    </Zone>
  )
}

/** One dot per question in common, filled where we agree (the score beside says it in words). */
function Dots({ same, common }: { same: number; common: number }) {
  const reduce = useReducedMotion()
  // up to 5 a row, rows as even as they can be (9 = 5/4, 13 = 5/5/3), so no dot is left alone
  const cols = Math.ceil(common / Math.ceil(common / 5))
  return (
    <span
      role="img"
      aria-label={t(`ตอบตรงกัน ${same} จาก ${common} ข้อ`, `${same} of ${common} picks match`)}
      className="grid shrink-0 gap-1.5"
      style={{ gridTemplateColumns: `repeat(${cols}, 0.75rem)` }}
    >
      {Array.from({ length: common }, (_, i) => (
        <motion.span
          key={i}
          aria-hidden
          initial={reduce ? false : { scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ ...spring.bouncy, delay: 0.1 + i * 0.05 }}
          className={`size-3 rounded-full ${i < same ? 'bg-[var(--zone)] shadow-[inset_0_-1.5px_0_rgb(59_38_34/0.15)]' : 'bg-cream-3'}`}
        />
      ))}
    </span>
  )
}
