import type { ReactNode } from 'react'
import Landing from '../Landing'
import { cx } from '../../components/ui'
import DemoPanel from '../../components/DemoPanel'

/**
 * Every auth/onboarding frame shows the landing page behind a frosted overlay:
 *  - "light"  → white 80% + 4px background blur (3a sign-in screens)
 *  - "heavy"  → white 50% + 18.6px background blur (3b–3f)
 */
export default function AuthLayout({ children, overlay = 'heavy' }: { children: ReactNode; overlay?: 'light' | 'heavy' }) {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <Landing inert />
      </div>
      <div
        className={cx(
          'fixed inset-0',
          overlay === 'light' ? 'bg-white/80 backdrop-blur-[2px]' : 'bg-white/50 backdrop-blur-[9px]',
        )}
      />
      <main className="relative flex min-h-screen items-center justify-center px-4 py-10">{children}</main>
      <DemoPanel />
    </div>
  )
}

/** 560px auth card: 24px radius, #E2E0E6 border, 0 4 12 rgba(0,0,0,.08). */
export function AuthCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        'anim-pop w-full max-w-[560px] overflow-hidden rounded-3xl bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_0_0_0_1px_var(--color-line)]',
        className,
      )}
    >
      {children}
    </div>
  )
}
