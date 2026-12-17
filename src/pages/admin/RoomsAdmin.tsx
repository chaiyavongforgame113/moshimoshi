// /admin/rooms: staff create, edit and delete rooms (public.rooms; policies in
// supabase/migrations/20261110000001_room_admin_photos_open_age.sql). Photo rights and hosts are set
// inside each room, on its members tab.
import { CalendarClock, CalendarPlus, Check, DoorOpen, ImagePlus, Info, Pencil, Plus, RotateCcw, Settings2, Star, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Avatar, Button, IconButton, PageHeader, RoomIcon, Sheet, ShowMore, Zone, zoneAction } from '@/components/ui'
import { useEvents, useRooms, useServerFeatures } from '@/data/hooks'
import { eventWhenLabel } from '@/lib/events'
import { t } from '@/lib/i18n'
import { useMoshi } from '@/lib/store'
import { db } from '@/lib/supabase'
import type { MochiColor, Room, Session } from '@/lib/types'
import { CreateEventSheet } from '@/pages/events/CreateEvent'
import { PhaseBadge } from '@/pages/events/EventCard'
import { eventPath, liveOrSoon, useEventsNow } from '@/pages/events/lib'
import { ManageEventSheet } from '@/pages/events/ManageEvent'
import { toneVars } from '@/pages/home/Block'
import { AdminRoomPerms } from '@/pages/rooms/room/roomPhotos'
import { HomeLink, StaffNav } from './StaffNav'

interface RoomRow {
  id: string
  name: string
  icon: string
  color: MochiColor
  tagline: string
  vibe: string
  tags: string[]
  prime_time: string
  is_lobby: boolean
  sort: number
}

const ICONS = ['Sofa', 'Coffee', 'Gamepad2', 'Music', 'Languages', 'HeartHandshake', 'Building2', 'Sparkles']
const COLORS: MochiColor[] = ['peach', 'butter', 'mint', 'lavender', 'sky', 'pink', 'cream']
const BLANK: RoomRow = { id: '', name: '', icon: 'Sofa', color: 'peach', tagline: '', vibe: '', tags: [], prime_time: '', is_lobby: false, sort: 0 }

const asRoom = (r: RoomRow) => ({ ...r, memberCount: 0, onlineCount: 0, primeTime: r.prime_time, hostIds: [] }) as Room
// MASTER §7.8: a pressed white well with a focus ring; one line is a pill, a textarea a softer box
const well =
  'w-full bg-white px-4 text-base text-ink ring-1 ring-line shadow-[inset_0_2px_4px_rgb(201_120_90/0.1)] outline-none placeholder:text-ink-faint focus-visible:ring-[3px] focus-visible:ring-focus'
const field = `${well} min-h-12 rounded-full py-2.5`

