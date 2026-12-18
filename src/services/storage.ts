import type { AppState } from '../types/store'

// Accounts, the signed-in session and onboarding progress live in localStorage,
// so the whole flow can be demoed without a server.
const STORAGE_KEY = 'creators-app-state-v1'

export const SEED_STATE: AppState = {
  // Demo account for the "existing account" path
  accounts: { 'aanya@example.com': { password: 'Creator@123' } },
  takenUsernames: ['admin', 'creators', 'maya', 'mayachen', 'support'],
  users: {},
  session: null,
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED_STATE
    const saved = JSON.parse(raw) as AppState
    return { ...SEED_STATE, ...saved, accounts: { ...SEED_STATE.accounts, ...saved.accounts } }
  } catch {
    return SEED_STATE
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // storage may be unavailable (private mode); the app still works in memory
  }
}
