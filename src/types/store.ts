export type Profile = {
  firstName: string
  lastName: string
  username: string
  photo: string | null
}

export type SiteTheme = { color: string; font: string }

export type SignInMethod = 'email' | 'phone'

export type Session = {
  identifier: string // email or phone
  method: SignInMethod
  profile: Profile | null
  theme: SiteTheme
  bookingsSetup: boolean
}

export type AppState = {
  accounts: Record<string, { password: string }>
  takenUsernames: string[]
  // each signed-in user's data, by email or phone, so it survives signing out
  users: Record<string, Session>
  session: Session | null
}
