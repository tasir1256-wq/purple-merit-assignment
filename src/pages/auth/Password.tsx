import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout, { AuthCard } from './AuthLayout'
import { BackButton, FieldError, Heading, IdentityChip, PasswordToggle, PrimaryButton, TextField } from '../../components/ui'
import { isStrongPassword, useStore } from '../../lib/store'

const Card = ({ children, onSubmit }: { children: React.ReactNode; onSubmit?: (e: FormEvent) => void }) => (
  <AuthLayout>
    <AuthCard>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 p-12 max-sm:p-6">
        {children}
      </form>
    </AuthCard>
  </AuthLayout>
)

function useEmail() {
  const { state } = useLocation() as { state: { email?: string } | null }
  return state?.email ?? null
}

/** 3b — Continue with Email (Existing Account): default / filled / incorrect password */
export function ExistingPassword() {
  const email = useEmail()
  const navigate = useNavigate()
  const { checkPassword, signIn } = useStore()
  const [pw, setPw] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  if (!email) return <Navigate to="/signin" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!pw) return
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      if (!checkPassword(email, pw)) return setError(true)
      signIn(email, 'email')
      navigate('/dashboard/bookings')
    }, 450)
  }

  return (
    <Card onSubmit={submit}>
      <BackButton onClick={() => navigate('/signin')} />
      <IdentityChip value={email} onEdit={() => navigate(`/signin?email=${encodeURIComponent(email)}`)} />
      <Heading title="Enter your password" sub="Welcome back! Enter your password to continue." />
      <div className="flex flex-col gap-2">
        <TextField
          type={shown ? 'text' : 'password'}
          autoComplete="current-password"
          autoFocus
          aria-label="Password"
          placeholder="Enter your password"
          value={pw}
          error={error}
          onChange={(e) => {
            setPw(e.target.value)
            setError(false)
          }}
          right={<PasswordToggle shown={shown} onToggle={() => setShown((s) => !s)} />}
        />
        {error && <FieldError className="pt-1">Incorrect password. Try again or reset it.</FieldError>}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => navigate('/signin/reset', { state: { email } })}
            className="text-base leading-6 font-semibold text-ink hover:underline"
          >
            Forgot password?
          </button>
        </div>
      </div>
      <PrimaryButton type="submit" disabled={!pw} loading={busy}>
        Log In
      </PrimaryButton>
    </Card>
  )
}

/** 3c — Continue with Email (New Account): default / filled / weak password */
export function CreatePassword() {
  const email = useEmail()
  const navigate = useNavigate()
  const { createAccount, signIn } = useStore()
  const [pw, setPw] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  if (!email) return <Navigate to="/signin" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!pw) return
    if (!isStrongPassword(pw)) return setError(true)
    setBusy(true)
    setTimeout(() => {
      createAccount(email, pw)
      signIn(email, 'email')
      navigate('/onboarding/profile')
    }, 450)
  }

  return (
    <Card onSubmit={submit}>
      <BackButton onClick={() => navigate('/signin')} />
      <IdentityChip value={email} onEdit={() => navigate(`/signin?email=${encodeURIComponent(email)}`)} />
      <Heading title="Create a password" sub="You're creating a new Creators.app account." />
      <div className="flex flex-col gap-3">
        <TextField
          type={shown ? 'text' : 'password'}
          autoComplete="new-password"
          autoFocus
          aria-label="Create a password"
          placeholder="Create a password"
          value={pw}
          error={error}
          onChange={(e) => {
            setPw(e.target.value)
            setError(false)
          }}
          right={<PasswordToggle shown={shown} onToggle={() => setShown((s) => !s)} />}
        />
        {error ? (
          <FieldError>Password must be 8+ characters and include a letter, a number, and a symbol.</FieldError>
        ) : (
          <p className="font-inter text-xs leading-[15px] text-placeholder">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>
        )}
      </div>
      <PrimaryButton type="submit" disabled={!pw || error} loading={busy}>
        Create Account
      </PrimaryButton>
    </Card>
  )
}

/** 3b-recovery-1 / 3b-recovery-2 — Reset password request + Check your inbox */
export function ResetPassword() {
  const email = useEmail()
  const navigate = useNavigate()
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState(false)
  if (!email) return <Navigate to="/signin" replace />

  const send = (e?: FormEvent) => {
    e?.preventDefault()
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setSent(true)
    }, 500)
  }

  return (
    <Card onSubmit={sent ? (e) => (e.preventDefault(), navigate('/signin/password', { state: { email } })) : send}>
      <BackButton onClick={() => (sent ? setSent(false) : navigate('/signin/password', { state: { email } }))} />
      <IdentityChip value={email} onEdit={() => navigate(`/signin?email=${encodeURIComponent(email)}`)} />
      {sent ? (
        <>
          <Heading title="Check your inbox" sub={`We've sent a password reset link to ${email}.`} />
          <PrimaryButton type="submit">Back to Log In</PrimaryButton>
          <p className="text-xs leading-4 text-muted">
            {resent ? (
              'Link sent again — check your spam folder too.'
            ) : (
              <>
                Didn't get it?{' '}
                <button type="button" onClick={() => setResent(true)} className="hover:text-ink hover:underline">
                  Resend link
                </button>
              </>
            )}
          </p>
        </>
      ) : (
        <>
          <Heading title="Reset your password" sub="We'll send a reset link to the email above." />
          <PrimaryButton type="submit" loading={busy}>
            Send Reset Link
          </PrimaryButton>
        </>
      )}
    </Card>
  )
}
