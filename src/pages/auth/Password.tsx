import { useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout, { AuthCard } from './AuthLayout'
import { BackButton, Heading, IdentityChip } from '../../components/ui'
import { PrimaryButton } from '../../components/Button/Button'
import TextField, { FieldError, PasswordToggle } from '../../components/TextField/TextField'
import { useStore } from '../../context/StoreContext'
import { isStrongPassword } from '../../utils/validation'

const Card = ({ children, onSubmit }: { children: ReactNode; onSubmit: (e: FormEvent) => void }) => (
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
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  if (!email) return <Navigate to="/signin" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!password) return
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      if (!checkPassword(email, password)) return setError(true)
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
          value={password}
          error={error}
          onChange={(e) => {
            setPassword(e.target.value)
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
      <PrimaryButton type="submit" disabled={!password} loading={busy}>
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
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  if (!email) return <Navigate to="/signin" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!password) return
    if (!isStrongPassword(password)) return setError(true)
    setBusy(true)
    setTimeout(() => {
      createAccount(email, password)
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
          value={password}
          error={error}
          onChange={(e) => {
            setPassword(e.target.value)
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
      <PrimaryButton type="submit" disabled={!password || error} loading={busy}>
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

  const backToLogin = () => navigate('/signin/password', { state: { email } })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (sent) return backToLogin()
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setSent(true)
    }, 500)
  }

  return (
    <Card onSubmit={submit}>
      <BackButton onClick={() => (sent ? setSent(false) : backToLogin())} />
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
