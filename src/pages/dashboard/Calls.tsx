import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarBlank,
  CaretRight,
  Check,
  Clock,
  Phone,
  Sparkle,
  VideoCamera,
  Wallet,
} from '@phosphor-icons/react'
import Button from '../../components/Button/Button'
import Modal from '../../components/Modal/Modal'
import { CloseButton, LetterAvatar } from '../../components/ui'
import { useCallPhase } from '../../context/CallPhaseContext'
import { useToast } from '../../context/ToastContext'
import { REQUESTS, UPCOMING } from '../../data/calls'
import { useClickOutside } from '../../hooks/useClickOutside'
import type { CallKind, CallRequest, UpcomingCall } from '../../types/calls'
import { cx } from '../../utils/cx'
import { inr, kindLabel } from '../../utils/format'
import statIcon from '../../assets/stat-icon.svg'
import trendIcon from '../../assets/trend-icon.svg'

const KindIcon = ({ kind, size = 12, className }: { kind: CallKind; size?: number; className?: string }) =>
  kind === 'video' ? <VideoCamera size={size} className={className} /> : <Phone size={size} className={className} />

const SectionHead = ({ title, count, note }: { title: string; count: number; note?: string }) => (
  <div className="flex items-center gap-2">
    <span className="text-[11px] leading-[14px] font-semibold tracking-[0.6px] text-muted">{title}</span>
    <span className="rounded-full bg-subtle px-[7px] py-0.5 text-[11px] leading-[14px] font-semibold text-ink">{count}</span>
    <span className="flex-1" />
    {note && <span className="text-xs leading-4 text-faint max-md:hidden">{note}</span>}
  </div>
)

function Stats() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-4 gap-6 max-xl:grid-cols-2">
        {['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings'].map((l) => (
          <div key={l} className="flex flex-col gap-5 rounded-[7px] bg-white px-2.5 pt-2.5 pb-6 shadow-[inset_0_0_0_1px_#ededed]">
            <div className="flex gap-[5px] rounded bg-[#f5f5f5] p-1.5">
              <img src={statIcon} alt="" className="size-[19px]" />
              <div className="flex flex-col gap-[3px]">
                <span className="text-[15px] leading-[21px] text-[#757575]">{l}</span>
                <span className="text-lg leading-5 font-semibold text-black">1,000</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-base leading-[22px]">
              <img src={trendIcon} alt="" className="size-[21px]" />
              <span className="font-medium text-[#339933]">+12</span>
              <span className="text-[#929292]">from last week</span>
            </div>
          </div>
        ))}
      </div>
      <div className="h-px bg-[#ededed]" />
    </div>
  )
}

function RequestCard({ request, onDetails, onDecline, onAccept }: { request: CallRequest; onDetails: () => void; onDecline: () => void; onAccept: () => void }) {
  return (
    <article className="anim-fade flex flex-col gap-3.5 rounded-[14px] p-5 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <div className="flex items-start gap-3.5">
        <div className="flex min-w-0 flex-1 gap-2">
          <img src={request.avatar} alt="" className="size-6 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] leading-5 font-semibold text-ink">{request.name}</span>
              <span className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] leading-[14px] font-medium text-text">
                <KindIcon kind={request.kind} /> {kindLabel(request.kind)} · {request.minutes} min
              </span>
            </div>
            <span className="text-[13px] leading-[17px] text-muted">
              {request.handle} · {request.note}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[15px] leading-5 font-semibold text-ink">{inr(request.price)}</span>
          <span className="flex items-center gap-1.5 rounded-full bg-warn-bg px-2.5 py-1 text-[11px] leading-[14px] font-medium text-warn">
            <Clock size={11} /> Respond in {request.respondIn}
          </span>
        </div>
      </div>
      <div className="flex flex-col items-start gap-2">
        <span className="flex items-center gap-1.5 text-[13px] leading-[17px] font-medium text-text">
          <CalendarBlank size={14} className="text-muted" /> {request.when}
        </span>
        {request.conflict && (
          <span className="flex items-center gap-1.5 rounded-md bg-subtle px-2 py-1 text-[11px] leading-[14px] font-medium text-text">
            <Clock size={11} /> {request.conflict}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2.5">
        <button onClick={onDetails} className="flex items-center gap-1 text-[13px] leading-[17px] font-medium text-text hover:text-ink hover:underline">
          View details <CaretRight size={12} />
        </button>
        <span className="flex-1" />
        <Button onClick={onDecline}>Decline</Button>
        <Button variant="primary" onClick={onAccept}>
          Accept
        </Button>
      </div>
    </article>
  )
}

function MoreMenu({ onCancelAll }: { onCancelAll: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false))
  return (
    <div ref={ref} className="relative">
      <button
        aria-label="More actions"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx('grid size-[34px] place-items-center rounded-lg text-base font-bold text-text hover:bg-subtle', open && 'bg-subtle')}
      >
        ⋯
      </button>
      {open && (
        <div className="anim-pop absolute top-[42px] right-0 z-20 w-[200px] rounded-xl bg-[#e5484d] p-[7px] shadow-[0_8px_24px_rgba(0,0,0,0.16),inset_0_0_0_1px_var(--color-line)]">
          <button
            onClick={() => {
              setOpen(false)
              onCancelAll()
            }}
            className="h-[35px] w-full rounded-lg px-[15px] text-left text-[13px] leading-[17px] font-medium text-white hover:bg-white/10"
          >
            Cancel all upcoming calls
          </button>
        </div>
      )}
    </div>
  )
}

