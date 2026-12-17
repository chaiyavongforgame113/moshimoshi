import { motion } from 'motion/react'
import { HeartHandshake, MessageCircleHeart, ShieldCheck, Users } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { MochiExpression } from '@/components/three'
import { Zone } from '@/components/ui'
import { MOCHI } from '@/lib/colors'
import { L, loc, t } from '@/lib/i18n'
import { fadeUp, stagger } from '@/lib/motion'
import type { MochiColor } from '@/lib/types'
import type { StepProps } from '../model'
import { useRoom } from '../parts/hooks'
import { STAGE_MIN, StageBox } from '../parts/StageBox'

type Rule = { Icon: typeof Users; text: string; tone: MochiColor }

const RULES: Rule[] = [
  loc<Rule>({ Icon: Users, text: L('มาหาเพื่อน ไม่ได้มาหาแฟน', 'Here for friends, not dates'), tone: 'mint' }),
  loc<Rule>({ Icon: MessageCircleHeart, text: L('คุยกันอย่างใจดี ไม่ตัดสินกัน', 'Chat kindly, no judging'), tone: 'pink' }),
  loc<Rule>({ Icon: ShieldCheck, text: L('ค่อยๆ รู้จักกัน ไม่รีบขอช่องทางติดต่อ', 'Take it slow, no rushing to swap contacts'), tone: 'sky' }),
]

/** an icon bubble in a tone of its own (MASTER §7.2, outside the zone's tone) */
const bubble = (tone: MochiColor) =>
  ({ '--zone': MOCHI[tone].base, '--zone-ink': MOCHI[tone].ink, '--zone-shade': MOCHI[tone].shade }) as CSSProperties

/**
 * 2 · three soft rules, then one tap on "ตกลง". On phones the 3D mochi takes the room left above them; on a
 * short phone there's none, so it steps aside (`onRoom` tells the page, and the bubble gets its little mochi back).
 */
export function StepRules({ draft, desktop, expression, pulse, onRoom }: StepProps & { expression: MochiExpression; pulse: number; onRoom: (fits: boolean) => void }) {
  const [slot, fits] = useRoom<HTMLDivElement>(STAGE_MIN + 16, onRoom) // + its 16px gap
  return (
    <div className="flex flex-1 flex-col">
      {!desktop && (
        <motion.div ref={slot} variants={fadeUp} className="flex min-h-0 flex-1 flex-col justify-center">
          {fits && <StageBox color={draft.color} expression={expression} accessory={draft.accessory} name={draft.name} pulse={pulse} heightClass="mb-4 min-h-0 flex-1 max-h-[17rem]" showName={false} />}
        </motion.div>
      )}
      <motion.div variants={fadeUp} className="shrink-0">
        <Zone tone="mint" icon={<HeartHandshake size={20} strokeWidth={2.4} />} title={t('ที่นี่เราตกลงกันว่า…', 'Around here, we…')}>
          <motion.ul variants={stagger(0.08, 0.15)} initial="hidden" animate="show" className="space-y-2">
            {RULES.map(({ Icon, text, tone }) => (
              <motion.li key={text} variants={fadeUp} className="tile flex min-h-14 items-center gap-3 px-3 py-2 text-[15px] leading-snug text-ink">
                <span className="zone-icon" style={bubble(tone)} aria-hidden>
                  <Icon size={20} strokeWidth={2.3} />
                </span>
                <span className="min-w-0 text-balance">{text}</span>
              </motion.li>
            ))}
          </motion.ul>
        </Zone>
      </motion.div>
    </div>
  )
}
