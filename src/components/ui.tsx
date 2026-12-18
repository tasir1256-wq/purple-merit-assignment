import type { ReactNode } from 'react'
import { ArrowLeft, X } from '@phosphor-icons/react'
import { cx } from '../utils/cx'

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Go back" className="-m-1 self-start rounded p-1 text-muted hover:text-ink">
      <ArrowLeft size={16} />
    </button>
  )
}

export function CloseButton({ onClick, size = 15 }: { onClick: () => void; size?: number }) {
  return (
    <button onClick={onClick} aria-label="Close" className="-m-1 rounded p-1 text-muted hover:bg-subtle hover:text-ink">
      <X size={size} />
    </button>
  )
}

export function IdentityChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="flex h-14 items-center justify-between rounded-lg bg-chip px-4">
      <span className="truncate text-base leading-6 text-text">{value}</span>
      <button type="button" onClick={onEdit} className="text-base leading-6 font-semibold text-ink hover:underline">
        Edit
      </button>
    </div>
  )
}

export function Heading({ title, sub }: { title: string; sub: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-lg leading-7 font-medium text-text">{title}</h1>
      <p className="text-base leading-6 text-muted">{sub}</p>
    </div>
  )
}

export function LetterAvatar({ letter, size = 24, dark }: { letter: string; size?: number; dark?: boolean }) {
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      className={cx('grid shrink-0 place-items-center rounded-full font-semibold', dark ? 'bg-dark-2 text-white' : 'bg-subtle text-text')}
    >
      {letter}
    </span>
  )
}
