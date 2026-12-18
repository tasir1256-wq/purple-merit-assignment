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
import Button from '../../components/Button/Button'
import Modal from '../../components/Modal/Modal'
import { CloseButton } from '../../components/ui'
import { useToast } from '../../context/ToastContext'
import { useClickOutside } from '../../hooks/useClickOutside'
import { cx } from '../../utils/cx'
import { useStore } from '../../context/StoreContext'

type Block = { start: number; end: number } // minutes from midnight
type Day = { name: string; on: boolean; blocks: Block[] }

const at = (hours: number, minutes = 0) => hours * 60 + minutes
const INITIAL: Day[] = [
  { name: 'Monday', on: true, blocks: [{ start: at(10), end: at(13) }, { start: at(15), end: at(18) }] },
  { name: 'Tuesday', on: true, blocks: [{ start: at(10), end: at(13) }, { start: at(14), end: at(18) }] },
  { name: 'Wednesday', on: true, blocks: [{ start: at(10), end: at(18) }] },
  { name: 'Thursday', on: true, blocks: [{ start: at(11), end: at(13) }, { start: at(14), end: at(18) }] },
  { name: 'Friday', on: true, blocks: [{ start: at(10), end: at(16) }] },
  { name: 'Saturday', on: true, blocks: [{ start: at(11), end: at(14) }] },
  { name: 'Sunday', on: false, blocks: [] },
]

const toClock = (minutes: number) => {
  const hours = Math.floor(minutes / 60) % 24
  const hour12 = hours % 12 === 0 ? 12 : hours % 12
  return { time: `${hour12}:${String(minutes % 60).padStart(2, '0')}`, period: hours < 12 ? 'AM' : 'PM' }
}
const formatTime = (minutes: number) => {
  const { time, period } = toClock(minutes)
  return `${time} ${period}`
}
// "10:00 – 1:00 PM", only repeating AM/PM when the block crosses noon
const formatBlock = (block: Block) => {
  const start = toClock(block.start)
  const end = toClock(block.end)
  return start.period === end.period ? `${start.time} – ${end.time} ${end.period}` : `${start.time} ${start.period} – ${end.time} ${end.period}`
}
const sameBlocks = (a: Block[], b: Block[]) => a.length === b.length && a.every((block, i) => block.start === b[i]!.start && block.end === b[i]!.end)
const HALF_HOURS = Array.from({ length: 48 }, (_, i) => i * 30)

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

/** Dropdown list shared by the booking-rule and timezone pickers */
function OptionList<T extends string>({ value, options, onPick, className }: { value: T; options: readonly T[]; onPick: (v: T) => void; className: string }) {
  return (
    <ul role="listbox" className={cx('anim-pop absolute right-0 z-30 rounded-[10px] bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.14),inset_0_0_0_1px_var(--color-line-2)]', className)}>
      {options.map((option) => (
        <li key={option}>
          <button
            role="option"
            aria-selected={option === value}
            onClick={() => onPick(option)}
            className={cx('flex h-[31px] w-full items-center justify-between rounded-md px-2.5 text-left text-[13px] text-ink hover:bg-sand', option === value && 'bg-sand font-semibold')}
          >
            {option}
            {option === value && <Check size={12} />}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Select<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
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
        className="flex h-[31px] items-center gap-1.5 rounded-lg bg-subtle px-2.5 text-[13px] leading-[17px] font-medium text-ink hover:bg-[#eceef3]"
      >
        {value}
        <CaretDown size={11} className="text-muted" />
      </button>
      {open && (
        <OptionList
          value={value}
          options={options}
          className="top-9 min-w-[150px]"
          onPick={(option) => {
            onChange(option)
            setOpen(false)
          }}
        />
      )}
    </div>
  )
}

function TimezoneSelect({ value, onChange }: { value: Timezone; onChange: (v: Timezone) => void }) {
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
        <OptionList
          value={value}
          options={TIMEZONES}
          className="top-11 w-[220px]"
          onPick={(option) => {
            onChange(option)
            setOpen(false)
          }}
        />
      )}
    </div>
  )
}

