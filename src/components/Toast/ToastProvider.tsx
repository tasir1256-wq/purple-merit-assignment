import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastMessage, type ToastOptions } from '../../context/ToastContext'
import Toast from './Toast'

const MAX_VISIBLE = 3

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const lastId = useRef(0)

  const dismiss = useCallback((id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)), [])

  const show = useCallback(
    (options: ToastOptions) => {
      const id = ++lastId.current
      setToasts((current) => [...current.slice(-(MAX_VISIBLE - 1)), { ...options, id }])
      setTimeout(() => dismiss(id), options.action ? 6000 : 3500)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed bottom-8 left-[calc(50%+133px)] z-[70] flex -translate-x-1/2 flex-col items-center gap-2 max-lg:left-1/2">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
