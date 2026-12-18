import { Suspense, lazy, type ComponentType } from 'react'
import { Navigate, createBrowserRouter } from 'react-router-dom'
import Landing from '../pages/Landing'
import SignIn from '../pages/auth/SignIn'
import { CreatePassword, ExistingPassword, ResetPassword } from '../pages/auth/Password'
import Otp from '../pages/auth/Otp'
import Profile from '../pages/onboarding/Profile'

// heavier screens are code-split
const Website = lazy(() => import('../pages/onboarding/Website'))
const PublicSite = lazy(() => import('../pages/PublicSite'))
const Dashboard = lazy(() => import('../pages/dashboard/Dashboard'))

const withSuspense = (Page: ComponentType) => (
  <Suspense fallback={<div className="min-h-screen bg-white" />}>
    <Page />
  </Suspense>
)

export const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/signin', element: <SignIn /> },
  { path: '/signin/password', element: <ExistingPassword /> },
  { path: '/signin/create', element: <CreatePassword /> },
  { path: '/signin/reset', element: <ResetPassword /> },
  { path: '/signin/otp', element: <Otp /> },
  { path: '/onboarding/profile', element: <Profile /> },
  { path: '/onboarding/website', element: withSuspense(Website) },
  { path: '/u/:handle', element: withSuspense(PublicSite) },
  { path: '/dashboard/*', element: withSuspense(Dashboard) },
  { path: '*', element: <Navigate to="/" replace /> },
])
