import { Navigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../app/auth-context.jsx'
import RestrictedAccessState from './RestrictedAccessState.jsx'

function AuthStatusScreen({ title, description }) {
  return (
    <div className="min-h-screen bg-[var(--app-bg)] px-4 py-8 text-zinc-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-center justify-center">
        <section className="w-full rounded-[32px] border border-zinc-200/80 bg-white/92 p-8 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-10">
          <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-500">
            Internal access
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
            {description}
          </p>
        </section>
      </div>
    </div>
  )
}

export function RequireAuth({ children }) {
  const { authStatus, isAuthenticated } = useAuthContext()
  const location = useLocation()

  if (authStatus === 'checking') {
    return (
      <AuthStatusScreen
        title="Restoring internal session"
        description="Verifying the locally saved session before the DFY Meta Ads Launcher opens the protected app shell."
      />
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export function PublicOnlyRoute({ children }) {
  const { authStatus, isAuthenticated } = useAuthContext()

  if (authStatus === 'checking') {
    return (
      <AuthStatusScreen
        title="Checking session"
        description="Verifying whether an authenticated internal session already exists before rendering the login page."
      />
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export function RequireAdmin({ children }) {
  const { authStatus, isAdmin } = useAuthContext()

  if (authStatus === 'checking') {
    return (
      <AuthStatusScreen
        title="Checking admin access"
        description="Verifying whether this authenticated session has permission to open the internal admin tools."
      />
    )
  }

  if (!isAdmin) {
    return (
      <RestrictedAccessState
        eyebrow="Admin access required"
        title="This page is limited to admin users"
        description="The internal admin tools are only available to admin sessions. Operators and viewers can continue using the rest of the launcher inside their allowed brand scope."
        actionLabel="Go to dashboard"
        actionTo="/dashboard"
        secondaryLabel="Admin-only route"
        items={[
          {
            eyebrow: 'Why',
            title: 'User permissions live here',
            description:
              'This screen manages internal users, roles, and allowed brand assignments, so it stays restricted to admins only.',
          },
          {
            eyebrow: 'Scope',
            title: 'No other access changed',
            description:
              'Campaign review, history, and launcher flows still work based on the current signed-in role and assigned brands.',
          },
          {
            eyebrow: 'Next step',
            title: 'Return to the main app',
            description:
              'Use the dashboard or brand-aware routes, or ask an admin if you need changes to your role or allowed brand access.',
          },
        ]}
      />
    )
  }

  return children
}
