import { MochiStage, View3D } from '@/components/three'
import { t } from '@/lib/i18n'
import { Route } from 'lucide-react'
import { SectionIntro, toneVars } from '../shared'
import { ChapterCard, CHAPTERS } from './chapters'

/** Reduced motion: no sticky journey, just the six chapters stacked with a calm mascot. */
export function StoryStatic() {
  return (
    <section id="story" aria-labelledby="story-title" className="relative scroll-mt-24 px-4 py-8 outline-none sm:px-6 sm:py-16 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionIntro
          id="story-title"
          eyebrow={t('ทำงานยังไง', 'How it works')}
          icon={<Route size={15} />}
          tone="peach"
          title={t('เริ่มจากเรื่องที่ชอบ แล้วค่อยๆ สนิทกัน', 'Start with what you love, then grow\u00A0close')}
        >
          {t(
            'ไม่ต้องปัดหา ไม่ต้องลุ้นหน้าตา แค่มีเรื่องที่ชอบตรงกันก็คุยกันได้ยาวๆ',
            'No swiping, no judging looks. Love the same thing and the chats just keep flowing.',
          )}
        </SectionIntro>
        <div className="mt-6 grid items-start gap-4 sm:mt-10 sm:gap-8 lg:grid-cols-[0.9fr_1.4fr]">
          <View3D className="h-64 w-full sm:h-72 lg:sticky lg:top-28 lg:h-[26rem]" label={t('น้องโมชิยิ้มทักทาย', 'Little Mochi smiling hello')}>
            <MochiStage interactive={false} deco={false} bubble={t('โมชิโมชิ~', 'Moshi moshi~')} />
          </View3D>
          <ol className="grid gap-4 sm:grid-cols-2">
            {CHAPTERS.map((c, i) => (
              <li key={c.key} className={`zone p-4 sm:p-5 ${c.key === 'call' ? 'sm:col-span-2' : ''}`} style={toneVars(c.color)}>
                <p className="flex items-center gap-2.5 font-display text-sm font-semibold text-ink-soft">
                  <span className="zone-icon" aria-hidden>
                    <c.Icon size={20} strokeWidth={2.4} />
                  </span>
                  {t(`บทที่ ${i + 1} · ${c.eyebrow}`, `Chapter ${i + 1} · ${c.eyebrow}`)}
                </p>
                <h3 className="mt-3 font-display text-xl leading-snug font-semibold">{c.title}</h3>
                <p className="mt-1 text-[15px] text-ink-soft">{c.line}</p>
                <div className="mt-4">
                  <ChapterCard chapter={c.key} flat />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
