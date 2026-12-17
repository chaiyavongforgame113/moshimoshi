import { motion } from 'motion/react'
import { MessagesSquare } from 'lucide-react'
import { useRooms } from '@/data/hooks'
import { tagOf } from '@/data/tags'
import { CATEGORY_COLOR } from '@/lib/colors'
import { t } from '@/lib/i18n'
import { fadeUp } from '@/lib/motion'
import { useMoshi } from '@/lib/store'
import { suggestedIntent, type StepProps } from '../model'
import { CATEGORY_ICON } from '../options'
import { ChoiceGrid, type Choice } from '../parts/ChoiceGrid'
import { PostPreview } from '../parts/PostPreview'

/**
 * 6 (continued) · "คุยเรื่อง…": which of their interests, and the post it makes (editable right here;
 * words they typed stay when they switch topic, with a way back to Mochi's line).
 */
export function StepTopic({ draft, update }: StepProps) {
  const province = useMoshi((s) => s.me.province)
  const rooms = useRooms()
  const topic = suggestedIntent(draft, province, rooms)?.tagId
  // loved ones first: they're the likeliest pick
  const ordered = [...draft.loves.filter((id) => draft.tags.includes(id)), ...draft.tags.filter((id) => !draft.loves.includes(id))]
  // each topic in its group's colour and icon (one they typed themselves gets a chat bubble)
  const choices: Choice[] = ordered.map((id) => {
    const tag = tagOf(id)
    const Icon = tag ? CATEGORY_ICON[tag.category] : MessagesSquare
    return { value: id, label: tag?.label ?? id, icon: <Icon size={19} strokeWidth={2.3} />, color: tag ? CATEGORY_COLOR[tag.category] : 'pink' }
  })

  return (
    <div className="flex flex-1 flex-col gap-4">
      <ChoiceGrid
        label={t('หัวข้อที่อยากคุย', 'Topic to talk about')}
        choices={choices}
        selected={topic ? [topic] : []}
        onToggle={(id) => update({ intentTag: id })}
        color="pink"
      />

      <motion.div variants={fadeUp}>
        <PostPreview draft={draft} update={update} province={province} rooms={rooms} />
      </motion.div>
    </div>
  )
}
