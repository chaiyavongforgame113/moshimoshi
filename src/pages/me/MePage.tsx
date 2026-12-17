import { Pencil } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { KineticText, Reveal } from '@/components/motion'
import { IconButton, PageHeader } from '@/components/ui'
import { useDataMode, useDataReady, useServerFeatures } from '@/data/hooks'
import { t } from '@/lib/i18n'
import { useMoshi } from '@/lib/store'
import { useMyWaveCard } from '@/pages/compare/useMyWaveCard'
import { WaveCardEntry } from '@/pages/compare/WaveCardEntry'
import { AboutBlock } from '@/pages/people/profile/ProfileSections'
import { PageSkeleton } from '@/pages/people/Skeleton'
import { Account } from './Account'
import { EditSheets, type EditKind } from './EditSheets'
import { MeHero } from './MeHero'
import { MyIntents, MyPrompts, MyRooms, MyTags } from './MySections'
import { Settings } from './Settings'
import { EDIT_KINDS } from './wave'
import { WaveClarity } from './WaveClarity'

const isEditKind = (v: string | null): v is EditKind => EDIT_KINDS.includes(v as EditKind)

export default function MePage() {
  // which edit sheet is open, and at which question; ?edit=tags&step=1 (from home or the People tab) opens one
  const [params, setParams] = useSearchParams()
  const [edit, setEdit] = useState<{ kind: EditKind; step: number } | null>(null)
  // open the linked sheet, then drop the link so Back or a reload doesn't open it again
  useEffect(() => {
    const kind = params.get('edit')
    if (kind === null) return
    if (isEditKind(kind)) setEdit({ kind, step: Math.max(0, Number(params.get('step')) || 0) })
    setParams(
      (p) => {
        p.delete('edit')
        p.delete('step')
        return p
      },
      { replace: true },
    )
  }, [params, setParams])
  const open = useCallback((kind: EditKind, step = 0) => setEdit({ kind, step }), [])
  const closeEdit = useCallback(() => setEdit(null), [])
  const live = useDataMode() === 'live'
  // a shared card's link opens signed out only once wave_card_preview is on the server
  const waveCards = useServerFeatures().waveCard
  // the wave card's zone takes my archetype's tone, so its neighbours step aside when they share it (MASTER §2)
  const archetypeTone = useMyWaveCard().wave.archetype.tone
  const waveTone = waveCards ? archetypeTone : undefined
  const ready = useDataReady()
  const me = useMoshi((s) => s.me)
  if (!ready) return <PageSkeleton label={t('กำลังโหลดโปรไฟล์ของเรา…', 'Loading your profile…')} />
  // order: who I am (hero), what to add next, then how I chat, my stories, interests, rooms and
  // invites, and last the account and settings lists
  return (
    <div>
      <PageHeader
        title={<KineticText text={t('โปรไฟล์ของเรา', 'My profile')} />}
        subtitle={t('เพื่อนๆ จะเห็นหน้าของเราแบบนี้', 'This is how friends see you')}
        action={
          <IconButton label={t('แก้ไขโปรไฟล์', 'Edit profile')} onClick={() => open('basics')}>
            <Pencil size={18} strokeWidth={2.4} />
          </IconButton>
        }
      />
      <MeHero onEdit={open} />
      <Reveal>
        <WaveClarity onEdit={open} />
      </Reveal>
      <Reveal>
        <AboutBlock user={me} edits={{ style: () => open('style'), online: () => open('online') }} />
      </Reveal>
      <Reveal>
        <MyPrompts onEdit={() => open('stories')} />
      </Reveal>
      <Reveal>
        <MyTags onEdit={() => open('tags')} />
      </Reveal>
      <Reveal>
        <MyRooms />
      </Reveal>
      <Reveal>
        <MyIntents tone={waveTone === 'butter' ? 'peach' : 'butter'} />
      </Reveal>
      {waveCards && (
        <Reveal>
          <WaveCardEntry className="mt-4" />
        </Reveal>
      )}
      {live && (
        <Reveal>
          <Account tone={waveTone === 'peach' ? 'pink' : 'peach'} />
        </Reveal>
      )}
      <Reveal>
        <Settings />
      </Reveal>
      <EditSheets open={edit?.kind ?? null} step={edit?.step} onClose={closeEdit} />
    </div>
  )
}
