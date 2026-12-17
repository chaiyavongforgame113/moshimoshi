import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui'
import { useServerFeatures } from '@/data/hooks'
import { t } from '@/lib/i18n'
import { useMoshi } from '@/lib/store'
import { ProfileHero } from '@/pages/people/profile/ProfileHero'
import { ColorSwatches } from './ColorSwatches'
import type { EditKind } from './EditSheets'

/**
 * The top of my profile, on the page itself (no card): the 3D mochi, a white pill of colour
 * swatches under it, the name-and-intro bubble, then one full-width edit button.
 */
export function MeHero({ onEdit }: { onEdit: (kind: EditKind) => void }) {
  const me = useMoshi((s) => s.me)
  const updateMe = useMoshi((s) => s.updateMe)
  const lifeOn = useServerFeatures().lifeStages

  return (
    <div>
      <ProfileHero
        user={me}
        owner={{
          editLife: lifeOn ? () => onEdit('life') : undefined,
          // tucked just under the mochi's box (never over it: anything opaque there hides the 3D);
          // seven in one row fit 44px cells only from 360px (the hero's left column is 20rem from md),
          // so under 360px the seven sit 4 + 3 on a rounded card, inside the page padding
          avatarControls: (
            <div className="relative mx-auto w-full max-w-[21.5rem] rounded-full bg-white px-1 ring-1 ring-line/70 shadow-[var(--shadow-clay)] max-[359px]:rounded-[1.75rem] max-[359px]:px-2 max-[359px]:py-1">
              <ColorSwatches
                value={me.color}
                onChange={(color) => updateMe({ color })}
                legend={t('เปลี่ยนสีโมชิ', "Change Mochi's color")}
                size={28}
                cell="basis-[calc(100%/7)] max-[359px]:basis-1/4"
              />
            </div>
          ),
        }}
        // the hero's actions row: under the intro on phones, beside the mochi from md (no gap under the bubble)
        actions={
          <Button variant="secondary" icon={<Pencil size={18} strokeWidth={2.4} aria-hidden />} onClick={() => onEdit('basics')} className="w-full md:w-auto">
            {t('แก้ไขชื่อ แนะนำตัว และสี', 'Edit name, intro and color')}
          </Button>
        }
      />
    </div>
  )
}
