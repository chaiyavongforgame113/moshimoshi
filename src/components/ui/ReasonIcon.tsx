import { ArrowLeftRight, Clock3, DoorOpen, Gem, MessageCircleHeart, Repeat2, Search, Signpost, Sparkles, Tags } from 'lucide-react'
import type { MatchReasonKind } from '@/lib/types'

const MAP: Record<MatchReasonKind, { Icon: typeof Gem; bg: string }> = {
  rareTag: { Icon: Gem, bg: 'bg-lavender-light' },
  tag: { Icon: Tags, bg: 'bg-pink-light' },
  intent: { Icon: Search, bg: 'bg-butter-light' },
  swap: { Icon: Repeat2, bg: 'bg-sky-light' },
  prompt: { Icon: MessageCircleHeart, bg: 'bg-peach-light' },
  time: { Icon: Clock3, bg: 'bg-mint-light' },
  room: { Icon: DoorOpen, bg: 'bg-cream-3' },
  style: { Icon: Sparkles, bg: 'bg-butter-light' },
  quiz: { Icon: ArrowLeftRight, bg: 'bg-lavender-light' },
  lifeStage: { Icon: Signpost, bg: 'bg-sky-light' },
}

export function ReasonIcon({ kind, size = 16 }: { kind: MatchReasonKind; size?: number }) {
  const { Icon, bg } = MAP[kind]
  return (
    <span className={`mt-0.5 inline-flex shrink-0 items-center justify-center rounded-full p-1 ${bg}`} aria-hidden>
      <Icon size={size - 4} strokeWidth={2.4} className="text-ink" />
    </span>
  )
}
