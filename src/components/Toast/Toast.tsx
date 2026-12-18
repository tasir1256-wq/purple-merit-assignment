import { Check } from '@phosphor-icons/react'
import { cx } from '../../utils/cx'
import type { ToastMessage } from '../../context/ToastContext'

/** C32 / C40b: green (or dark) pill with an optional action such as "Undo". */
export default function Toast({ toast, onDismiss }: { toast: ToastMessage; onDismiss: () => void }) {
  const { text, action, tone } = toast
  return (
    <div
      role="status"
      className={cx(
        'anim-toast pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] leading-[17px] font-medium whitespace-nowrap text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]',
        tone === 'dark' ? 'bg-ink' : 'bg-[#1a9e58]',
      )}
    >
      <Check size={16} weight="bold" />
      <span>{text}</span>
      {action && (
        <button
          onClick={() => {
            action.onClick()
            onDismiss()
          }}
          className="ml-1 font-bold underline underline-offset-2"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