export function RoomsConsole() {
  const [rooms, setRooms] = useState<RoomRow[] | null>(null)
  const [error, setError] = useState(false)
  const [editing, setEditing] = useState<{ row: RoomRow; isNew: boolean } | null>(null)
  const [permsFor, setPermsFor] = useState<RoomRow | null>(null)

  const load = useCallback(() => {
    setError(false)
    void db()
      .from('rooms')
      .select('*')
      .order('sort')
      .order('name')
      .then(({ data, error: e }) => {
        if (e) setError(true)
        else setRooms((data ?? []) as unknown as RoomRow[])
      })
  }, [])
  useEffect(load, [load])

  const create = (
    <button
      type="button"
      onClick={() => setEditing({ row: { ...BLANK, sort: (rooms?.length ?? 0) + 1 }, isNew: true })}
      aria-haspopup="dialog"
      className={zoneAction}
    >
      <Plus size={16} strokeWidth={2.6} aria-hidden />
      {t('สร้างห้อง', 'New room')}
    </button>
  )

  return (
    <main className="relative z-10 mx-auto min-h-dvh max-w-4xl px-4 pb-12 lg:px-8">
      <PageHeader title={t('จัดการห้อง', 'Rooms')} subtitle={t('สร้าง แก้ไข และลบห้อง', 'Create, edit and delete rooms')} action={<HomeLink />} />
      <div className="flex flex-col gap-4">
        <StaffNav current="rooms" />
        {error && (
          <div role="alert" className="flex items-center gap-3 rounded-[1.25rem] bg-butter-light py-2 pr-2 pl-4 text-sm text-ink">
            <span className="min-w-0 flex-1">{t('โหลดรายชื่อห้องไม่สำเร็จ', "Couldn't load the rooms")}</span>
            <Button size="sm" variant="secondary" icon={<RotateCcw size={16} aria-hidden />} onClick={load}>
              {t('ลองใหม่', 'Retry')}
            </Button>
          </div>
        )}
        <EventsConsole />
        <Zone
          bare
          tone="mint"
          icon={<DoorOpen size={20} strokeWidth={2.4} />}
          title={t('ห้องทั้งหมด', 'All rooms')}
          note={t('สิทธิ์ส่งรูปตั้งในแท็บสมาชิกของแต่ละห้อง', "Photo rights are set on each room's members tab")}
          action={create}
        >
          {!rooms && !error ? (
            <div role="status" className="grid gap-3 md:grid-cols-2">
              <span className="sr-only">{t('กำลังโหลด…', 'Loading…')}</span>
              {[0, 1, 2].map((i) => (
                <div key={i} aria-hidden className="card h-44 motion-safe:animate-pulse" />
              ))}
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {rooms?.map((r) => (
                <RoomCard key={r.id} r={r} onPerms={() => setPermsFor(r)} onEdit={() => setEditing({ row: { ...r }, isNew: false })} />
              ))}
            </ul>
          )}
          {/* the icon flows with the text, so a wrapped line stays centred with it */}
          <p className="mt-4 text-center text-sm text-ink-soft">
            <Info size={16} aria-hidden className="mr-1.5 inline-block align-[-3px]" />
            {t('ห้องที่สร้างหรือแก้ไขจะขึ้นให้ทุกคนเห็นเมื่อเปิดแอปใหม่', 'People see new or edited rooms the next time they open the app')}
          </p>
        </Zone>
      </div>
      <Sheet open={!!permsFor} onClose={() => setPermsFor(null)} title={permsFor ? t(`สิทธิ์ใน${permsFor.name}`, `Rights in ${permsFor.name}`) : ''} width={560}>
        {permsFor && <AdminRoomPerms roomId={permsFor.id} />}
      </Sheet>
      <RoomSheet
        editing={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null)
          load()
        }}
      />
    </main>
  )
}

// three equal tools under a room: open it, its photo rights, edit it
const tool =
  'tile flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 px-1.5 py-2 text-center font-display text-xs leading-tight font-semibold text-ink transition-[scale] duration-150 ease-squish active:scale-95'

/** A room as a card in its own colour: who it is up top, its three tools below. */
function RoomCard({ r, onPerms, onEdit }: { r: RoomRow; onPerms: () => void; onEdit: () => void }) {
  return (
    <li className="card flex h-full flex-col gap-3 p-4 md:last:odd:col-span-2 md:last:odd:mx-auto md:last:odd:w-[calc(50%-0.375rem)]" style={toneVars(r.color)}>
      <div className="flex items-center gap-3">
        <RoomIcon room={asRoom(r)} size={48} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink">{r.name}</p>
          <p className="truncate text-xs text-ink-soft">{r.id}</p>
        </div>
        {r.is_lobby && (
          <span className="inline-flex min-h-7 shrink-0 items-center gap-1 rounded-full bg-butter-light px-2.5 text-xs font-semibold text-ink">
            <Star size={13} strokeWidth={2.6} aria-hidden className="text-coral-deep" />
            {t('ห้องหลัก', 'Lobby')}
          </span>
        )}
      </div>
      <p className="line-clamp-2 text-sm text-ink-soft">{r.tagline || t('(ยังไม่มีคำโปรย)', '(no tagline)')}</p>
      <div className="mt-auto grid grid-cols-3 gap-2">
        <Link to={`/app/rooms/${r.id}`} className={tool}>
          <DoorOpen size={18} strokeWidth={2.4} aria-hidden />
          {t('เปิดห้อง', 'Open')}
        </Link>
        <button type="button" onClick={onPerms} aria-haspopup="dialog" className={tool}>
          <ImagePlus size={18} strokeWidth={2.4} aria-hidden />
          {t('สิทธิ์ส่งรูป', 'Photo rights')}
        </button>
        <button type="button" onClick={onEdit} aria-haspopup="dialog" className={tool}>
          <Pencil size={18} strokeWidth={2.4} aria-hidden />
          {t('แก้ไข', 'Edit')}
        </button>
      </div>
    </li>
  )
}

