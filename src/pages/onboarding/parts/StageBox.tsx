import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { MochiStage, View3D, type MochiAccessory, type MochiExpression } from '@/components/three'
import { t } from '@/lib/i18n'
import { spring } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import { ACCESSORY_LABEL, COLOR_LABEL, FACE_LABEL } from '../options'
import { StageFx } from './Fx'
import { NameTag } from './NameTag'

/** the smallest stage worth showing (px): below it the mochi steps aside on screens that can do without it */
export const STAGE_MIN = 80

interface StageBoxProps {
  color: MochiColor
  expression: MochiExpression
  accessory: MochiAccessory
  name: string
  pulse: number
  /** its size: an explicit height ("h-60"), or a flex share of a column ("min-h-40 flex-1") */
  heightClass: string
  showName?: boolean
  /** a little speech bubble above the mochi (its reaction), floating so nothing below moves */
  say?: string | null
}

/**
 * The 3D mochi preview. The box stays transparent on purpose: the WebGL
 * canvas sits behind the DOM, so anything opaque here would hide it.
 */
export function StageBox({ color, expression, accessory, name, pulse, heightClass, showName = true, say }: StageBoxProps) {
  const reduce = useReducedMotion()
  const acc = accessory === 'none' ? '' : t(` ใส่${ACCESSORY_LABEL[accessory]}`, `, ${ACCESSORY_LABEL[accessory].toLowerCase()}`)
  return (
    // a size container: on a short phone the stage can be squeezed, and then the name tag and say bubble step aside for the mochi
    <div className={`relative flex flex-col [container-type:size] ${heightClass}`}>
      <View3D className="min-h-0 w-full flex-1" label={t(`โมชิของเรา สี${COLOR_LABEL[color]} หน้า${FACE_LABEL[expression]}${acc}`, `Your Mochi: ${COLOR_LABEL[color]}, ${FACE_LABEL[expression].toLowerCase()}${acc}`)}>
        <MochiStage color={color} expression={expression} accessory={accessory} />
      </View3D>
      <StageFx pulse={pulse} color={color} />
      {say !== undefined && (
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-1 flex justify-center px-2">
          <AnimatePresence mode="wait" initial={false}>
            {say && (
              <motion.p
                key={say}
                initial={reduce ? false : { opacity: 0, y: 8, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                transition={spring.bouncy}
                className="relative max-w-[88%] rounded-[1.25rem] bg-white px-3.5 py-1.5 text-center text-sm font-semibold text-ink shadow-[var(--shadow-clay)] [@container(max-height:7rem)]:sr-only"
              >
                {say}
                <span className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 rounded-[3px] bg-white" aria-hidden />
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}
      {showName && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center [@container(max-height:7rem)]:hidden">
          <NameTag name={name} />
        </div>
      )}
    </div>
  )
}
