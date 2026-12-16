import priya from '../assets/avatar-priya.png'
import rohan from '../assets/avatar-rohan.png'
import kabir from '../assets/avatar-kabir.png'
import ananya from '../assets/avatar-ananya.png'
import meera from '../assets/avatar-meera.png'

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

export const REQUESTS: CallRequest[] = [
  {
    id: 'r1',
    name: 'Priya Sharma',
    first: 'Priya',
    avatar: priya,
    kind: 'video',
    minutes: 30,
    handle: '@priya.wellness',
    note: 'First-time booking',
    fanSince: 'Aug 2026',
    firstTime: true,
    price: 1500,
    when: 'Thu, Oct 8 · 4:00 – 4:30 PM',
    whenShort: 'Thu, Oct 8 · 4:00 PM',
    respondIn: '22h',
    conflict: '1 other request for this time · the first one you accept gets the slot',
    message: '“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”',
  },
  {
    id: 'r2',
    name: 'Rohan Mehta',
    first: 'Rohan',
    avatar: rohan,
    kind: 'voice',
    minutes: 15,
    handle: '@rohan.lifts',
    note: 'Booked 2 calls before',
    fanSince: 'Mar 2026',
    firstTime: false,
    price: 800,
    when: 'Fri, Oct 9 · 11:00 – 11:15 AM',
    whenShort: 'Fri, Oct 9 · 11:00 AM',
    respondIn: '40h',
    message: '“Quick fitness Q&A, following up on your last reel.”',
  },
]

export const UPCOMING: UpcomingCall[] = [
  { id: 'u1', name: 'Kabir Singh', avatar: kabir, kind: 'video', minutes: 30, dayLabel: 'TODAY', date: 5, time: '4:00 – 4:30 PM', price: 1500, today: true },
  { id: 'u2', name: 'Ananya Rao', avatar: ananya, kind: 'voice', minutes: 15, dayLabel: 'WED', date: 7, time: '6:00 – 6:15 PM', price: 800 },
  { id: 'u3', name: 'Meera Iyer', avatar: meera, kind: 'video', minutes: 30, dayLabel: 'SAT', date: 10, time: '12:00 – 12:30 PM', price: 1500 },
]

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const kindLabel = (k: CallKind) => (k === 'video' ? 'Video' : 'Voice')

/** Demo clock for the next call (Kabir, today 4:00 PM) */
export type CallPhase = 'later' | 'soon' | 'live'