function RoomSheet({ editing, onClose, onSaved }: { editing: { row: RoomRow; isNew: boolean } | null; onClose: () => void; onSaved: () => void }) {
  return (
    <Sheet open={!!editing} onClose={onClose} title={editing?.isNew ? t('สร้างห้องใหม่', 'New room') : t('แก้ไขห้อง', 'Edit room')} width={560}>
      {editing && <RoomForm key={editing.row.id || 'new'} initial={editing.row} isNew={editing.isNew} onSaved={onSaved} />}
    </Sheet>
  )
}

function RoomForm({ initial, isNew, onSaved }: { initial: RoomRow; isNew: boolean; onSaved: () => void }) {
  const [r, setR] = useState(initial)
  const [tags, setTags] = useState(initial.tags.join(', '))
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const up = (patch: Partial<RoomRow>) => setR((x) => ({ ...x, ...patch }))
  const idOk = /^[a-z0-9-]{1,40}$/.test(r.id)

  const save = async () => {
    if (!r.name.trim()) return setProblem(t('ใส่ชื่อห้องก่อนนะ', 'Add a room name first'))
    if (isNew && !idOk) return setProblem(t('รหัสห้องใช้ได้แค่ a-z 0-9 และ - (ไม่เกิน 40 ตัว)', 'Room id: a-z, 0-9 and - only (up to 40)'))
    setBusy(true)
    setProblem(null)
    const row = {
      name: r.name.trim().slice(0, 60),
      icon: r.icon,
      color: r.color,
      tagline: r.tagline.trim(),
      vibe: r.vibe.trim(),
      tags: tags.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12),
      prime_time: r.prime_time.trim(),
      sort: Number(r.sort) || 0,
    }
    const res = isNew ? await db().from('rooms').insert({ id: r.id, ...row } as never) : await db().from('rooms').update(row as never).eq('id', r.id)
    setBusy(false)
    if (res.error) {
      console.warn('[moshi] save room', res.error)
      setProblem(res.error.code === '23505' ? t('มีห้องที่ใช้รหัสนี้แล้ว', 'A room with this id already exists') : t('บันทึกไม่สำเร็จ ลองใหม่อีกทีนะ', "Couldn't save. Try again"))
    } else onSaved()
  }

  const remove = async () => {
    setBusy(true)
    setProblem(null)
    const res = await db().from('rooms').delete().eq('id', r.id)
    setBusy(false)
    if (res.error) {
      console.warn('[moshi] delete room', res.error)
      setProblem(t('ลบไม่สำเร็จ ลองใหม่อีกทีนะ', "Couldn't delete. Try again"))
    } else onSaved()
  }

  const label = 'mb-1.5 block text-sm font-semibold text-ink'
  return (
    <div className="space-y-4 pb-3">
      {/* how the room will look, as it's typed */}
      <div className="tile flex items-center gap-3 p-3" style={toneVars(r.color)} aria-hidden>
        <RoomIcon room={asRoom(r)} size={52} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[1.0625rem] leading-snug font-semibold text-ink">{r.name || t('ชื่อห้อง', 'Name')}</p>
          <p className="truncate text-sm text-ink-soft">{r.tagline || t('(ยังไม่มีคำโปรย)', '(no tagline)')}</p>
        </div>
      </div>
      {isNew && (
        <label className="block">
          <span className={label}>{t('รหัสห้อง (ใช้ในลิงก์ เปลี่ยนทีหลังไม่ได้)', "Room id (used in links, can't change later)")}</span>
          <input className={field} value={r.id} placeholder="anime-night" onChange={(e) => up({ id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40) })} />
        </label>
      )}
      <label className="block">
        <span className={label}>{t('ชื่อห้อง', 'Name')}</span>
        <input className={field} value={r.name} maxLength={60} onChange={(e) => up({ name: e.target.value })} />
      </label>
      <label className="block">
        <span className={label}>{t('คำโปรยสั้นๆ', 'Tagline')}</span>
        <input className={field} value={r.tagline} maxLength={120} onChange={(e) => up({ tagline: e.target.value })} />
      </label>
      <label className="block">
        <span className={label}>{t('บรรยากาศห้อง', 'About the room')}</span>
        <textarea className={`${well} min-h-24 resize-y rounded-[1.25rem] py-3`} value={r.vibe} maxLength={600} onChange={(e) => up({ vibe: e.target.value })} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={label}>{t('ไอคอน', 'Icon')}</span>
          <select className={field} value={r.icon} onChange={(e) => up({ icon: e.target.value })}>
            {ICONS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={label}>{t('สี', 'Colour')}</span>
          <select className={field} value={r.color} onChange={(e) => up({ color: e.target.value as MochiColor })}>
            {COLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className={label}>{t('แท็กเรื่องที่ชอบ (คั่นด้วย ,)', 'Interest tags (comma separated)')}</span>
        <input className={field} value={tags} placeholder="anime, manga" onChange={(e) => setTags(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={label}>{t('ช่วงเวลาคึกคัก', 'Busy hours')}</span>
          <input className={field} value={r.prime_time} placeholder="20:00–23:00" onChange={(e) => up({ prime_time: e.target.value })} />
        </label>
        <label className="block">
          <span className={label}>{t('ลำดับ', 'Order')}</span>
          <input className={field} type="number" value={r.sort} onChange={(e) => up({ sort: Number(e.target.value) })} />
        </label>
      </div>
      {problem && (
        <p role="alert" className="rounded-[1.25rem] bg-butter-light px-4 py-2.5 text-sm text-ink">
          {problem}
        </p>
      )}
      <Button size="lg" block icon={isNew ? <Plus size={18} aria-hidden /> : <Check size={18} aria-hidden />} onClick={() => void save()} disabled={busy}>
        {isNew ? t('สร้างห้อง', 'Create room') : t('บันทึก', 'Save')}
      </Button>
      {!isNew && (
        // the can't-undo part sits apart, under a line
        <div className="border-t border-line/70 pt-4">
          {r.is_lobby ? (
            <p className="text-center text-xs text-ink-soft">{t('ห้องหลักลบไม่ได้ เพราะคนใหม่ทุกคนเข้ามาที่นี่', "The lobby can't be deleted: every newcomer lands here")}</p>
          ) : (
            <Button
              variant={confirmDelete ? 'dark' : 'ghost'}
              block
              icon={<Trash2 size={16} aria-hidden className={confirmDelete ? '' : 'text-danger'} />}
              disabled={busy}
              onClick={() => (confirmDelete ? void remove() : setConfirmDelete(true))}
            >
              {confirmDelete ? t('ยืนยันลบห้องและข้อความทั้งหมด', 'Delete room and all messages') : t('ลบห้อง', 'Delete room')}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Staff: every room's open and upcoming events, with "จัดการ" (cancel, stop the weekly repeat) on
 * each, and "สร้างอีเวนต์" (the wizard asks which room).
 */
function EventsConsole() {
  const features = useServerFeatures()
  const events = useEvents()
  const rooms = useRooms()
  const now = useEventsNow(events)
  const list = useMemo(() => liveOrSoon(events, now), [events, now])
  const byId = useMemo(() => new Map(rooms.map((r) => [r.id, r])), [rooms])
  const notify = useMoshi((s) => s.notify)
  const [creating, setCreating] = useState(false)
  const [managing, setManaging] = useState<Session | null>(null)

  const create = (
    <button type="button" onClick={() => setCreating(true)} aria-haspopup="dialog" className={zoneAction}>
      <CalendarPlus size={16} strokeWidth={2.4} aria-hidden />
      <span className="max-[400px]:sr-only">{t('สร้างอีเวนต์', 'Create event')}</span>
    </button>
  )

  return (
    <Zone
      tone="lavender"
      icon={<CalendarClock size={20} strokeWidth={2.4} />}
      title={t('อีเวนต์', 'Events')}
      note={t('เปิดอยู่และกำลังจะเปิด ทุกห้อง', 'Open and coming up, in every room')}
      action={features.events && list.length > 0 ? create : undefined}
    >
      {!features.events ? (
        <p className="text-sm text-ink-soft">
          {t('อีเวนต์จะใช้ได้เมื่ออัปเดตฐานข้อมูล (migration อีเวนต์) แล้ว', 'Events switch on once the database has the events migration')}
        </p>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <Avatar color="lavender" size={72} face="sleepy" />
          <p className="max-w-xs text-ink-soft">{t('ยังไม่มีอีเวนต์ที่เปิดหรือกำลังจะเปิด', 'No events open or coming up')}</p>
          <Button icon={<CalendarPlus size={18} aria-hidden />} onClick={() => setCreating(true)}>
            {t('สร้างอีเวนต์แรก', 'Create the first event')}
          </Button>
        </div>
      ) : (
        <ShowMore
          items={list}
          initial={5}
          getKey={(s) => s.id}
          listClassName="space-y-2"
          moreLabel={(n) => t(`ดูอีเวนต์เพิ่ม (อีก ${n})`, `Show more events (${n} more)`)}
          render={(s) => {
            const room = byId.get(s.roomId)
            return (
              // phones: two rows (who/when, then status + tool) so nothing is squeezed; from sm one row
              <div className="tile p-3 sm:flex sm:items-center sm:gap-3">
                <div className="flex min-w-0 items-center gap-3 sm:flex-1">
                  {room ? (
                    <RoomIcon room={room} size={44} />
                  ) : (
                    <span className="zone-icon size-11" aria-hidden>
                      <CalendarClock size={20} strokeWidth={2.4} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <Link
                      to={eventPath(s.id)}
                      className="relative block font-display leading-snug font-semibold [overflow-wrap:anywhere] text-ink underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-[11px] hover:underline"
                    >
                      {s.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {room?.name ?? s.roomId} · {eventWhenLabel(s.startsAt, now)}
                      {s.repeatsWeekly ? t(' · ทุกสัปดาห์', ' · weekly') : ''}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2 sm:mt-0 sm:max-w-[50%] sm:shrink-0">
                  {/* a long countdown can wrap at 320px: then two balanced lines in a soft box, not a lumpy lozenge */}
                  <PhaseBadge session={s} now={now} className="min-w-0 rounded-[0.875rem]! [&>span:last-child]:text-balance" />
                  <IconButton label={t(`จัดการ ${s.title}`, `Manage: ${s.title}`)} onClick={() => setManaging(s)} className="ml-auto">
                    <Settings2 size={18} strokeWidth={2.4} aria-hidden />
                  </IconButton>
                </div>
              </div>
            )
          }}
        />
      )}
      <ManageEventSheet session={managing} onClose={() => setManaging(null)} />
      <CreateEventSheet
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={() => {
          setCreating(false)
          notify(t('สร้างอีเวนต์แล้ว!', 'Event created!'))
        }}
      />
    </Zone>
  )
}
