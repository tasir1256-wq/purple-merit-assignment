import { useState, type ReactNode } from 'react'
import { Flask, X } from '@phosphor-icons/react'
import { cx } from '../utils/cx'

/**
 * Not part of the Figma file — a small reviewer aid so every designed state can be reached
 * without a backend (demo credentials + a fake clock for the upcoming call).
 */
export default function DemoPanel({ children, className = 'left-4' }: { children?: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={cx('fixed bottom-4 z-[80] font-geist', className)}>
      {open ? (
        <div className="anim-pop w-[290px] rounded-xl bg-ink p-4 text-[12px] leading-[17px] text-dark-text shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-white">DEMO CONTROLS</span>
            <button onClick={() => setOpen(false)} aria-label="Close demo controls" className="text-dark-text hover:text-white">
              <X size={14} />
            </button>
          </div>
          <ul className="flex flex-col gap-1.5">
            <li>
              Existing account: <b className="text-white">aanya@example.com</b> / <b className="text-white">Creator@123</b>
            </li>
            <li>Any other email → new account (password needs 8+ chars, a number &amp; a symbol)</li>
            <li>
              Phone OTP: <b className="text-white">123456</b> (anything else shows the error state)
            </li>
            <li>
              Taken usernames: <b className="text-white">admin, maya, mayachen</b>
            </li>
          </ul>
          {children}
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 rounded-full bg-ink/90 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg hover:bg-ink"
        >
          <Flask size={13} /> Demo
        </button>
      )}
    </div>
  )
}
