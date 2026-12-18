import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SEED_STATE, loadState, saveState } from '../services/storage'
import type { AppState, Profile, Session, SignInMethod, SiteTheme } from '../types/store'

export const DEFAULT_THEME: SiteTheme = { color: '#592eff', font: 'Geist' }

const DEMO_EMAIL = 'aanya@example.com'
const DEMO_PROFILE: Profile = { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo: null }

const normalizeEmail = (email: string) => email.trim().toLowerCase()

type StoreValue = {
  state: AppState
  accountExists: (email: string) => boolean
  checkPassword: (email: string, password: string) => boolean
  createAccount: (email: string, password: string) => void
  signIn: (identifier: string, method: SignInMethod) => void
  hasProfile: (identifier: string) => boolean
  signOut: () => void
  saveProfile: (profile: Profile) => void
  isUsernameTaken: (username: string) => boolean
  saveTheme: (theme: SiteTheme) => void
  setBookingsSetup: (done: boolean) => void
  reset: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => saveState(state), [state])

  const updateSession = useCallback((update: (session: Session) => Session) => {
    setState((current) => {
      if (!current.session) return current
      const session = update(current.session)
      return { ...current, session, users: { ...current.users, [session.identifier]: session } }
    })
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      accountExists: (email) => !!state.accounts[normalizeEmail(email)],
      checkPassword: (email, password) => state.accounts[normalizeEmail(email)]?.password === password,
      createAccount: (email, password) =>
        setState((current) => ({ ...current, accounts: { ...current.accounts, [normalizeEmail(email)]: { password } } })),
      signIn: (identifier, method) =>
        setState((current) => {
          const returning = current.session?.identifier === identifier ? current.session : current.users[identifier]
          return {
            ...current,
            session: returning ?? {
              identifier,
              method,
              profile: identifier === DEMO_EMAIL ? DEMO_PROFILE : null,
              theme: DEFAULT_THEME,
              bookingsSetup: false,
            },
          }
        }),
      hasProfile: (identifier) => !!state.users[identifier]?.profile,
      signOut: () => setState((current) => ({ ...current, session: null })),
      saveProfile: (profile) => updateSession((session) => ({ ...session, profile })),
      isUsernameTaken: (username) => state.takenUsernames.includes(username.trim().toLowerCase()),
      saveTheme: (theme) => updateSession((session) => ({ ...session, theme })),
      setBookingsSetup: (done) => updateSession((session) => ({ ...session, bookingsSetup: done })),
      reset: () => setState(SEED_STATE),
    }),
    [state, updateSession],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used inside StoreProvider')
  return store
}