function UpcomingRow({ call, onDetails, onCancelAll }: { call: UpcomingCall; onDetails: () => void; onCancelAll: () => void }) {
  const { phase } = useCallPhase()
  const toast = useToast()
  const isNext = call.today
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className={cx('flex size-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px]', isNext ? 'bg-ink' : 'bg-subtle')}>
        <span className={cx('text-[10px] leading-[13px] font-semibold tracking-[0.5px]', isNext ? 'text-dark-text' : 'text-faint')}>{call.dayLabel}</span>
        <span className={cx('text-lg leading-[23px] font-semibold', isNext ? 'text-white' : 'text-ink')}>{call.date}</span>
      </div>
      <div className="flex min-w-0 flex-1 gap-2">
        <img src={call.avatar} alt="" className="size-6 shrink-0 rounded-full" />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm leading-[18px] font-semibold text-ink">{call.name}</span>
          <span className="flex items-center gap-2 text-[13px] leading-[17px] text-muted">
            <KindIcon kind={call.kind} size={13} />
            <span className="truncate">
              {call.time} · {kindLabel(call.kind)} · {call.minutes} min · {inr(call.price)}
            </span>
          </span>
        </div>
      </div>
      {isNext && phase === 'later' && (
        <span className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-xs leading-4 font-medium text-text">
          <Clock size={12} /> Starts in 2h 15m
        </span>
      )}
      {isNext && phase === 'soon' && (
        <>
          <span className="flex items-center gap-1.5 rounded-full bg-[#eafaf0] px-2.5 py-1.5 text-xs leading-4 font-medium text-success">
            <Clock size={12} /> Starts in 8 min
          </span>
          <Button variant="primary" onClick={() => toast({ text: 'Opening lobby — check your camera and mic', tone: 'dark' })}>
            <VideoCamera size={14} /> Join
          </Button>
        </>
      )}
      {isNext && phase === 'live' && (
        <>
          <span className="flex items-center gap-1.5 rounded-full bg-[#ffebeb] px-2.5 py-1.5 text-xs leading-4 font-medium text-[#be2828]">
            <span className="size-1.5 rounded-full bg-[#d94848]" /> Live
          </span>
          <Button variant="danger" className="bg-[#d94848]" onClick={() => toast({ text: 'Joining call with Kabir…', tone: 'dark' })}>
            <VideoCamera size={14} /> Join now
          </Button>
        </>
      )}
      {!isNext && <Button onClick={onDetails}>Details</Button>}
      <MoreMenu onCancelAll={onCancelAll} />
    </div>
  )
}

