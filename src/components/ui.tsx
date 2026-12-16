import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { ArrowLeft, Eye, EyeSlash, Warning } from '@phosphor-icons/react'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ---------- Auth (Geist) primitives — 3a–3e frames ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'dark' | 'brand' | 'muted'; loading?: boolean }

/** 48px primary button. Disabled = #E5E5E8 / #A6A6AD, active = #18171D (or brand purple). */
export function PrimaryButton({ className, tone = 'dark', loading, disabled, children, ...rest }: BtnProps) {
  const bg = tone === 'brand' ? 'bg-brand hover:bg-[#4a22e8]' : tone === 'muted' ? 'bg-[#8a8a94]' : 'bg-ink hover:bg-[#2a2930]'
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        'flex h-12 w-full items-center justify-center gap-2 rounded-lg px-6 text-base leading-6 font-semibold transition-colors',
        disabled ? 'bg-disabled text-disabled-text' : cx(bg, 'text-white'),
        className,
      )}
    >
      {loading && <span className="anim-spin size-4 rounded-full border-2 border-white/40 border-t-white" />}
      {children}
    </button>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean
  right?: ReactNode
  font?: 'geist' | 'inter'
}

/** 56px text field, 8px radius, #E2E0E6 border; red 1.5px border on error. */
export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField(
  { error, right, className, font = 'geist', ...rest },
  ref,
) {
  return (
    <div
      className={cx(
        'flex h-14 w-full items-center rounded-lg bg-white px-4 transition-shadow',
        error
          ? 'shadow-[inset_0_0_0_1.5px_var(--color-danger)]'
          : 'shadow-[inset_0_0_0_1px_var(--color-line)] focus-within:shadow-[inset_0_0_0_1px_#a6a6ad]',
        className,
      )}
    >
      <input
        ref={ref}
        {...rest}
        className={cx(
          'h-full min-w-0 flex-1 bg-transparent text-base leading-6 text-text outline-none',
          font === 'inter' ? 'font-inter' : 'font-geist',
        )}
      />
      {right}
    </div>
  )
})

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'Hide password' : 'Show password'}
      className="ml-2 grid size-5 shrink-0 place-items-center text-text"
    >
      {shown ? <EyeSlash size={20} /> : <Eye size={20} />}
    </button>
  )
}

export function FieldError({ children, className, tone = 'danger' }: { children: ReactNode; className?: string; tone?: 'danger' | 'deep' }) {
  return (
    <div role="alert" className={cx('flex items-center gap-1.5 font-inter text-xs leading-[15px]', className)}>
      <Warning size={14} className={tone === 'deep' ? 'text-danger-2' : 'text-text'} />
      <span className={tone === 'deep' ? 'text-danger-text' : 'text-danger'}>{children}</span>
    </div>
  )
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Go back" className="-m-1 self-start rounded p-1 text-muted hover:text-ink">
      <ArrowLeft size={16} />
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

/* ---------- Dashboard (Geist, 13px) buttons ---------- */

type DBtn = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'danger-outline' | 'ghost'
  size?: 'sm' | 'md'
  pill?: boolean
}

export function Btn({ variant = 'secondary', size = 'sm', pill, className, children, ...rest }: DBtn) {
  const v = {
    primary: 'bg-ink text-white hover:bg-[#2a2930]',
    secondary: 'bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-[#fafafa]',
    danger: 'bg-[#e5484d] text-white hover:bg-[#d93d42]',
    'danger-outline': 'bg-white text-[#e5484d] shadow-[inset_0_0_0_1px_#e5484d] hover:bg-[#fff5f5]',
    ghost: 'text-ink hover:bg-subtle',
  }[variant]
  const s = size === 'md' ? 'h-10 px-[18px] text-sm leading-[18px]' : 'h-[35px] px-3.5 text-[13px] leading-[17px]'
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors disabled:opacity-60',
        pill ? 'rounded-full' : 'rounded-[10px]',
        s,
        v,
        className,
      )}
    >
      {children}
    </button>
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
