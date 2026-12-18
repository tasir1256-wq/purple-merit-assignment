import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../utils/cx'

type PrimaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'dark' | 'brand' | 'muted'
  loading?: boolean
}

const TONE_CLASS = {
  dark: 'bg-ink hover:bg-[#2a2930]',
  brand: 'bg-brand hover:bg-[#4a22e8]',
  muted: 'bg-[#8a8a94]',
}

/** Full-width 48px button for the auth and onboarding cards. Disabled = #E5E5E8 / #A6A6AD. */
export function PrimaryButton({ className, tone = 'dark', loading, disabled, children, ...rest }: PrimaryButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cx(
        'flex h-12 w-full items-center justify-center gap-2 rounded-lg px-6 text-base leading-6 font-semibold transition-colors',
        disabled ? 'bg-disabled text-disabled-text' : cx(TONE_CLASS[tone], 'text-white'),
        className,
      )}
    >
      {loading && <span className="anim-spin size-4 rounded-full border-2 border-white/40 border-t-white" />}
      {children}
    </button>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'danger-outline' | 'ghost'
  size?: 'sm' | 'md'
  pill?: boolean
}

const VARIANT_CLASS = {
  primary: 'bg-ink text-white hover:bg-[#2a2930]',
  secondary: 'bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:bg-[#fafafa]',
  danger: 'bg-[#e5484d] text-white hover:bg-[#d93d42]',
  'danger-outline': 'bg-white text-[#e5484d] shadow-[inset_0_0_0_1px_#e5484d] hover:bg-[#fff5f5]',
  ghost: 'text-ink hover:bg-subtle',
}

const SIZE_CLASS = {
  sm: 'h-[35px] px-3.5 text-[13px] leading-[17px]',
  md: 'h-10 px-[18px] text-sm leading-[18px]',
}

/** Compact dashboard button (Geist, 13–14px). */
export default function Button({ variant = 'secondary', size = 'sm', pill, className, children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors disabled:opacity-60',
        pill ? 'rounded-full' : 'rounded-[10px]',
        SIZE_CLASS[size],
        VARIANT_CLASS[variant],
        className,
      )}
    >
      {children}
    </button>
  )
}
