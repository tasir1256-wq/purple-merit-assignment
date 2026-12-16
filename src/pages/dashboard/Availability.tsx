import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useBlocker, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarBlank,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  CurrencyCircleDollar,
  Globe,
  Plus,
  ShieldCheck,
  Warning,
  X,
} from '@phosphor-icons/react'
import { Btn, cx } from '../../components/ui'
import { CloseX, Modal, useClickOutside, useToast } from '../../components/overlays'
import { useStore } from '../../lib/store'

/* ---------------- time helpers ---------------- */

type Block = { start: number; end: number } // minutes from midnight
type Day = { name: string; on: boolean; blocks: Block[] }

const h = (hh: number, mm = 0) => hh * 60 + mm
const INITIAL: Day[] = [
  { name: 'Monday', on: true, blocks: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
  { name: 'Tuesday', on: true, blocks: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
  { name: 'Wednesday', on: true, blocks: [{ start: h(10), end: h(18) }] },
  { name: 'Thursday', on: true, blocks: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
  { name: 'Friday', on: true, blocks: [{ start: h(10), end: h(16) }] },
  { name: 'Saturday', on: true, blocks: [{ start: h(11), end: h(14) }] },
  { name: 'Sunday', on: false, blocks: [] },
]

const clock = (m: number) => {
  const hh = Math.floor(m / 60) % 24
  const mm = m % 60
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  return { text: `${h12}:${String(mm).padStart(2, '0')}`, ap: hh < 12 ? 'AM' : 'PM' }
}
const fmt = (m: number) => `${clock(m).text} ${clock(m).ap}`
const fmtBlock = (b: Block) => {
  const s = clock(b.start)
  const e = clock(b.end)
  return s.ap === e.ap ? `${s.text} – ${e.text} ${e.ap}` : `${s.text} ${s.ap} – ${e.text} ${e.ap}`
}
const sameBlocks = (a: Block[], b: Block[]) => a.length === b.length && a.every((x, i) => x.start === b[i]!.start && x.end === b[i]!.end)
const SLOTS = Array.from({ length: 48 }, (_, i) => i * 30)

/* ---------------- small controls ---------------- */

function Checkbox({ checked, onChange, label, size = 20, disabled }: { checked: boolean; onChange?: (v: boolean) => void; label: string; size?: number; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      style={{ width: size, height: size }}
      className={cx(
        'grid shrink-0 place-items-center rounded-[5px] transition-colors',
        checked ? (disabled ? 'bg-ghost text-white' : 'bg-ink text-white') : 'bg-white shadow-[inset_0_0_0_1.5px_var(--color-line-3)]',
        disabled ? 'cursor-not-allowed' : 'hover:opacity-90',
      )}
    >
      {checked && <Check size={size * 0.6} weight="bold" />}
    </button>
  )
}

function Select<T extends string>({ value, options, onChange, label, className }: { value: T; options: T[]; onChange: (v: T) => void; label: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false))
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx('flex h-[31px] items-center gap-1.5 rounded-lg bg-subtle px-2.5 text-[13px] leading-[17px] font-medium text-ink hover:bg-[#eceef3]', className)}
      >
        {value}
        <CaretDown size={11} className="text-muted" />
      </button>
      {open && (
        <ul role="listbox" className="anim-pop absolute top-9 right-0 z-30 min-w-[150px] rounded-[10px] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.14),inset_0_0_0_1px_var(--color-line-2)]">
          {options.map((o) => (
            <li key={o}>
              <button
                role="option"
                aria-selected={o === value}
                onClick={() => {
                  onChange(o)
                  setOpen(false)
                }}
                className={cx('flex h-[31px] w-full items-center justify-between rounded-md px-2.5 text-left text-[13px] text-ink hover:bg-sand', o === value && 'bg-sand font-semibold')}
              >
                {o}
                {o === value && <Check size={12} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** C25 — "Time list" dropdown (190px, greyed "In use" times) */
function TimeSelect({ value, onChange, disabledSet, active, onOpen, minValue }: { value: number; onChange: (m: number) => void; disabledSet: Set<number>; active?: boolean; onOpen?: () => void; minValue?: number }) {
  const [open, setOpen] = useState(false)
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false))
  const listRef = useCallback(
    (el: HTMLDivElement | null) => {
      el?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' })
    },
    [],
  )
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o)
          onOpen?.()
        }}
        className={cx(
          'flex h-[34px] w-[92px] items-center justify-between gap-1.5 rounded-lg bg-white px-2.5 text-[13px] leading-[17px] font-medium text-ink',
          open || active ? 'shadow-[inset_0_0_0_1.5px_var(--color-ink)]' : 'shadow-[inset_0_0_0_1px_var(--color-line-2)]',
        )}
      >
        {fmt(value)}
        <CaretDown size={11} className="text-muted" />
      </button>
      {open && (
        <div className="anim-pop absolute top-[38px] left-0 z-30 w-[190px] rounded-[10px] bg-white p-1.5 pb-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.14),inset_0_0_0_1px_var(--color-line-2)]">
          <div ref={listRef} role="listbox" className="no-scrollbar flex max-h-[200px] flex-col gap-0.5 overflow-y-auto">
            {SLOTS.filter((s) => minValue == null || s > minValue).map((s) => {
              const inUse = disabledSet.has(s)
              const sel = s === value
              return (
                <button
                  key={s}
                  role="option"
                  aria-selected={sel}
                  disabled={inUse}
                  onClick={() => {
                    onChange(s)
                    setOpen(false)
                  }}
                  className={cx(
                    'flex h-[31px] shrink-0 items-center justify-between rounded-md px-2.5 text-[13px] leading-[17px]',
                    inUse ? 'text-ghost' : 'text-ink hover:bg-sand',
                    sel && 'bg-sand font-semibold',
                  )}
                >
                  {fmt(s)}
                  {inUse && <span className="text-[10px] font-medium">In use</span>}
                  {sel && <Check size={12} />}
                </button>
              )
            })}
          </div>
          <div className="mt-0.5 h-px bg-line-2" />
          <p className="pt-1 text-[11px] leading-[14px] text-faint">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  )
}

/* ---------------- Copy hours popover (C26 / C26b) ---------------- */

function CopyPopover({ from, days, onClose, onApply }: { from: number; days: Day[]; onClose: () => void; onApply: (targets: number[]) => void }) {
  const src = days[from]!
  const ref = useClickOutside<HTMLDivElement>(true, onClose)
  const same = days.map((d, i) => i !== from && d.on && sameBlocks(d.blocks, src.blocks))
  const [picked, setPicked] = useState<number[]>(() => days.map((d, i) => (i !== from && d.on && !same[i] ? i : -1)).filter((i) => i >= 0 && i < 5))
  const sameNames = days.filter((_, i) => same[i]).map((d) => d.name.slice(0, 3))
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
  const label = picked.length === 1 ? `Copy to ${days[picked[0]!]!.name}` : `Copy to ${picked.length} days`

  return (
    <div ref={ref} className="anim-pop absolute top-7 right-0 z-30 flex w-[280px] flex-col gap-2.5 rounded-xl bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.16),inset_0_0_0_1px_var(--color-line-2)]">
      <span className="text-sm leading-[18px] font-semibold text-ink">Copy {src.name}’s hours to</span>
      <span className="text-xs leading-4 text-muted">{src.blocks.map(fmtBlock).join(', ') || 'No hours set'}</span>
      {sameNames.length > 0 && (
        <div className="rounded-lg bg-sand px-2.5 py-2 text-xs leading-4 text-text">
          {sameNames.length > 1 ? sameNames.slice(0, -1).join(', ') + ' and ' + sameNames.at(-1) : sameNames[0]} already {sameNames.length > 1 ? 'have' : 'has'} these hours — nothing to copy there.
        </div>
      )}
      {days.map((d, i) =>
        i === from ? null : (
          <div key={d.name} className="flex h-[26px] items-center gap-2.5">
            <Checkbox size={18} label={d.name} checked={same[i] || picked.includes(i)} disabled={same[i]} onChange={() => toggle(i)} />
            <button
              type="button"
              disabled={same[i]}
              onClick={() => toggle(i)}
              className={cx('flex-1 text-left text-[13px] leading-[17px] font-medium', same[i] ? 'text-faint' : 'text-text')}
            >
              {d.name}
            </button>
            {same[i] && <span className="text-[11px] leading-[14px] font-medium text-faint">Same hours</span>}
            {!d.on && !same[i] && <span className="text-[11px] leading-[14px] font-medium text-faint">Turns it on</span>}
          </div>
        ),
      )}
      <span className="text-[11px] leading-[14px] text-faint">Replaces the hours on the days you pick.</span>
      <div className="flex justify-end gap-2">
        <Btn className="shadow-[inset_0_0_0_1px_var(--color-line-2)]" onClick={onClose}>
          Cancel
        </Btn>
        <Btn variant="primary" disabled={!picked.length} onClick={() => onApply(picked)}>
          {picked.length ? label : 'Copy'}
        </Btn>
      </div>
    </div>
  )
}

/* ---------------- Day row (C5 / C25) ---------------- */

function DayRow({ day, index, days, onChange, onCopy }: { day: Day; index: number; days: Day[]; onChange: (d: Day) => void; onCopy: (targets: number[]) => void }) {
  const [editing, setEditing] = useState<{ start: number; end: number; idx: number | null } | null>(null)
  const [copyOpen, setCopyOpen] = useState(false)

  const used = useMemo(() => {
    const s = new Set<number>()
    day.blocks.forEach((b, i) => {
      if (editing?.idx === i) return
      for (let t = b.start; t <= b.end; t += 30) s.add(t)
    })
    return s
  }, [day.blocks, editing?.idx])

  const startAdd = () => {
    const last = day.blocks.at(-1)
    let start = last ? last.end + 60 : h(10)
    while (used.has(start) && start < h(23)) start += 30
    setEditing({ start: Math.min(start, h(22)), end: Math.min(start + 120, h(23, 30)), idx: null })
  }

  const commit = () => {
    if (!editing) return
    const nb = { start: editing.start, end: Math.max(editing.end, editing.start + 30) }
    const blocks = editing.idx == null ? [...day.blocks, nb] : day.blocks.map((b, i) => (i === editing.idx ? nb : b))
    onChange({ ...day, on: true, blocks: blocks.sort((a, b) => a.start - b.start) })
    setEditing(null)
  }

  return (
    <div className={cx('flex gap-4 py-3 max-sm:gap-2.5', day.on ? 'items-start' : 'items-center')}>
      <div className="flex h-[33px] items-center">
        <Checkbox
          label={`Available on ${day.name}`}
          checked={day.on}
          onChange={(v) => onChange({ ...day, on: v, blocks: v && !day.blocks.length ? [{ start: h(10), end: h(18) }] : day.blocks })}
        />
      </div>
      <div className="flex h-[33px] w-[100px] shrink-0 items-center max-sm:w-[78px]">
        <span className={cx('text-sm leading-[18px]', day.on ? 'font-semibold text-ink' : 'font-medium text-faint')}>{day.name}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {day.on ? (
          <>
            {day.blocks.map((b, i) =>
              editing?.idx === i ? null : (
                <span key={i} className="group relative">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...b, idx: i })}
                    className="h-[33px] rounded-lg bg-white px-3 text-[13px] leading-[17px] font-medium whitespace-nowrap text-ink shadow-[inset_0_0_0_1px_var(--color-line-3)] hover:shadow-[inset_0_0_0_1px_#b8b5ae]"
                  >
                    {fmtBlock(b)}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${fmtBlock(b)}`}
                    onClick={() => {
                      const blocks = day.blocks.filter((_, k) => k !== i)
                      onChange({ ...day, blocks, on: blocks.length > 0 })
                    }}
                    className="absolute -top-1.5 -right-1.5 hidden size-4 place-items-center rounded-full bg-ink text-white group-hover:grid"
                  >
                    <X size={9} weight="bold" />
                  </button>
                </span>
              ),
            )}
            {editing ? (
              <div className="basis-full">
              <div className="inline-flex items-center gap-1.5 rounded-[10px] bg-sand p-1 pl-1.5">
                <TimeSelect value={editing.start} disabledSet={used} active onChange={(v) => setEditing((e) => e && { ...e, start: v, end: Math.max(e.end, v + 30) })} />
                <span className="text-[13px] text-muted">–</span>
                <TimeSelect value={editing.end} disabledSet={used} minValue={editing.start} onChange={(v) => setEditing((e) => e && { ...e, end: v })} />
                <button type="button" aria-label="Save hours" onClick={commit} className="grid size-7 place-items-center rounded-lg bg-ink text-white hover:bg-[#2a2930]">
                  <Check size={13} weight="bold" />
                </button>
                <button type="button" aria-label="Cancel" onClick={() => setEditing(null)} className="grid size-7 place-items-center rounded-lg text-[11px] text-muted shadow-[inset_0_0_0_1px_var(--color-line-2)] hover:bg-white">
                  <X size={11} />
                </button>
              </div>
              </div>
            ) : (
              <button
                type="button"
                aria-label={`Add hours on ${day.name}`}
                onClick={startAdd}
                className="grid size-[30px] place-items-center rounded-lg text-text shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-subtle"
              >
                <Plus size={13} />
              </button>
            )}
          </>
        ) : (
          <span className="text-[13px] leading-[17px] text-faint">Unavailable</span>
        )}
      </div>
      <div className="relative flex h-[33px] items-center">
        <button
          type="button"
          onClick={() => setCopyOpen((o) => !o)}
          className={cx('text-xs leading-4 font-medium hover:text-ink', copyOpen ? 'font-semibold text-ink' : 'text-faint')}
          disabled={!day.on}
        >
          Copy
        </button>
        {copyOpen && (
          <CopyPopover
            from={index}
            days={days}
            onClose={() => setCopyOpen(false)}
            onApply={(t) => {
              onCopy(t)
              setCopyOpen(false)
            }}
          />
        )}
      </div>
    </div>
  )
}

/* ---------------- Unavailable days modal (C27) ---------------- */

type Override = { id: number; from: Date; to: Date; note: string }
const BOOKED = [
  { name: 'Ananya Rao', when: new Date(2026, 9, 21), label: 'Wed, Oct 21 · 6:00 PM · Voice' },
  { name: 'Mamaearth', when: new Date(2026, 9, 22), label: 'Thu, Oct 22 · 2:00 PM · Video' },
]
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const fmtD = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const TODAY = new Date(2026, 9, 5) // design's "today" (Mon, Oct 5 2026)

function UnavailableModal({ existing, onClose, onAdd }: { existing: Override[]; onClose: () => void; onAdd: (o: Omit<Override, 'id'>) => void }) {
  const [month, setMonth] = useState(new Date(2026, 9, 1))
  const [range, setRange] = useState<{ from: Date | null; to: Date | null }>({ from: new Date(2026, 9, 20), to: new Date(2026, 9, 22) })
  const [note, setNote] = useState('Goa shoot')

  const blocked = (d: Date) => existing.some((o) => d >= o.from && d <= o.to)
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7 // Monday-first
  const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysIn }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]
  while (cells.length % 7) cells.push(null)

  const pick = (d: Date) => {
    if (!range.from || (range.from && range.to)) return setRange({ from: d, to: null })
    if (d < range.from) return setRange({ from: d, to: range.from })
    setRange({ from: range.from, to: d })
  }
  const from = range.from
  const to = range.to ?? range.from
  const count = from && to ? Math.round((to.getTime() - from.getTime()) / 864e5) + 1 : 0
  const affected = from && to ? BOOKED.filter((b) => b.when >= from && b.when <= to) : []
  const note15 = existing.filter((o) => o.from.getMonth() === month.getMonth())

  return (
    <Modal onClose={onClose} labelledBy="unavail-title">
      <div className="flex flex-col gap-[18px] p-7 max-sm:p-4">
        <div className="flex items-start gap-3">
          <div className="flex flex-1 flex-col gap-1">
            <h2 id="unavail-title" className="text-xl leading-[26px] font-semibold text-ink">
              Add unavailable days
            </h2>
            <p className="text-[13px] leading-[17px] text-muted">Pick the days you’re not available. No one can book you on these days.</p>
          </div>
          <CloseX onClick={onClose} />
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl p-4 shadow-[inset_0_0_0_1px_var(--color-line-2)]">
          <div className="flex items-center">
            <button aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="rounded p-0.5 text-muted hover:bg-subtle">
              <CaretLeft size={14} />
            </button>
            <span className="flex-1 text-center text-sm leading-[18px] font-semibold text-ink">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="rounded p-0.5 text-muted hover:bg-subtle">
              <CaretRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-7">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
              <span key={d} className="grid h-6 place-items-center text-[11px] leading-[14px] font-medium text-faint">
                {d}
              </span>
            ))}
            {cells.map((d, i) => {
              if (!d) return <span key={i} className="h-9" />
              const past = d < TODAY
              const isBlocked = blocked(d)
              const isFrom = from && sameDay(d, from)
              const isTo = to && sameDay(d, to)
              const inRange = from && to && d > from && d < to
              const disabled = past || isBlocked
              return (
                <button
                  key={i}
                  disabled={disabled}
                  onClick={() => pick(d)}
                  className={cx(
                    'mt-1.5 grid h-9 place-items-center text-[13px] leading-[17px]',
                    isFrom || isTo ? 'bg-ink font-semibold text-white' : inRange ? 'bg-line font-semibold text-ink' : disabled ? (isBlocked ? 'text-faint' : 'text-ghost') : 'text-ink hover:rounded-lg hover:bg-subtle',
                    isFrom && 'rounded-l-lg',
                    isTo && 'rounded-r-lg',
                  )}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          {note15.map((o) => (
            <span key={o.id} className="text-[11px] leading-[14px] text-faint">
              {o.from.toLocaleDateString('en-US', { month: 'short' })} {o.from.getDate()}–{o.to.getDate()} is already unavailable ({o.note})
            </span>
          ))}
        </div>

        {from && (
          <div className="flex items-center gap-2 rounded-[10px] bg-sand px-3 py-2.5 text-[13px] leading-[17px] font-semibold text-ink">
            <CalendarBlank size={14} className="text-text" />
            {fmtD(from)}
            {count > 1 && ` – ${fmtD(to!)}`} · {count} day{count === 1 ? '' : 's'} unavailable
          </div>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="text-xs leading-4 font-semibold text-text">Note for yourself (optional)</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Travelling"
            className="h-10 rounded-[10px] px-3 text-sm text-ink shadow-[inset_0_0_0_1px_var(--color-line-2)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
          />
        </label>

        {affected.length > 0 && (
          <div className="flex flex-col gap-2.5 rounded-xl bg-warn-bg px-4 py-3.5">
            <span className="flex items-center gap-2 text-[13px] leading-[17px] font-semibold text-warn">
              <Warning size={14} /> {affected.length} booked call{affected.length > 1 ? 's' : ''} fall{affected.length > 1 ? '' : 's'} on these days
            </span>
            {affected.map((b) => (
              <span key={b.name} className="flex items-center gap-2">
                <span className="text-[13px] leading-[17px] font-semibold text-ink">{b.name}</span>
                <span className="text-xs leading-4 text-muted">{b.label}</span>
              </span>
            ))}
            <p className="text-[13px] leading-[19px] text-warn">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2.5">
          <Btn size="md" className="h-[42px] shadow-[inset_0_0_0_1px_var(--color-line-2)]" onClick={onClose}>
            Cancel
          </Btn>
          <Btn size="md" variant="primary" disabled={!from} onClick={() => from && onAdd({ from, to: to!, note: note.trim() || 'Unavailable' })}>
            Add unavailable days
          </Btn>
        </div>
      </div>
    </Modal>
  )
}

/* ---------------- Unsaved changes (C41 / C42) ---------------- */

function UnsavedModal({ reason, onDiscard, onSave, onStay }: { reason: 'leave' | 'tab'; onDiscard: () => void; onSave: () => void; onStay: () => void }) {
  return (
    <Modal onClose={onStay} width={440} labelledBy="unsaved-title">
      <div className="flex flex-col gap-3.5 p-6">
        <h2 id="unsaved-title" className="text-lg leading-[23px] font-semibold text-ink">
          Save changes to availability?
        </h2>
        <p className="text-sm leading-[21px] text-muted">
          {reason === 'tab'
            ? 'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.'
            : 'You changed your weekly hours. If you leave now, these changes won’t be saved.'}
        </p>
        <div className="flex gap-2.5">
          <Btn size="md" className="h-[42px] flex-1" onClick={onDiscard}>
            Discard
          </Btn>
          <Btn size="md" variant="primary" className="flex-1" onClick={onSave}>
            {reason === 'tab' ? 'Save availability' : 'Save and leave'}
          </Btn>
        </div>
        <button onClick={onStay} className="text-center text-[13px] leading-[17px] font-semibold text-text hover:underline">
          {reason === 'tab' ? 'Stay on Availability' : 'Keep editing'}
        </button>
      </div>
    </Modal>
  )
}

/* ---------------- Pricing tab (not designed — follows the same card system) ---------------- */

function Pricing() {
  const [prices, setPrices] = useState({ v15: '800', v30: '1500', a15: '500', a30: '900' })
  const rows: [keyof typeof prices, string][] = [
    ['v15', 'Video call · 15 min'],
    ['v30', 'Video call · 30 min'],
    ['a15', 'Voice call · 15 min'],
    ['a30', 'Voice call · 30 min'],
  ]
  return (
    <div className="flex max-w-[716px] flex-col gap-[18px] rounded-[14px] p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <div className="flex flex-col gap-1">
        <span className="text-base leading-[21px] font-semibold text-ink">Call prices</span>
        <span className="text-[13px] leading-[18px] text-muted">What fans pay to book you. Brand calls are free — your AI agent qualifies them first.</span>
      </div>
      {rows.map(([k, l]) => (
        <div key={k} className="flex items-center justify-between border-t border-line pt-3.5">
          <span className="text-sm leading-[18px] font-semibold text-ink">{l}</span>
          <label className="flex h-[33px] items-center gap-1 rounded-lg bg-white px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_var(--color-line-3)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
            ₹
            <input
              aria-label={`${l} price`}
              inputMode="numeric"
              value={prices[k]}
              onChange={(e) => setPrices((p) => ({ ...p, [k]: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
              className="w-14 bg-transparent outline-none"
            />
          </label>
        </div>
      ))}
    </div>
  )
}

/* ---------------- Page ---------------- */

const Card = ({ title, sub, children, className }: { title: string; sub: string; children?: ReactNode; className?: string }) => (
  <section className={cx('flex flex-col gap-3 rounded-[14px] p-5 shadow-[inset_0_0_0_1px_var(--color-line)]', className)}>
    <h3 className="text-[15px] leading-5 font-semibold text-ink">{title}</h3>
    <p className="text-xs leading-4 text-muted">{sub}</p>
    {children}
  </section>
)

const RULE_DEFAULTS = { gap: '15 min', notice: '24 hours', ahead: '30 days ahead' }
const TIMEZONES = ['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)', 'Asia/Singapore (SGT)'] as const

/** C5 / C25 / C26 / C26b / C27 / C40 / C40b / C41 / C42 */
export default function Availability() {
  const navigate = useNavigate()
  const toast = useToast()
  const { state, setBookingsSetup } = useStore()
  const firstTime = !state.session?.bookingsSetup

  const [saved, setSaved] = useState<Day[]>(INITIAL)
  const [days, setDays] = useState<Day[]>(INITIAL)
  const [tz, setTz] = useState<(typeof TIMEZONES)[number]>(TIMEZONES[0])
  const [rules, setRules] = useState(RULE_DEFAULTS)
  const [overrides, setOverrides] = useState<Override[]>([{ id: 1, from: new Date(2026, 9, 15), to: new Date(2026, 9, 18), note: 'Travelling' }])
  const [tab, setTab] = useState<'availability' | 'pricing'>('availability')
  const [saving, setSaving] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [tabPrompt, setTabPrompt] = useState(false)

  const dirty = JSON.stringify(days) !== JSON.stringify(saved)
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !saving && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const save = (after?: () => void) => {
    setSaving(true)
    setTimeout(() => {
      setSaved(days)
      setSaving(false)
      setBookingsSetup(true)
      toast({ text: 'Availability saved · Your booked calls stay as they are' })
      after?.()
    }, 900)
  }

  const canSave = (dirty || firstTime) && !saving

  return (
    <div className="flex flex-col gap-6 px-10 pt-7 pb-28 max-lg:px-5">
      <button onClick={() => navigate('/dashboard/bookings')} className="flex w-fit items-center gap-1.5 text-[13px] leading-[17px] font-medium text-muted hover:text-ink">
        <ArrowLeft size={14} /> Bookings
      </button>

      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-[280px] flex-1 flex-col gap-1.5">
          <h1 className="text-2xl leading-[31px] font-semibold text-ink">Availability &amp; pricing</h1>
          <p className="text-sm leading-[18px] text-muted">Set when people can book you, and what your calls cost.</p>
        </div>
        <TzSelect value={tz} onChange={setTz} />
        <button
          onClick={() => save()}
          disabled={!canSave}
          className={cx(
            'flex h-10 items-center rounded-[10px] px-[18px] text-sm leading-[18px] font-semibold transition-colors',
            saving ? 'bg-text text-white' : canSave ? 'bg-ink text-white hover:bg-[#2a2930]' : 'bg-[#eceae7] text-[#a09fa8]',
          )}
        >
          {saving ? 'Saving…' : 'Save availability'}
        </button>
      </header>

      <div role="tablist" className="flex w-fit gap-1 rounded-xl bg-white p-1 shadow-[inset_0_0_0_1px_var(--color-line)]">
        {(
          [
            ['availability', 'Availability', CalendarBlank],
            ['pricing', 'Pricing', CurrencyCircleDollar],
          ] as const
        ).map(([k, l, I]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => (k === 'pricing' && dirty ? setTabPrompt(true) : setTab(k))}
            className={cx('flex h-9 items-center gap-2 rounded-[9px] px-[18px] text-sm leading-[18px]', tab === k ? 'bg-ink font-semibold text-white' : 'font-medium text-muted hover:text-ink')}
          >
            <I size={15} /> {l}
          </button>
        ))}
      </div>

      {tab === 'pricing' ? (
        <Pricing />
      ) : (
        <div className="flex gap-6 max-xl:flex-col">
          <div className="min-w-0 flex-1 xl:max-w-[716px]">
            <section className="flex flex-col gap-[18px] rounded-[14px] p-6 shadow-[inset_0_0_0_1px_var(--color-line)] max-sm:p-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-base leading-[21px] font-semibold text-ink">Weekly hours</h2>
                <p className="text-[13px] leading-[18px] text-muted">
                  Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.
                </p>
              </div>
              <div className="flex flex-col divide-y divide-line">
                {days.map((d, i) => (
                  <DayRow
                    key={d.name}
                    day={d}
                    index={i}
                    days={days}
                    onChange={(nd) => setDays((ds) => ds.map((x, k) => (k === i ? nd : x)))}
                    onCopy={(targets) => {
                      setDays((ds) => ds.map((x, k) => (targets.includes(k) ? { ...x, on: true, blocks: ds[i]!.blocks.map((b) => ({ ...b })) } : x)))
                      toast({ text: `Copied ${d.name}’s hours to ${targets.length} day${targets.length > 1 ? 's' : ''}`, tone: 'dark' })
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-2.5 rounded-[10px] bg-subtle px-3.5 py-3">
                <ShieldCheck size={14} className="mt-0.5 shrink-0 text-text" />
                <p className="text-xs leading-[18px] text-text">
                  Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h
                  before the call.
                </p>
              </div>
            </section>
          </div>

          <div className="flex w-[360px] shrink-0 flex-col gap-4 max-xl:w-full">
            <Card title="Unavailable days" sub="No one can book you on these days. If your AI agent is on, it still takes brand calls.">
              {overrides.map((o) => (
                <div key={o.id} className="anim-fade flex items-center gap-3 rounded-[10px] bg-subtle px-3 py-2.5">
                  <div className="flex w-11 flex-col items-center">
                    <span className="text-[10px] leading-[13px] font-semibold text-faint">{o.from.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</span>
                    <span className="text-[15px] leading-5 font-semibold whitespace-nowrap text-ink">
                      {o.from.getDate()}
                      {o.to.getTime() !== o.from.getTime() && `–${o.to.getDate()}`}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-0.5">
                    <span className="text-[13px] leading-[17px] font-semibold text-ink">{o.note}</span>
                    <span className="text-xs leading-4 text-muted">Unavailable all day</span>
                  </div>
                  <button aria-label={`Remove ${o.note}`} onClick={() => setOverrides((os) => os.filter((x) => x.id !== o.id))} className="rounded p-1 text-faint hover:bg-white hover:text-ink">
                    <X size={12} />
                  </button>
                </div>
              ))}
              <Btn className="w-full" onClick={() => setAddOpen(true)}>
                Add unavailable days
              </Btn>
            </Card>

            <Card title="Booking rules" sub="Recommended settings — most creators keep these." className="gap-3.5">
              {(
                [
                  ['gap', 'Break between calls', ['None', '5 min', '10 min', '15 min', '30 min']],
                  ['notice', 'Notice before a booking', ['2 hours', '6 hours', '12 hours', '24 hours', '48 hours']],
                  ['ahead', 'Book up to', ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead']],
                ] as const
              ).map(([k, l, opts]) => (
                <div key={k} className="flex items-center gap-2.5">
                  <span className="flex-1 text-[13px] leading-[17px] font-medium text-text">{l}</span>
                  <Select label={l} value={rules[k]} options={[...opts]} onChange={(v) => setRules((r) => ({ ...r, [k]: v }))} />
                </div>
              ))}
              <button
                onClick={() => setRules(RULE_DEFAULTS)}
                disabled={JSON.stringify(rules) === JSON.stringify(RULE_DEFAULTS)}
                className="w-fit text-xs leading-4 font-semibold text-text hover:underline disabled:cursor-default disabled:no-underline"
              >
                Reset to recommended
              </button>
            </Card>

            <Card
              title="Barter collaborations"
              sub="Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count."
              className="gap-2.5"
            >
              <span className="flex items-center gap-2 text-[13px] leading-[17px] font-semibold text-ink">
                <span className="size-2 shrink-0 rounded-full bg-ink" /> Available to you — under 10,000 Instagram followers
              </span>
              <p className="text-xs leading-4 text-muted">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
            </Card>
          </div>
        </div>
      )}

      <FloatingLink />

      {addOpen && (
        <UnavailableModal
          existing={overrides}
          onClose={() => setAddOpen(false)}
          onAdd={(o) => {
            setOverrides((os) => [...os, { ...o, id: Date.now() }].sort((a, b) => a.from.getTime() - b.from.getTime()))
            setAddOpen(false)
            toast({ text: 'Unavailable days added' })
          }}
        />
      )}
      {blocker.state === 'blocked' && (
        <UnsavedModal
          reason="leave"
          onStay={() => blocker.reset()}
          onDiscard={() => blocker.proceed()}
          onSave={() => save(() => blocker.proceed())}
        />
      )}
      {tabPrompt && (
        <UnsavedModal
          reason="tab"
          onStay={() => setTabPrompt(false)}
          onDiscard={() => {
            setDays(saved)
            setTabPrompt(false)
            setTab('pricing')
          }}
          onSave={() => {
            setTabPrompt(false)
            save(() => setTab('pricing'))
          }}
        />
      )}
    </div>
  )
}

function TzSelect({ value, onChange }: { value: (typeof TIMEZONES)[number]; onChange: (v: (typeof TIMEZONES)[number]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false))
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-[39px] items-center gap-2 rounded-[10px] bg-white px-3.5 text-[13px] leading-[17px] font-medium text-text shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-[#fafafa]"
      >
        <Globe size={14} className="text-muted" /> {value} <CaretDown size={12} className="text-muted" />
      </button>
      {open && (
        <ul role="listbox" className="anim-pop absolute top-11 right-0 z-30 w-[220px] rounded-[10px] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.14),inset_0_0_0_1px_var(--color-line-2)]">
          {TIMEZONES.map((t) => (
            <li key={t}>
              <button
                role="option"
                aria-selected={t === value}
                onClick={() => {
                  onChange(t)
                  setOpen(false)
                }}
                className={cx('flex h-[31px] w-full items-center justify-between rounded-md px-2.5 text-left text-[13px] text-ink hover:bg-sand', t === value && 'bg-sand font-semibold')}
              >
                {t}
                {t === value && <Check size={12} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** "Floating booking link" pill (bottom-right) */
function FloatingLink() {
  const toast = useToast()
  const { state } = useStore()
  const handle = state.session?.profile?.username || 'aisha'
  const url = `creator.link/${handle}`
  return (
    <div className="fixed right-8 bottom-6 z-40 flex items-center gap-2.5 rounded-full bg-white py-2 pr-2 pl-4 shadow-[0_8px_24px_rgba(0,0,0,0.14),inset_0_0_0_1px_var(--color-line)] max-sm:right-4">
      <Globe size={16} className="text-text" />
      <div className="flex flex-col">
        <span className="text-[11px] leading-[14px] font-medium text-muted">Your booking page</span>
        <span className="text-[13px] leading-[17px] font-semibold text-ink">{url}</span>
      </div>
      <Btn
        pill
        onClick={() => {
          navigator.clipboard?.writeText(`https://${url}`).catch(() => {})
          toast({ text: 'Booking link copied' })
        }}
      >
        Copy
      </Btn>
      <Btn pill variant="primary" className="h-[33px]" onClick={() => window.open(`/u/${handle}`, '_blank')}>
        <ArrowUpRight size={14} /> Open
      </Btn>
    </div>
  )
}