function NextCallCard() {
  const { phase } = useCallPhase()
  const toast = useToast()
  return (
    <div className="flex flex-col gap-3.5 rounded-[14px] bg-ink p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-dark-2 px-2.5 py-1 text-[11px] leading-[14px] font-medium text-dark-text">{phase === 'live' ? 'Live now' : 'Next call'}</span>
        <span className="text-xs leading-4 font-medium text-dark-text">{phase === 'later' ? 'in 2h 15m' : phase === 'soon' ? 'in 8 min' : 'Started 2 min ago'}</span>
      </div>
      <div className="flex items-center gap-3">
        <LetterAvatar letter="K" size={40} dark />
        <div className="flex flex-col gap-[3px]">
          <span className="text-[15px] leading-5 font-semibold text-white">Kabir Singh</span>
          <span className="text-xs leading-4 text-dark-text">Today · 4:00 PM · Video · 30 min</span>
        </div>
      </div>
      {phase === 'later' && (
        <button disabled className="h-[33px] rounded-[10px] bg-dark-2 text-[13px] leading-[17px] font-semibold text-dark-text">
          Opens at 3:50 PM
        </button>
      )}
      {phase === 'soon' && (
        <button
          onClick={() => toast({ text: 'Opening lobby — check your camera and mic', tone: 'dark' })}
          className="h-[33px] rounded-[10px] bg-white text-[13px] leading-[17px] font-semibold text-ink hover:bg-[#ededf0]"
        >
          Join call
        </button>
      )}
      {phase === 'live' && (
        <button
          onClick={() => toast({ text: 'Joining call with Kabir…', tone: 'dark' })}
          className="h-[33px] rounded-[10px] bg-[#d94848] text-[13px] leading-[17px] font-semibold text-white hover:bg-[#c93c3c]"
        >
          Join now
        </button>
      )}
      <span className="text-[11px] leading-[14px] text-faint">
        {phase === 'later' ? 'You can join 10 minutes before the call.' : phase === 'soon' ? 'Check your camera and mic in the lobby before Kabir joins.' : 'Kabir is waiting for you.'}
      </span>
    </div>
  )
}

