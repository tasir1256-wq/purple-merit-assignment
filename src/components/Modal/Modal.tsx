import { useEffect, type ReactNode } from 'react'

type ModalProps = {
  children: ReactNode
  onClose: () => void
  width?: number
  labelledBy?: string
}

/** Centered dialog over a #18171D @ 45% scrim, 18px radius. Closes on Escape or a scrim click. */
export default function Modal({ children, onClose, width = 560, labelledBy }: ModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div className="anim-fade fixed inset-0 bg-ink/45" onClick={onClose} />
      <div className="anim-pop relative my-auto w-full rounded-[18px] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.2)]" style={{ maxWidth: width }}>
        {children}
      </div>
    </div>
  )
}
