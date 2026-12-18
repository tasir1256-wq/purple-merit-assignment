import { useId, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeSlash, Warning } from '@phosphor-icons/react'
import { cx } from '../../utils/cx'

type TextFieldProps = ComponentProps<'input'> & {
  label?: string
  error?: boolean
  errorMessage?: ReactNode
  right?: ReactNode
  font?: 'geist' | 'inter'
}

/**
 * 56px text field, 8px radius, #E2E0E6 border; red 1.5px border on error.
 * With a `label` or `errorMessage` it renders them stacked around the input,
 * and `className` goes on that wrapper instead of the input box.
 */
export default function TextField({ label, error, errorMessage, right, className, font = 'geist', id, ...inputProps }: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const invalid = error || !!errorMessage
  const stacked = label || errorMessage

  const field = (
    <div
      className={cx(
        'flex h-14 w-full items-center rounded-lg bg-white px-4 transition-shadow',
        invalid
          ? 'shadow-[inset_0_0_0_1.5px_var(--color-danger)]'
          : 'shadow-[inset_0_0_0_1px_var(--color-line)] focus-within:shadow-[inset_0_0_0_1px_#a6a6ad]',
        !stacked && className,
      )}
    >
      <input
        {...inputProps}
        id={inputId}
        aria-invalid={invalid || undefined}
        className={cx('h-full min-w-0 flex-1 bg-transparent text-base leading-6 text-text outline-none', font === 'inter' ? 'font-inter' : 'font-geist')}
      />
      {right}
    </div>
  )

  if (!stacked) return field

  return (
    <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-[13px] leading-4 font-medium text-muted">
          {label}
        </label>
      )}
      {field}
      {errorMessage && <FieldError>{errorMessage}</FieldError>}
    </div>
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
