import type { CSSProperties } from 'react'
import { MOCHI } from '@/lib/colors'
import type { MochiColor } from '@/lib/types'

/** style for a `.zone-icon` bubble that takes its own tone instead of its zone's (MASTER §7.2) */
export const toneVars = (tone: MochiColor) =>
  ({ '--zone': MOCHI[tone].base, '--zone-ink': MOCHI[tone].ink, '--zone-shade': MOCHI[tone].shade }) as CSSProperties
