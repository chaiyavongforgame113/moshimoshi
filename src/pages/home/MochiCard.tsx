import { motion, useReducedMotion } from 'motion/react'
import { Heart, MessageCircleHeart } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { MochiStage, View3D } from '@/components/three'
import { zoneAction } from '@/components/ui'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import type { Mood } from '@/lib/types'
import { Block } from './Block'
import { MochiChat } from './mochi/MochiChat'
import { MoodChip } from './MoodChip'
import { MOOD_BY_KEY, MOODS } from './moods'

/**
 * Home zone 1: the 3D mascot asks "วันนี้เป็นไงบ้าง?" and five mood chips answer it.
 * A chip starts the mood conversation inside the card. The header button can reopen it.
 * The zone's tray stays see-through while the mascot shows: the 3D canvas sits behind the
 * page, so anything opaque over the mascot's box would hide it. The chat has no 3D, so the
 * card turns solid while it is open. `roomy`: nothing else is on the page above the fold, so the
 * mascot stands tall in the middle instead of beside its bubble, and on phones the card grows to
 * the bottom of the screen (HomePage gives the page the screen's height), the mascot (or, with the
 * chat open, the chat window) taking the room.
 */
export function MochiCard({ roomy = false }: { roomy?: boolean }) {
  const mood = useMoshi((s) => s.mood)
  const setMood = useMoshi((s) => s.setMood)
  const [chat, setChat] = useState<{ mood: Mood | null } | null>(null)
  const chatId = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const def = mood ? MOOD_BY_KEY[mood] : undefined
  // phones: each layer down to the mascot's box (or the chat window) grows into the free height
  const grow = roomy ? 'max-md:flex max-md:flex-1 max-md:flex-col' : ''

  const openChat = (m: Mood | null) => {
    if (m) setMood(m)
    setChat({ mood: m })
  }

  const closeChat = () => {
    setChat(null)
    toggle.current?.focus({ preventScroll: true })
  }

  return (
    <Block
      id="home-mochi"
      tone="peach"
      className={grow}
      zoneClassName={chat ? grow : `bg-transparent ${grow}`}
      bodyClassName={grow}
      title={t('น้องโมชิ', 'Little Mochi')}
      note={t('อยู่ตรงนี้ เล่าให้ฟังได้ทุกเรื่องเลย', "Right here, ready to listen")}
      icon={<Heart size={20} strokeWidth={2.4} />}
      action={
        <button
          ref={toggle}
          type="button"
          aria-expanded={!!chat}
          aria-controls={chat ? chatId : undefined}
          onClick={chat ? closeChat : () => openChat(null)}
          className={zoneAction}
        >
          <MessageCircleHeart size={18} strokeWidth={2.4} aria-hidden />
          <span className="max-[400px]:sr-only">
            {chat ? t('พับแชท', 'Hide chat') : t('คุยกับโมชิ', 'Chat with Mochi')}
          </span>
        </button>
      }
    >
      {chat ? (
        <MochiChat id={chatId} onClose={closeChat} initialMood={chat.mood} fill={roomy} />
      ) : (
        <div
          className={
            roomy
              ? 'flex flex-col items-center gap-4 max-md:flex-1 max-md:justify-center'
              : 'grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-x-2 gap-y-3 max-[359px]:grid-cols-[6rem_minmax(0,1fr)] sm:mx-auto sm:max-w-xl sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-4'
          }
        >
          <View3D
            className={roomy ? 'max-h-96 min-h-48 w-full flex-1 sm:min-h-56' : 'h-28 w-full sm:row-span-2 sm:h-44'}
            label={t('น้องโมชิ มาสคอตของ moshimoshi กำลังทักทาย', "Little Mochi, moshimoshi's mascot, saying hi")}
          >
            <MochiStage
              color="peach"
              expression={def?.expression ?? 'talk'}
              accessory={def?.accessory ?? 'none'}
              zoom={0.9}
              deco={false}
            />
          </View3D>

          <AskBubble roomy={roomy} />

          <div
            role="group"
            aria-label={t('ความรู้สึกวันนี้', "Today's mood")}
            className={`-mx-1.5 grid grid-cols-5 items-start gap-1 sm:mx-0 sm:gap-2 ${roomy ? 'self-stretch sm:mx-auto sm:w-full sm:max-w-sm' : 'col-span-2 sm:col-span-1 sm:col-start-2 sm:max-w-sm'}`}
          >
            {MOODS.map((m) => (
              <MoodChip key={m.key} mood={m.key} on={mood === m.key} onPick={() => openChat(m.key)} />
            ))}
          </div>
        </div>
      )}
    </Block>
  )
}

/** The mascot's question, as an incoming chat bubble with its tail pointing at the mascot (beside it, or above when roomy). */
function AskBubble({ roomy }: { roomy: boolean }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.85, ...(roomy ? { y: -8 } : { x: -8 }) }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      transition={{ ...spring.bouncy, delay: 0.3 }}
      style={{ transformOrigin: roomy ? 'center top' : 'left center' }}
      // wider screens: the bubble hugs its words instead of stretching across the column
      className={`relative min-w-0 rounded-[1.5rem] bg-white py-3 shadow-[var(--shadow-clay)] ${roomy ? 'px-6 text-center' : 'px-4 max-[359px]:px-3.5 sm:justify-self-start'}`}
    >
      <span
        aria-hidden
        className={`absolute size-4 rotate-45 rounded-[4px] bg-white ${roomy ? '-top-1.5 left-1/2 -translate-x-1/2' : 'top-1/2 -left-1.5 -translate-y-1/2'}`}
      />
      <p className="relative font-display text-lg leading-snug font-semibold text-ink max-[359px]:text-base sm:text-xl">{t('วันนี้เป็นไงบ้าง?', 'How are you today?')}</p>
      <p className="relative mt-0.5 text-sm leading-snug text-balance text-ink-soft">{t('แตะเลือกได้เลย แล้วมาคุยกันนะ', "Tap one and let's talk")}</p>
    </motion.div>
  )
}