/** C23 — View details · Fan request (Side panel) */
function RequestPanel({ request, onClose, onDecline, onAccept }: { request: CallRequest; onClose: () => void; onDecline: () => void; onAccept: () => void }) {
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={`${request.name}'s request`}>
      <div className="anim-fade absolute inset-0 bg-ink/45" onClick={onClose} />
      <aside className="anim-slide absolute inset-y-0 right-0 flex w-[500px] max-w-full flex-col rounded-l-2xl bg-white shadow-[-8px_0_32px_rgba(0,0,0,0.16)]">
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
          <div className="flex gap-3.5">
            <LetterAvatar letter={request.first[0]!} size={52} />
            <div className="flex flex-1 flex-col gap-1">
              <span className="text-[19px] leading-[25px] font-semibold text-ink">{request.name}</span>
              <span className="text-[13px] leading-[17px] text-muted">
                {request.handle} · Fan since {request.fanSince}
              </span>
              <div className="mt-0.5 flex gap-1.5">
                <span className="rounded-full bg-subtle px-2.5 py-1 text-[11px] leading-[14px] font-medium text-text">{request.firstTime ? 'First-time booking' : request.note}</span>
                <span className="flex items-center gap-1.5 rounded-full bg-warn-bg px-2.5 py-1 text-[11px] leading-[14px] font-medium text-warn">
                  <Clock size={11} /> Respond in {request.respondIn}
                </span>
              </div>
            </div>
            <CloseButton onClick={onClose} size={16} />
          </div>
          <div className="h-px bg-line" />
          {[
            { icon: <KindIcon kind={request.kind} size={16} />, label: 'Call', value: `${kindLabel(request.kind)} call · ${request.minutes} min` },
            { icon: <CalendarBlank size={16} />, label: 'When', value: `${request.when} IST`, sub: request.conflict?.replace(' · ', ' — ') },
            {
              icon: <Wallet size={16} />,
              label: 'Payment',
              value: `${inr(request.price)} paid`,
              sub: `Held safely until you accept. Refunded to ${request.first} automatically if you decline.`,
            },
          ].map((detail) => (
            <div key={detail.label} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-subtle text-text">{detail.icon}</span>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs leading-4 text-muted">{detail.label}</span>
                <span className="text-sm leading-[18px] font-semibold text-ink">{detail.value}</span>
                {detail.sub && <span className="text-xs leading-[17px] text-faint">{detail.sub}</span>}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-1.5 rounded-xl bg-subtle px-4 py-3.5">
            <span className="text-xs leading-4 font-semibold text-muted">Message from {request.first}</span>
            <p className="text-sm leading-[21px] text-text">{request.message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2.5 px-7 pt-[17px] pb-7 shadow-[inset_0_1px_0_var(--color-line)]">
          <Button size="md" variant="danger-outline" className="text-[#d94848] shadow-[inset_0_0_0_1px_#d94848]" onClick={onDecline}>
            Decline
          </Button>
          <Button size="md" variant="primary" onClick={onAccept}>
            Accept
          </Button>
        </div>
      </aside>
    </div>
  )
}

const REASONS = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']

/** C36 — Decline · Fan (Modal) */
function DeclineModal({ request, onClose, onConfirm }: { request: CallRequest; onClose: () => void; onConfirm: () => void }) {
  const [reason, setReason] = useState(REASONS[0])
  const [message, setMessage] = useState('')
  const [sendLink, setSendLink] = useState(true)
  return (
    <Modal onClose={onClose} labelledBy="decline-title">
      <div className="flex flex-col gap-[18px] p-7 max-sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex flex-1 flex-col gap-[3px]">
            <h2 id="decline-title" className="text-[19px] leading-[25px] font-semibold text-ink">
              Decline {request.first}’s request?
            </h2>
            <span className="text-[13px] leading-[17px] text-muted">
              {request.whenShort} · {kindLabel(request.kind)} · {request.minutes} min · {inr(request.price)}
            </span>
          </div>
          <span className="pt-3">
            <CloseButton onClick={onClose} />
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-[13px] leading-[17px] font-semibold text-text">Reason</span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Reason">
            {REASONS.map((option) => (
              <button
                key={option}
                role="radio"
                aria-checked={reason === option}
                onClick={() => setReason(option)}
                className={cx(
                  'h-[33px] rounded-full px-3 text-[13px] leading-[17px] font-medium transition-colors',
                  reason === option ? 'bg-ink text-white' : 'bg-white text-text shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-subtle',
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="decline-message" className="text-[13px] leading-[17px] font-semibold text-text">
            Message for {request.first} <span className="font-normal text-faint">(optional)</span>
          </label>
          <span className="text-xs leading-[17px] text-muted">{request.first} will see this. A short note on why helps.</span>
          <div className="mt-1 flex flex-col rounded-[10px] px-4 pt-3.5 pb-2.5 shadow-[inset_0_0_0_1px_var(--color-line)] focus-within:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
            <textarea
              id="decline-message"
              rows={2}
              maxLength={300}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`e.g. “So sorry ${request.first}, I’m travelling that day — would love to chat another time!”`}
              className="resize-none bg-transparent text-sm leading-[21px] text-ink outline-none placeholder:text-[#a09fa8]"
            />
            <span className="self-end text-[11px] leading-[14px] text-faint">{message.length} / 300</span>
          </div>
        </div>
        <label className="flex cursor-pointer gap-2.5">
          <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} className="peer sr-only" />
          <span className="mt-px grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-ink text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ink/30 peer-[:not(:checked)]:bg-white peer-[:not(:checked)]:shadow-[inset_0_0_0_1.5px_var(--color-line-3)]">
            {sendLink && <Check size={12} weight="bold" />}
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-sm leading-[18px] font-medium text-ink">Send my booking link so {request.first} can pick another time</span>
            <span className="text-xs leading-4 text-muted">They’ll see your open times for the next 30 days.</span>
          </span>
        </label>
        <div className="flex items-center gap-2.5 rounded-[10px] bg-subtle px-3 py-2.5 text-xs leading-[17px] text-text">
          <Wallet size={14} className="shrink-0" />
          {request.first} gets {request.firstTime ? 'her' : 'their'} {inr(request.price)} back automatically. The slot opens up for others.
        </div>
        <div className="flex justify-end gap-2.5">
          <Button size="md" className="h-[42px]" onClick={onClose}>
            Cancel
          </Button>
          <Button size="md" variant="danger" className="bg-[#d94848] hover:bg-[#c93c3c]" onClick={onConfirm}>
            Decline request
          </Button>
        </div>
      </div>
    </Modal>
  )
}

/** C1 — Calls: Landing (Fans) + C23 / C32 / C36 / C48 / C49 / C50 states */
export default function Calls() {
  const navigate = useNavigate()
  const toast = useToast()
  const [requests, setRequests] = useState(REQUESTS)
  const [upcoming, setUpcoming] = useState(UPCOMING)
  const [viewing, setViewing] = useState<CallRequest | null>(null)
  const [declining, setDeclining] = useState<CallRequest | null>(null)

  const removeRequest = (id: string) => setRequests((current) => current.filter((request) => request.id !== id))
  // put an undone request back in its original position
  const restoreRequest = (id: string) => setRequests((current) => REQUESTS.filter((request) => request.id === id || current.some((shown) => shown.id === request.id)))

  const accept = (request: CallRequest) => {
    setViewing(null)
    removeRequest(request.id)
    const [day, date] = request.when.split(',')
    setUpcoming((current) => [
      ...current,
      {
        id: request.id,
        name: request.name,
        avatar: request.avatar,
        kind: request.kind,
        minutes: request.minutes,
        dayLabel: day!.toUpperCase(),
        date: Number(date!.match(/\d+/)![0]),
        time: request.when.split('·')[1]!.trim(),
        price: request.price,
      },
    ])
    toast({
      text: `Request accepted · ${request.first} is booked`,
      action: {
        label: 'Undo',
        onClick: () => {
          setUpcoming((current) => current.filter((call) => call.id !== request.id))
          restoreRequest(request.id)
        },
      },
    })
  }

  const decline = (request: CallRequest) => {
    setDeclining(null)
    setViewing(null)
    removeRequest(request.id)
    toast({
      text: `Request declined · ${request.first} is refunded ${inr(request.price)}`,
      action: { label: 'Undo', onClick: () => restoreRequest(request.id) },
    })
  }

  const cancelAll = () => {
    const cancelled = upcoming
    setUpcoming([])
    toast({
      text: `${cancelled.length} upcoming call${cancelled.length === 1 ? '' : 's'} cancelled · Everyone is refunded`,
      action: { label: 'Undo', onClick: () => setUpcoming(cancelled) },
    })
  }

  return (
    <div className="flex flex-col gap-8 px-10 pt-8 pb-12 max-lg:px-5">
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex flex-1 flex-col gap-1.5">
          <h1 className="text-2xl leading-[31px] font-semibold text-ink">Bookings</h1>
          <p className="text-sm leading-[18px] text-muted">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Button size="md" className="h-[42px]" onClick={() => navigate('/dashboard/bookings/availability')}>
          <CalendarBlank size={16} /> Manage availability &amp; Pricing
        </Button>
      </header>

      <Stats />

      <div className="flex gap-6 max-xl:flex-col">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex justify-end">
            <button onClick={() => toast({ text: 'Past calls will show up here after your first call', tone: 'dark' })} className="flex items-center gap-1 text-sm leading-[18px] font-medium text-text hover:underline">
              Past calls <CaretRight size={12} />
            </button>
          </div>

          <section className="flex flex-col gap-3">
            <SectionHead title="NEEDS YOUR RESPONSE" count={requests.length} note="Unanswered requests expire after 48h, or 2h before the call" />
            {requests.length === 0 && (
              <div className="rounded-[14px] px-5 py-8 text-center text-[13px] text-muted shadow-[inset_0_0_0_1px_var(--color-line)]">
                You’re all caught up — no requests waiting.
              </div>
            )}
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} onDetails={() => setViewing(request)} onDecline={() => setDeclining(request)} onAccept={() => accept(request)} />
            ))}
          </section>

          <section className="flex flex-col gap-3">
            <SectionHead title="UPCOMING" count={upcoming.length} />
            <div className="rounded-[14px] shadow-[inset_0_0_0_1px_var(--color-line)]">
              {upcoming.length === 0 && <div className="px-5 py-8 text-center text-[13px] text-muted">No upcoming calls.</div>}
              {upcoming.map((call, i) => (
                <div key={call.id} className={cx(i > 0 && 'border-t border-line')}>
                  <UpcomingRow
                    call={call}
                    onCancelAll={cancelAll}
                    onDetails={() => toast({ text: `${call.name} · ${call.dayLabel} ${call.date} · ${call.time}`, tone: 'dark' })}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="flex w-[340px] shrink-0 flex-col gap-4 max-xl:w-full">
          <NextCallCard />
          <div className="flex items-center gap-3 rounded-xl px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
            <Sparkle size={16} className="shrink-0 text-ink" />
            <span className="flex-1 text-[13px] leading-[17px] font-medium text-ink">Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            <button className="flex items-center gap-1 text-[13px] leading-[17px] font-semibold whitespace-nowrap text-ink hover:underline">
              View all <CaretRight size={12} />
            </button>
          </div>
        </aside>
      </div>

      {viewing && <RequestPanel request={viewing} onClose={() => setViewing(null)} onDecline={() => setDeclining(viewing)} onAccept={() => accept(viewing)} />}
      {declining && <DeclineModal request={declining} onClose={() => setDeclining(null)} onConfirm={() => decline(declining)} />}
    </div>
  )
}