/** C25 — "Time list" dropdown (190px, greyed "In use" times) */
function TimeSelect({ value, onChange, inUse, active, minValue }: { value: number; onChange: (m: number) => void; inUse: Set<number>; active?: boolean; minValue?: number }) {
  const [open, setOpen] = useState(false)
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false))
  // stable ref callback: scroll the selected time into view once, when the list mounts
  const scrollToSelected = useCallback((list: HTMLDivElement | null) => {
    list?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'flex h-[34px] w-[92px] items-center justify-between gap-1.5 rounded-lg bg-white px-2.5 text-[13px] leading-[17px] font-medium text-ink',
          open || active ? 'shadow-[inset_0_0_0_1.5px_var(--color-ink)]' : 'shadow-[inset_0_0_0_1px_var(--color-line-2)]',
        )}
      >
        {formatTime(value)}
        <CaretDown size={11} className="text-muted" />
      </button>
      {open && (
        <div className="anim-pop absolute top-[38px] left-0 z-30 w-[190px] rounded-[10px] bg-white p-1.5 pb-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.14),inset_0_0_0_1px_var(--color-line-2)]">
          <div ref={scrollToSelected} role="listbox" className="no-scrollbar flex max-h-[200px] flex-col gap-0.5 overflow-y-auto">
            {HALF_HOURS.filter((t) => minValue == null || t > minValue).map((t) => {
              const taken = inUse.has(t)
              const selected = t === value
              return (
                <button
                  key={t}
                  role="option"
                  aria-selected={selected}
                  disabled={taken}
                  onClick={() => {
                    onChange(t)
                    setOpen(false)
                  }}
                  className={cx(
                    'flex h-[31px] shrink-0 items-center justify-between rounded-md px-2.5 text-[13px] leading-[17px]',
                    taken ? 'text-ghost' : 'text-ink hover:bg-sand',
                    selected && 'bg-sand font-semibold',
                  )}
                >
                  {formatTime(t)}
                  {taken && <span className="text-[10px] font-medium">In use</span>}
                  {selected && <Check size={12} />}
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

/** C26 / C26b — Copy hours popover */
function CopyPopover({ from, days, onClose, onApply }: { from: number; days: Day[]; onClose: () => void; onApply: (targets: number[]) => void }) {
  const source = days[from]!
  const ref = useClickOutside<HTMLDivElement>(true, onClose)
  const same = days.map((d, i) => i !== from && d.on && sameBlocks(d.blocks, source.blocks))
  // weekdays that are on and don't already match start pre-selected
  const [picked, setPicked] = useState(() => days.map((_, i) => i).filter((i) => i < 5 && i !== from && days[i]!.on && !same[i]))
  const sameNames = days.filter((_, i) => same[i]).map((d) => d.name.slice(0, 3))
  const toggle = (i: number) => setPicked((current) => (current.includes(i) ? current.filter((x) => x !== i) : [...current, i]))
  const label = picked.length === 1 ? `Copy to ${days[picked[0]!]!.name}` : `Copy to ${picked.length} days`

  return (
    <div ref={ref} className="anim-pop absolute top-7 right-0 z-30 flex w-[280px] flex-col gap-2.5 rounded-xl bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.16),inset_0_0_0_1px_var(--color-line-2)]">
      <span className="text-sm leading-[18px] font-semibold text-ink">Copy {source.name}’s hours to</span>
      <span className="text-xs leading-4 text-muted">{source.blocks.map(formatBlock).join(', ') || 'No hours set'}</span>
      {sameNames.length > 0 && (
        <div className="rounded-lg bg-sand px-2.5 py-2 text-xs leading-4 text-text">
          {sameNames.length > 1 ? `${sameNames.slice(0, -1).join(', ')} and ${sameNames.at(-1)}` : sameNames[0]} already {sameNames.length > 1 ? 'have' : 'has'} these hours — nothing to copy there.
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
        <Button className="shadow-[inset_0_0_0_1px_var(--color-line-2)]" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" disabled={!picked.length} onClick={() => onApply(picked)}>
          {picked.length ? label : 'Copy'}
        </Button>
      </div>
    </div>
  )
}

/** C5 / C25 — one weekday with its hour blocks and the inline add/edit row */
function DayRow({ day, index, days, onChange, onCopy }: { day: Day; index: number; days: Day[]; onChange: (d: Day) => void; onCopy: (targets: number[]) => void }) {
  // index = null when adding a new block
  const [editing, setEditing] = useState<{ start: number; end: number; index: number | null } | null>(null)
  const [copyOpen, setCopyOpen] = useState(false)

  const inUse = useMemo(() => {
    const times = new Set<number>()
    day.blocks.forEach((block, i) => {
      if (editing?.index === i) return
      for (let t = block.start; t <= block.end; t += 30) times.add(t)
    })
    return times
  }, [day.blocks, editing?.index])

  const startAdding = () => {
    const last = day.blocks.at(-1)
    let start = last ? last.end + 60 : at(10)
    while (inUse.has(start) && start < at(23)) start += 30
    setEditing({ start: Math.min(start, at(22)), end: Math.min(start + 120, at(23, 30)), index: null })
  }

  const commit = () => {
    if (!editing) return
    const block = { start: editing.start, end: Math.max(editing.end, editing.start + 30) }
    const blocks = editing.index == null ? [...day.blocks, block] : day.blocks.map((b, i) => (i === editing.index ? block : b))
    onChange({ ...day, on: true, blocks: blocks.sort((a, b) => a.start - b.start) })
    setEditing(null)
  }

  return (
    <div className={cx('flex gap-4 py-3 max-sm:gap-2.5', day.on ? 'items-start' : 'items-center')}>
      <div className="flex h-[33px] items-center">
        <Checkbox
          label={`Available on ${day.name}`}
          checked={day.on}
          onChange={(on) => onChange({ ...day, on, blocks: on && !day.blocks.length ? [{ start: at(10), end: at(18) }] : day.blocks })}
        />
      </div>
      <div className="flex h-[33px] w-[100px] shrink-0 items-center max-sm:w-[78px]">
        <span className={cx('text-sm leading-[18px]', day.on ? 'font-semibold text-ink' : 'font-medium text-faint')}>{day.name}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {day.on ? (
          <>
            {day.blocks.map((block, i) =>
              editing?.index === i ? null : (
                <span key={i} className="group relative">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...block, index: i })}
                    className="h-[33px] rounded-lg bg-white px-3 text-[13px] leading-[17px] font-medium whitespace-nowrap text-ink shadow-[inset_0_0_0_1px_var(--color-line-3)] hover:shadow-[inset_0_0_0_1px_#b8b5ae]"
                  >
                    {formatBlock(block)}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${formatBlock(block)}`}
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
                  <TimeSelect
                    value={editing.start}
                    inUse={inUse}
                    active
                    onChange={(start) => setEditing((e) => e && { ...e, start, end: Math.max(e.end, start + 30) })}
                  />
                  <span className="text-[13px] text-muted">–</span>
                  <TimeSelect value={editing.end} inUse={inUse} minValue={editing.start} onChange={(end) => setEditing((e) => e && { ...e, end })} />
                  <button type="button" aria-label="Save hours" onClick={commit} className="grid size-7 place-items-center rounded-lg bg-ink text-white hover:bg-[#2a2930]">
                    <Check size={13} weight="bold" />
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel"
                    onClick={() => setEditing(null)}
                    className="grid size-7 place-items-center rounded-lg text-[11px] text-muted shadow-[inset_0_0_0_1px_var(--color-line-2)] hover:bg-white"
                  >
                    <X size={11} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                aria-label={`Add hours on ${day.name}`}
                onClick={startAdding}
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
            onApply={(targets) => {
              onCopy(targets)
              setCopyOpen(false)
            }}
          />
        )}
      </div>
    </div>
  )
}

/** C27 — Add unavailable days (range calendar + affected-calls warning) */
type TimeOff = { id: number; from: Date; to: Date; note: string }
const BOOKED = [
  { name: 'Ananya Rao', when: new Date(2026, 9, 21), label: 'Wed, Oct 21 · 6:00 PM · Voice' },
  { name: 'Mamaearth', when: new Date(2026, 9, 22), label: 'Thu, Oct 22 · 2:00 PM · Video' },
]
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
const formatDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const TODAY = new Date(2026, 9, 5) // design's "today" (Mon, Oct 5 2026)
const DAY_MS = 864e5

function UnavailableModal({ existing, onClose, onAdd }: { existing: TimeOff[]; onClose: () => void; onAdd: (o: Omit<TimeOff, 'id'>) => void }) {
  const [month, setMonth] = useState(new Date(2026, 9, 1))
  const [range, setRange] = useState<{ from: Date | null; to: Date | null }>({ from: new Date(2026, 9, 20), to: new Date(2026, 9, 22) })
  const [note, setNote] = useState('Goa shoot')

  const isTimeOff = (d: Date) => existing.some((o) => d >= o.from && d <= o.to)
  const year = month.getFullYear()
  const leadingBlanks = (new Date(year, month.getMonth(), 1).getDay() + 6) % 7 // Monday-first
  const daysInMonth = new Date(year, month.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month.getMonth(), i + 1)),
  ]
  while (cells.length % 7) cells.push(null)

  // first click starts a range, second click closes it (in either direction)
  const pick = (d: Date) => {
    if (!range.from || range.to) return setRange({ from: d, to: null })
    if (d < range.from) return setRange({ from: d, to: range.from })
    setRange({ from: range.from, to: d })
  }
  const from = range.from
  const to = range.to ?? range.from
  const count = from && to ? Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1 : 0
  const affected = from && to ? BOOKED.filter((b) => b.when >= from && b.when <= to) : []
  const timeOffThisMonth = existing.filter((o) => o.from.getMonth() === month.getMonth())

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
          <CloseButton onClick={onClose} />
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl p-4 shadow-[inset_0_0_0_1px_var(--color-line-2)]">
          <div className="flex items-center">
            <button aria-label="Previous month" onClick={() => setMonth(new Date(year, month.getMonth() - 1, 1))} className="rounded p-0.5 text-muted hover:bg-subtle">
              <CaretLeft size={14} />
            </button>
            <span className="flex-1 text-center text-sm leading-[18px] font-semibold text-ink">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <button aria-label="Next month" onClick={() => setMonth(new Date(year, month.getMonth() + 1, 1))} className="rounded p-0.5 text-muted hover:bg-subtle">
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
              const alreadyOff = isTimeOff(d)
              const isFrom = from && sameDay(d, from)
              const isTo = to && sameDay(d, to)
              const inRange = from && to && d > from && d < to
              const disabled = past || alreadyOff
              return (
                <button
                  key={i}
                  disabled={disabled}
                  onClick={() => pick(d)}
                  className={cx(
                    'mt-1.5 grid h-9 place-items-center text-[13px] leading-[17px]',
                    isFrom || isTo ? 'bg-ink font-semibold text-white' : inRange ? 'bg-line font-semibold text-ink' : disabled ? (alreadyOff ? 'text-faint' : 'text-ghost') : 'text-ink hover:rounded-lg hover:bg-subtle',
                    isFrom && 'rounded-l-lg',
                    isTo && 'rounded-r-lg',
                  )}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
          {timeOffThisMonth.map((o) => (
            <span key={o.id} className="text-[11px] leading-[14px] text-faint">
              {o.from.toLocaleDateString('en-US', { month: 'short' })} {o.from.getDate()}–{o.to.getDate()} is already unavailable ({o.note})
            </span>
          ))}
        </div>

        {from && (
          <div className="flex items-center gap-2 rounded-[10px] bg-sand px-3 py-2.5 text-[13px] leading-[17px] font-semibold text-ink">
            <CalendarBlank size={14} className="text-text" />
            {formatDate(from)}
            {count > 1 && ` – ${formatDate(to!)}`} · {count} day{count === 1 ? '' : 's'} unavailable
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
          <Button size="md" className="h-[42px] shadow-[inset_0_0_0_1px_var(--color-line-2)]" onClick={onClose}>
            Cancel
          </Button>
          <Button size="md" variant="primary" disabled={!from} onClick={() => from && onAdd({ from, to: to!, note: note.trim() || 'Unavailable' })}>
            Add unavailable days
          </Button>
        </div>
      </div>
    </Modal>
  )
}

/** C41 / C42 — Unsaved changes, when leaving the page or switching to Pricing */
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
          <Button size="md" className="h-[42px] flex-1" onClick={onDiscard}>
            Discard
          </Button>
          <Button size="md" variant="primary" className="flex-1" onClick={onSave}>
            {reason === 'tab' ? 'Save availability' : 'Save and leave'}
          </Button>
        </div>
        <button onClick={onStay} className="text-center text-[13px] leading-[17px] font-semibold text-text hover:underline">
          {reason === 'tab' ? 'Stay on Availability' : 'Keep editing'}
        </button>
      </div>
    </Modal>
  )
}

/** Pricing tab — not designed in Figma, so it follows the same card system */
function Pricing() {
  const [prices, setPrices] = useState({ video15: '800', video30: '1500', voice15: '500', voice30: '900' })
  const rows: [keyof typeof prices, string][] = [
    ['video15', 'Video call · 15 min'],
    ['video30', 'Video call · 30 min'],
    ['voice15', 'Voice call · 15 min'],
    ['voice30', 'Voice call · 30 min'],
  ]
  return (
    <div className="flex max-w-[716px] flex-col gap-[18px] rounded-[14px] p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <div className="flex flex-col gap-1">
        <span className="text-base leading-[21px] font-semibold text-ink">Call prices</span>
        <span className="text-[13px] leading-[18px] text-muted">What fans pay to book you. Brand calls are free — your AI agent qualifies them first.</span>
      </div>
      {rows.map(([key, label]) => (
        <div key={key} className="flex items-center justify-between border-t border-line pt-3.5">
          <span className="text-sm leading-[18px] font-semibold text-ink">{label}</span>
          <label className="flex h-[33px] items-center gap-1 rounded-lg bg-white px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_var(--color-line-3)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
            ₹
            <input
              aria-label={`${label} price`}
              inputMode="numeric"
              value={prices[key]}
              onChange={(e) => setPrices((p) => ({ ...p, [key]: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
              className="w-14 bg-transparent outline-none"
            />
          </label>
        </div>
      ))}
    </div>
  )
}

const Card =({ title, sub, children, className }: { title: string; sub: string; children?: ReactNode; className?: string }) => (
  <section className={cx('flex flex-col gap-3 rounded-[14px] p-5 shadow-[inset_0_0_0_1px_var(--color-line)]', className)}>
    <h3 className="text-[15px] leading-5 font-semibold text-ink">{title}</h3>
    <p className="text-xs leading-4 text-muted">{sub}</p>
    {children}
  </section>
)

const RULE_DEFAULTS = { gap: '15 min', notice: '24 hours', ahead: '30 days ahead' }
const TIMEZONES = ['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)', 'Asia/Singapore (SGT)'] as const
type Timezone = (typeof TIMEZONES)[number]

/** C5 / C25 / C26 / C26b / C27 / C40 / C40b / C41 / C42 */
export default function Availability() {
  const navigate = useNavigate()
  const toast = useToast()
  const { state, setBookingsSetup } = useStore()
  const firstTime = !state.session?.bookingsSetup

  const [saved, setSaved] = useState<Day[]>(INITIAL)
  const [days, setDays] = useState<Day[]>(INITIAL)
  const [timezone, setTimezone] = useState<Timezone>(TIMEZONES[0])
  const [rules, setRules] = useState(RULE_DEFAULTS)
  const [timeOff, setTimeOff] = useState<TimeOff[]>([{ id: 1, from: new Date(2026, 9, 15), to: new Date(2026, 9, 18), note: 'Travelling' }])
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
        <TimezoneSelect value={timezone} onChange={setTimezone} />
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
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => (key === 'pricing' && dirty ? setTabPrompt(true) : setTab(key))}
            className={cx('flex h-9 items-center gap-2 rounded-[9px] px-[18px] text-sm leading-[18px]', tab === key ? 'bg-ink font-semibold text-white' : 'font-medium text-muted hover:text-ink')}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'pricing' ? (
        <Pricing />
      ) : (
        <div className="flex gap-6 max-xl:flex-col">
          <div className="min-w-0 flex-1">
            <section className="flex flex-col gap-[18px] rounded-[14px] p-6 shadow-[inset_0_0_0_1px_var(--color-line)] max-sm:p-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-base leading-[21px] font-semibold text-ink">Weekly hours</h2>
                <p className="text-[13px] leading-[18px] text-muted">
                  Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.
                </p>
              </div>
              <div className="flex flex-col divide-y divide-line">
                {days.map((day, i) => (
                  <DayRow
                    key={day.name}
                    day={day}
                    index={i}
                    days={days}
                    onChange={(updated) => setDays((current) => current.map((d, k) => (k === i ? updated : d)))}
                    onCopy={(targets) => {
                      setDays((current) => current.map((d, k) => (targets.includes(k) ? { ...d, on: true, blocks: current[i]!.blocks.map((b) => ({ ...b })) } : d)))
                      toast({ text: `Copied ${day.name}’s hours to ${targets.length} day${targets.length > 1 ? 's' : ''}`, tone: 'dark' })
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
              {timeOff.map((o) => (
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
                  <button aria-label={`Remove ${o.note}`} onClick={() => setTimeOff((current) => current.filter((x) => x.id !== o.id))} className="rounded p-1 text-faint hover:bg-white hover:text-ink">
                    <X size={12} />
                  </button>
                </div>
              ))}
              <Button className="w-full" onClick={() => setAddOpen(true)}>
                Add unavailable days
              </Button>
            </Card>

            <Card title="Booking rules" sub="Recommended settings — most creators keep these." className="gap-3.5">
              {(
                [
                  ['gap', 'Break between calls', ['None', '5 min', '10 min', '15 min', '30 min']],
                  ['notice', 'Notice before a booking', ['2 hours', '6 hours', '12 hours', '24 hours', '48 hours']],
                  ['ahead', 'Book up to', ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead']],
                ] as const
              ).map(([key, label, options]) => (
                <div key={key} className="flex items-center gap-2.5">
                  <span className="flex-1 text-[13px] leading-[17px] font-medium text-text">{label}</span>
                  <Select label={label} value={rules[key]} options={options} onChange={(value) => setRules((r) => ({ ...r, [key]: value }))} />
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
          existing={timeOff}
          onClose={() => setAddOpen(false)}
          onAdd={(added) => {
            setTimeOff((current) => [...current, { ...added, id: Date.now() }].sort((a, b) => a.from.getTime() - b.from.getTime()))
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
      <Button
        pill
        onClick={() => {
          navigator.clipboard?.writeText(`https://${url}`).catch(() => {})
          toast({ text: 'Booking link copied' })
        }}
      >
        Copy
      </Button>
      <Button pill variant="primary" className="h-[33px]" onClick={() => window.open(`/u/${handle}`, '_blank')}>
        <ArrowUpRight size={14} /> Open
      </Button>
    </div>
  )
}
