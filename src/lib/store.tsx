import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/**
 * Tiny client-side "backend". Accounts, the signed-in session and onboarding
 * progress live in localStorage so the whole flow can be demoed without a server.
 */

export type Profile = {
  firstName: string
  lastName: string
  username: string
  photo: string | null
}

export type SiteTheme = { color: string; font: string }

type Session = {
  identifier: string // email or phone
  method: 'email' | 'phone'
  profile: Profile | null
  theme: SiteTheme
  bookingsSetup: boolean
}

type State = {
  accounts: Record<string, { password: string }>
  takenUsernames: string[]
  session: Session | null
}

const KEY = 'creators-app-state-v1'

const seed: State = {
  // Demo account for the "existing account" path
  accounts: { 'aanya@example.com': { password: 'Creator@123' } },
  takenUsernames: ['admin', 'creators', 'maya', 'mayachen', 'support'],
  session: null,
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seed
    const parsed = JSON.parse(raw) as State
    return { ...seed, ...parsed, accounts: { ...seed.accounts, ...parsed.accounts } }
  } catch {
    return seed
  }
}

export const DEFAULT_THEME: SiteTheme = { color: '#592eff', font: 'Geist' }

type Ctx = {
  state: State
  accountExists: (email: string) => boolean
  checkPassword: (email: string, pw: string) => boolean
  createAccount: (email: string, pw: string) => void
  signIn: (identifier: string, method: 'email' | 'phone') => void
  signOut: () => void
  saveProfile: (p: Profile) => void
  isUsernameTaken: (u: string) => boolean
  saveTheme: (t: SiteTheme) => void
  setBookingsSetup: (v: boolean) => void
  reset: () => void
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage may be unavailable (private mode) — app still works in memory */
    }
  }, [state])

  const patchSession = useCallback((fn: (s: Session) => Session) => {
    setState((st) => (st.session ? { ...st, session: fn(st.session) } : st))
  }, [])

  const value = useMemo<Ctx>(
    () => ({
      state,
      accountExists: (email) => !!state.accounts[email.trim().toLowerCase()],
      checkPassword: (email, pw) => state.accounts[email.trim().toLowerCase()]?.password === pw,
      createAccount: (email, pw) =>
        setState((st) => ({ ...st, accounts: { ...st.accounts, [email.trim().toLowerCase()]: { password: pw } } })),
      signIn: (identifier, method) =>
        setState((st) => {
          const existing = st.session && st.session.identifier === identifier ? st.session : null
          return {
            ...st,
            session: existing ?? {
              identifier,
              method,
              profile: identifier === 'aanya@example.com' ? { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: null } : null,
              theme: DEFAULT_THEME,
              bookingsSetup: false,
            },
          }
        }),
      signOut: () => setState((st) => ({ ...st, session: null })),
      saveProfile: (p) => {
        setState((st) => ({ ...st, takenUsernames: st.takenUsernames }))
        patchSession((s) => ({ ...s, profile: p }))
      },
      isUsernameTaken: (u) => state.takenUsernames.includes(u.trim().toLowerCase()),
      saveTheme: (t) => patchSession((s) => ({ ...s, theme: t })),
      setBookingsSetup: (v) => patchSession((s) => ({ ...s, bookingsSetup: v })),
      reset: () => setState(seed),
    }),
    [state, patchSession],
  )

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isStrongPassword = (v: string) => v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v) && /[^a-z0-9]/i.test(v)
export const phoneDigits = (v: string) => v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')
export const formatPhone = (v: string) => {
  const d = phoneDigits(v).slice(0, 10)
  return `+91 ${d.slice(0, 5)}${d.length > 5 ? ' ' + d.slice(5) : ''}`.trim()
}
