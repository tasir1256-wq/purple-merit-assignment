import { Suspense, lazy, type ReactNode } from 'react'
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import Landing from './pages/Landing'
import SignIn from './pages/auth/SignIn'
import { CreatePassword, ExistingPassword, ResetPassword } from './pages/auth/Password'
import Otp from './pages/auth/Otp'
import Profile from './pages/onboarding/Profile'

// heavier screens are code-split
const Website = lazy(() => import('./pages/onboarding/Website'))
const PublicSite = lazy(() => import('./pages/PublicSite'))
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'))
const L = ({ children }: { children: ReactNode }) => <Suspense fallback={<div className="min-h-screen bg-white" />}>{children}</Suspense>

const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/signin', element: <SignIn /> },
  { path: '/signin/password', element: <ExistingPassword /> },
  { path: '/signin/create', element: <CreatePassword /> },
  { path: '/signin/reset', element: <ResetPassword /> },
  { path: '/signin/otp', element: <Otp /> },
  { path: '/onboarding/profile', element: <Profile /> },
  { path: '/onboarding/website', element: <L><Website /></L> },
  { path: '/u/:handle', element: <L><PublicSite /></L> },
  { path: '/dashboard/*', element: <L><Dashboard /></L> },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  )
}
