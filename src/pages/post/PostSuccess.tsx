import { motion } from 'motion/react'
import { ChevronLeft, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { MochiStage, View3D } from '@/components/three'
import { Button, ButtonLink } from '@/components/ui'
import { t } from '@/lib/i18n'
import { fadeUp, pop, stagger } from '@/lib/motion'
import type { Intent } from '@/lib/types'
import { useMatchesFor } from '@/pages/home/matches'
import { Celebrate } from './bits'
import { LikelyMatches } from './LikelyMatches'

/** After posting: Mochi cheers in a burst of confetti, then up to 3 people on this post's wavelength to invite, and a way back to the board. */
export function PostSuccess({ intent, onAgain }: { intent: Intent; onAgain: () => void }) {
  const mine = useMemo(() => [intent], [intent])
  const matches = useMatchesFor(mine)

  return (
    <motion.div variants={stagger(0.09)} initial="hidden" animate="show" className="mx-auto flex max-w-xl flex-col items-center text-center">
      <div className="relative w-full">
        <View3D className="mx-auto h-52 w-full max-w-sm sm:h-60" label={t('น้องโมชิดีใจที่โพสต์สำเร็จ', 'Little Mochi cheering for your new post')}>
          <MochiStage color="peach" expression="happy" accessory="bow" zoom={0.95} />
        </View3D>
        <Celebrate />
      </div>

      <motion.h2 variants={pop} className="mt-2 max-w-md font-display text-[1.75rem] leading-snug font-semibold text-balance text-ink sm:text-4xl" role="status">
        {/* phrases stay whole when it wraps (balance alone split คำ|ชวน and รอ|อยู่) */}
        {t('ชวนแล้ว!', 'Done!')} <span className="inline-block">{t('ส่งคำชวนออกไปแล้วนะ', "Your invite's out there")}</span>
      </motion.h2>
      <motion.p variants={fadeUp} className="mt-1.5 max-w-md text-balance text-ink-soft">
        {matches.length ? (
          <>
            <span className="inline-block">{t('มีคนที่คลื่นตรงกับเรื่องนี้รออยู่', 'Some people on this wavelength are around.')}</span>{' '}
            <span className="inline-block">{t('ลองชวนมาเล่นด้วยกันเลย', 'Invite them to join in')}</span>
          </>
        ) : (
          t('เพื่อนๆ ที่คลื่นตรงกันจะเห็นโพสต์นี้ ถ้ามีใครตรงโมชิจะบอกทันที', "People on your wavelength will see this post. Mochi will tell you the moment someone matches")
        )}
      </motion.p>

      <motion.div variants={fadeUp} className="w-full">
        <LikelyMatches intent={intent} matches={matches} />
      </motion.div>

      <motion.div variants={fadeUp} className="mt-4 grid w-full gap-2.5 sm:grid-cols-2">
        <ButtonLink to="/app/people?tab=invites" size="lg" block variant={matches.length ? 'secondary' : 'primary'} icon={<ChevronLeft size={20} aria-hidden />}>
          {t('กลับไปดูคำชวน', 'Back to invites')}
        </ButtonLink>
        <Button size="lg" block variant="soft" icon={<Plus size={20} aria-hidden />} onClick={onAgain}>
          {t('ชวนเล่นอีกเรื่อง', 'Start another invite')}
        </Button>
      </motion.div>
    </motion.div>
  )
}
