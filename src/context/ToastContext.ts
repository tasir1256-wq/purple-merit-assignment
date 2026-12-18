import { createContext, useContext } from 'react'

export type ToastOptions = {
  text: string
  action?: { label: string; onClick: () => void }
  tone?: 'success' | 'dark'
}

export type ToastMessage = ToastOptions & { id: number }

export const ToastContext = createContext<(toast: ToastOptions) => void>(() => {})

export const useToast = () => useContext(ToastContext)
