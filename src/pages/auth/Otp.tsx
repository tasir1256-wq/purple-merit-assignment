import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout, { AuthCard } from './AuthLayout'
import { BackButton, FieldError, Heading, PrimaryButton, cx } from '../../components/ui'
import { useStore } from '../../lib/store'

export const DEMO_OTP = '123456'

/** 3e — OTP Verification: empty / filled / incorrect code */
export default function Otp() {
  const { state } = useLocation() as { state: { phone?: string } | null }
  const phone = state?.phone
  const navigate = useNavigate()
  const { signIn } = useStore()
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [seconds, setSeconds] = useState(30)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  if (!phone) return <Navigate to="/signin?mode=phone" replace />

  const code = digits.join('')
  const complete = code.length === 6

  const setAt = (i: number, v: string) => {
    setError(false)
    setDigits((d) => d.map((x, k) => (k === i ? v : x)))
  }

  const onChange = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, '')
    if (!v) return setAt(i, '')
    if (v.length > 1) return fill(v, i)
    setAt(i, v)
    if (i < 5) refs.current[i + 1]?.focus()
  }

  const fill = (v: string, from = 0) => {
    const chars = v.replace(/\D/g, '').slice(0, 6 - from).split('')
    setError(false)
    setDigits((d) => d.map((x, k) => (k >= from && k - from < chars.length ? chars[k - from] : x)))
    refs.current[Math.min(from + chars.length, 5)]?.focus()
  }

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      setAt(i - 1, '')
      refs.current[i - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!complete) return
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      if (code !== DEMO_OTP) return setError(true)
      signIn(phone, 'phone')
      navigate('/onboarding/profile')
    }, 450)
  }

  return (
    <AuthLayout>
      <AuthCard>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6 p-12 max-sm:p-6">
          <BackButton onClick={() => navigate('/signin?mode=phone')} />
          <Heading title="Enter verification code" sub={`We sent a 6-digit code to ${phone}.`} />
          <div className="flex justify-between gap-2" onPaste={(e: ClipboardEvent) => (e.preventDefault(), fill(e.clipboardData.getData('text')))}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el
                }}
                value={d}
                autoFocus={i === 0}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                aria-label={`Digit ${i + 1}`}
                maxLength={6}
                onChange={(e) => onChange(i, e.target.value)}
                onKeyDown={(e) => onKey(i, e)}
                onFocus={(e) => e.target.select()}
                className={cx(
                  'size-14 min-w-0 rounded-lg bg-white text-center font-inter text-xl font-medium outline-none transition-shadow',
                  error
                    ? 'text-danger shadow-[inset_0_0_0_1.5px_var(--color-danger)]'
                    : 'text-ink shadow-[inset_0_0_0_1px_var(--color-line)] focus:shadow-[inset_0_0_0_1px_#a6a6ad]',
                )}
              />
            ))}
          </div>
          {error && <FieldError>That code didn't match. Try again.</FieldError>}
          <p className="text-center text-xs leading-4 text-muted">
            Didn't get a code?{' '}
            {seconds > 0 ? (
              <span className="text-text">Resend in 00:{String(seconds).padStart(2, '0')}</span>
            ) : (
              <button
                type="button"
                className="text-text underline-offset-2 hover:underline"
                onClick={() => {
                  setSeconds(30)
                  setDigits(Array(6).fill(''))
                  setError(false)
                  refs.current[0]?.focus()
                }}
              >
                Resend code
              </button>
            )}
          </p>
          <PrimaryButton type="submit" disabled={!complete} loading={busy}>
            Verify
          </PrimaryButton>
        </form>
      </AuthCard>
    </AuthLayout>
  )
}
