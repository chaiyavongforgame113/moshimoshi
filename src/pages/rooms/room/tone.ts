import type { CSSProperties } from 'react'
import { MOCHI } from '@/lib/colors'
import type { MochiColor } from '@/lib/types'

/** The zone variables (MASTER §7.2) for a `.zone`, `.zone-icon` or `.tile` outside the Zone component. */
export const toneVars = (tone: MochiColor) =>
  ({ '--zone': MOCHI[tone].base, '--zone-shade': MOCHI[tone].shade, '--zone-light': MOCHI[tone].light, '--zone-ink': MOCHI[tone].ink }) as CSSProperties
