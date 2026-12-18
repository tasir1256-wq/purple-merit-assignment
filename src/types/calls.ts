export type CallKind = 'video' | 'voice'

export type CallRequest = {
  id: string
  name: string
  first: string
  avatar: string
  kind: CallKind
  minutes: number
  handle: string
  note: string
  fanSince: string
  firstTime: boolean
  price: number
  when: string
  whenShort: string
  respondIn: string
  conflict?: string
  message: string
}

export type UpcomingCall = {
  id: string
  name: string
  avatar: string
  kind: CallKind
  minutes: number
  dayLabel: string // TODAY / WED / SAT
  date: number
  time: string
  price: number
  today?: boolean
}

/** Where the demo clock is relative to the next call (Kabir, today 4:00 PM) */
export type CallPhase = 'later' | 'soon' | 'live'
