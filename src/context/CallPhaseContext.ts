import { createContext, useContext } from 'react'
import type { CallPhase } from '../types/calls'

export const CallPhaseContext = createContext<{ phase: CallPhase; setPhase: (phase: CallPhase) => void }>({
  phase: 'later',
  setPhase: () => {},
})

export const useCallPhase = () => useContext(CallPhaseContext)
