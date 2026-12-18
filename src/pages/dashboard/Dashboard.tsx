import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { List, VideoCamera } from '@phosphor-icons/react'
import Sidebar from '../../components/Sidebar'
import DemoPanel from '../../components/DemoPanel'
import ToastProvider from '../../components/Toast/ToastProvider'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/Button/Button'
import { CloseButton, LetterAvatar } from '../../components/ui'
import { cx } from '../../utils/cx'
import { useStore } from '../../context/StoreContext'
import { CallPhaseContext } from '../../context/CallPhaseContext'
import type { CallPhase } from '../../types/calls'
import BookingsIntro from './BookingsIntro'
import Calls from './Calls'
import Availability from './Availability'
import Placeholder from './Placeholder'

function Bookings() {
  const { state } = useStore()
  return state.session?.bookingsSetup ? <Calls /> : <BookingsIntro />
}

/** C51 / C51b — "Any page" call notifications (top-right) */
function CallNotification({ phase, onDismiss }: { phase: CallPhase; onDismiss: () => void }) {
  const navigate = useNavigate()
  const toast = useToast()
  if (phase === 'later') return null
  const live = phase === 'live'
  return (
    <div className="anim-pop fixed top-6 right-6 z-[55] flex w-[360px] max-w-[calc(100vw-48px)] flex-col gap-3 rounded-2xl bg-white p-[17px] shadow-[0_12px_32px_rgba(0,0,0,0.18),inset_0_0_0_1px_var(--color-line)]">
      <div className="flex gap-3">
        <LetterAvatar letter="K" size={40} />
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          {live ? (
            <span className="flex items-center gap-1.5 text-[11px] leading-[14px] font-semibold tracking-[0.04em] text-[#be2828]">
              <span className="size-2 rounded-full bg-[#d94848]" /> LIVE NOW
            </span>
          ) : (
            <span className="text-[11px] leading-[14px] font-semibold tracking-[0.04em] text-muted">STARTS IN 10 MIN</span>
          )}
          <span className="text-[15px] leading-5 font-semibold text-ink">
            {live ? 'Kabir is waiting — your call has started' : 'Your call with Kabir is coming up'}
          </span>
          <span className="text-xs leading-4 text-muted">Kabir Singh · Video · 30 min</span>
        </div>
        <CloseButton onClick={onDismiss} size={13} />
      </div>
      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={() => {
            onDismiss()
            if (!live) toast({ text: 'We’ll remind you again in 5 min', tone: 'dark' })
          }}
        >
          {live ? 'Dismiss' : 'Remind me in 5 min'}
        </Button>
        <Button
          variant={live ? 'danger' : 'primary'}
          className={cx('flex-1', live && 'bg-[#d94848]')}
          onClick={() => {
            onDismiss()
            navigate('/dashboard/bookings')
            toast({ text: live ? 'Joining call with Kabir…' : 'Opening lobby — check your camera and mic', tone: 'dark' })
          }}
        >
          <VideoCamera size={14} /> {live ? 'Join now' : 'Open lobby'}
        </Button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { state } = useStore()
  const [phase, setCurrentPhase] = useState<CallPhase>('later')
  const [showNotification, setShowNotification] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  if (!state.session) return <Navigate to="/signin" replace />

  const setPhase = (next: CallPhase) => {
    setCurrentPhase(next)
    setShowNotification(next !== 'later')
  }

  return (
    <CallPhaseContext.Provider value={{ phase, setPhase }}>
      <ToastProvider>
        <div className="flex min-h-screen bg-white">
          <div className="sticky top-0 h-screen max-lg:hidden">
            <Sidebar />
          </div>
          {navOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="anim-fade absolute inset-0 bg-ink/45" onClick={() => setNavOpen(false)} />
              <div className="absolute inset-y-0 left-0">
                <Sidebar onNavigate={() => setNavOpen(false)} />
              </div>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3 px-5 pt-4 lg:hidden">
              <button aria-label="Open menu" onClick={() => setNavOpen(true)} className="rounded-lg p-2 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <List size={18} />
              </button>
              <span className="font-semibold">Creators.app</span>
            </div>
            <Routes>
              <Route index element={<Navigate to="bookings" replace />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="bookings/availability" element={<Availability />} />
              <Route path="home" element={<Placeholder greeting />} />
              <Route path="*" element={<Placeholder />} />
            </Routes>
          </div>
        </div>
        {showNotification && <CallNotification phase={phase} onDismiss={() => setShowNotification(false)} />}
        <DemoPanel className="left-4 lg:left-[282px]">
          <div className="mt-3 border-t border-white/10 pt-3">
            <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.06em] text-white">KABIR’S CALL (TODAY 4:00 PM)</span>
            <div className="flex gap-1">
              {(
                [
                  ['later', 'In 2h 15m'],
                  ['soon', '10 min before'],
                  ['live', 'Started'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setPhase(value)}
                  className={cx('flex-1 rounded-md px-2 py-1.5 text-[11px] font-semibold', phase === value ? 'bg-white text-ink' : 'bg-white/10 text-white hover:bg-white/20')}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </DemoPanel>
      </ToastProvider>
    </CallPhaseContext.Provider>
  )
}
