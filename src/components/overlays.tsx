import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, X } from '@phosphor-icons/react'
import { cx } from './ui'

/* ---------- Toasts (C32 / C40b): green pill, bottom-center ---------- */

type Toast = { id: number; text: string; action?: { label: string; onClick: () => void }; tone?: 'success' | 'dark' }
const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const id = useRef(0)
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const tid = ++id.current
    setToasts((ts) => [...ts.slice(-2), { ...t, id: tid }])
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== tid)), t.action ? 6000 : 3500)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-8 left-[calc(50%+133px)] z-[70] flex -translate-x-1/2 flex-col items-center gap-2 max-lg:left-1/2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cx(
              'anim-toast pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] leading-[17px] font-medium whitespace-nowrap text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]',
              t.tone === 'dark' ? 'bg-ink' : 'bg-[#1a9e58]',
            )}
          >
            <Check size={16} weight="bold" />
            <span>{t.text}</span>
            {t.action && (
              <button
                onClick={() => {
                  t.action!.onClick()
                  setToasts((ts) => ts.filter((x) => x.id !== t.id))
                }}
                className="ml-1 font-bold underline underline-offset-2"
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------- Modal shell: #18171D @ 45% scrim, 18px radius ---------- */

export function Modal({
  children,
  onClose,
  width = 560,
  labelledBy,
}: {
  children: ReactNode
  onClose: () => void
  width?: number
  labelledBy?: string
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="anim-fade fixed inset-0 bg-ink/45" onClick={onClose} />
      <div className="anim-pop relative my-auto w-full rounded-[18px] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.2)]" style={{ maxWidth: width }}>
        {children}
      </div>
    </div>
  )
}

export function CloseX({ onClick, size = 15 }: { onClick: () => void; size?: number }) {
  return (
    <button onClick={onClick} aria-label="Close" className="-m-1 rounded p-1 text-muted hover:bg-subtle hover:text-ink">
      <X size={size} />
    </button>
  )
}

/** Closes a popover when clicking outside of it */
export function useClickOutside<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    setTimeout(() => document.addEventListener('mousedown', h), 0)
    document.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', h)
      document.removeEventListener('keydown', k)
    }
  }, [open, onClose])
  return ref
}
