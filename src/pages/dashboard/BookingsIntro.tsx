import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, CalendarBlank, Handshake } from '@phosphor-icons/react'
import { LetterAvatar } from '../../components/ui'

/** C0 (alt) — Bookings: First-time intro (Hero + Get started) */
export default function BookingsIntro() {
  const navigate = useNavigate()
  const go = () => navigate('/dashboard/bookings/availability')

  return (
    <div className="flex flex-col gap-5 px-10 pt-10 pb-12 max-lg:px-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-9 font-semibold text-ink">Bookings</h1>
        <p className="text-sm leading-[18px] text-muted">Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section className="flex items-center gap-10 overflow-hidden rounded-3xl bg-ink px-14 py-[52px] max-xl:px-8 max-md:flex-col">
        <div className="flex max-w-[582px] flex-1 flex-col gap-[18px]">
          <span className="text-xs leading-4 font-semibold tracking-[2px] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</span>
          <h2 className="text-[38px] leading-[46px] font-semibold text-white max-md:text-3xl">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="max-w-[520px] text-base leading-[25px] text-dark-text">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <button
            onClick={go}
            className="flex h-12 w-fit items-center gap-2 rounded-xl bg-white px-[22px] text-[15px] leading-5 font-semibold text-ink transition-colors hover:bg-[#ededf0]"
          >
            Set up bookings <ArrowUpRight size={16} />
          </button>
          <p className="text-[13px] leading-[17px] text-[#9695a0]">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>

        <div className="relative h-[300px] w-[360px] shrink-0 max-sm:scale-90" aria-hidden>
          {[420, 300, 180].map((d, i) => (
            <span
              key={d}
              className="absolute rounded-full"
              style={{
                width: d,
                height: d,
                left: 230 - d / 2,
                top: 150 - d / 2,
                boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,${[0.07, 0.09, 0.12][i]})`,
              }}
            />
          ))}
          <div className="absolute top-[64px] left-[38px] flex w-[265px] rotate-[3deg] flex-col gap-2.5 rounded-[14px] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
            <div className="flex items-center gap-2">
              <LetterAvatar letter="P" size={25} />
              <div className="flex flex-1 flex-col">
                <span className="text-[13px] leading-[21px] font-semibold text-ink">Priya Sharma</span>
                <span className="text-[11px] leading-[14px] whitespace-nowrap text-muted">Video · 30 min · Thu 4:00 PM</span>
              </div>
              <span className="text-[13px] font-semibold text-ink">₹1,500</span>
            </div>
            <div className="flex gap-1.5">
              <span className="flex h-[39px] flex-1 items-center justify-center rounded-[10px] text-[13px] font-semibold text-ink shadow-[inset_0_0_0_1px_var(--color-line)]">
                Decline
              </span>
              <span className="flex h-[39px] flex-1 items-center justify-center rounded-[10px] bg-ink text-[13px] font-semibold text-white">Accept</span>
            </div>
          </div>
          <span className="absolute top-[210px] left-[150px] flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[11px] leading-[14px] font-semibold text-ink shadow-[0_8px_24px_rgba(0,0,0,0.2)]">
            <Handshake size={12} /> Nike wants a collab call
          </span>
        </div>
      </section>

      <section className="overflow-hidden rounded-[20px] shadow-[inset_0_0_0_1px_var(--color-line)]">
        <div className="flex items-center gap-2.5 px-7 py-[18px] shadow-[inset_0_-1px_0_var(--color-line)]">
          <span className="text-xs leading-4 font-semibold tracking-[1.6px] text-muted">GET STARTED · 2 STEPS + 2 s OPTIONAL</span>
          <span className="flex-1" />
          <span className="flex gap-1">
            <span className="h-1 w-7 rounded-sm bg-line" />
            <span className="h-1 w-7 rounded-sm bg-line" />
          </span>
          <span className="text-xs leading-4 font-medium text-muted">0 of 2 done</span>
        </div>
        <div className="grid grid-cols-2 max-md:grid-cols-1">
          <div className="flex flex-col gap-2.5 px-7 pt-6 pb-7 shadow-[inset_-1px_0_0_var(--color-line)]">
            <span className="grid size-[30px] place-items-center rounded-lg bg-subtle text-[13px] font-semibold text-text">1</span>
            <h3 className="text-[17px] leading-[22px] font-semibold text-ink">Set your hours &amp; prices</h3>
            <p className="text-sm leading-[21px] text-muted">Pick when people can book you and what each call costs — all on one page.</p>
            <button
              onClick={go}
              className="mt-[14px] flex h-[33px] w-fit items-center gap-2 rounded-[10px] bg-ink px-3.5 text-[13px] leading-[17px] font-semibold text-white transition-colors hover:bg-[#2a2930]"
            >
              <CalendarBlank size={14} /> Set hours &amp; prices
            </button>
          </div>
          <div className="flex flex-col gap-2.5 px-7 pt-6 pb-7">
            <span className="grid size-[30px] place-items-center rounded-lg bg-subtle text-[13px] font-semibold text-text">2</span>
            <div className="flex items-center gap-2">
              <h3 className="text-[17px] leading-[22px] font-semibold text-ink">Let AI take brand calls</h3>
              <span className="rounded-full bg-subtle px-2.5 py-1 text-[11px] leading-[14px] font-medium text-text">Optional</span>
            </div>
            <p className="max-w-[490px] text-sm leading-[21px] text-muted">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
