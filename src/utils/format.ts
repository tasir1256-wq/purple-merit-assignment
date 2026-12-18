import type { CallKind } from '../types/calls'

export const inr = (amount: number) => '₹' + amount.toLocaleString('en-IN')

export const kindLabel = (kind: CallKind) => (kind === 'video' ? 'Video' : 'Voice')
