import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../app/auth-context.jsx'

const inputClasses =
  'mt-2 w-full rounded-[22px] border border-zinc-200/80 bg-white px-4 py-3.5 text-[15px] leading-6 text-zinc-950 outline-none transition-all duration-200 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuthContext()
  const [formState, setFormState] = useState({
    email: '',
    password: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const redirectPath = location.state?.from?.pathname || '/dashboard'

  function handleFieldChange(fieldName, value) {
    setFormState((currentState) => ({
      ...currentState,
      [fieldName]: value,
    }))

    if (errorMessage) {
      setErrorMessage('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      await login(formState)
      navigate(redirectPath, { replace: true })
    } catch (error) {
      setErrorMessage(
        error?.message ?? 'The internal login request could not be completed.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--app-bg)] px-4 py-8 text-zinc-950 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.72),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(226,232,240,0.48),transparent_24%)]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1.05fr)_420px]">
          <section className="rounded-[32px] border border-zinc-200/80 bg-zinc-950 p-8 text-white shadow-[0_32px_80px_-52px_rgba(15,23,42,0.55)] sm:p-10">
            <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-500">
              Internal launcher
            </p>
            <h1 className="mt-5 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Protected entry for DFY Meta Ads Launcher
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">
              Sign in with the configured internal credentials before viewing
              Meta-backed campaigns, ad sets, launcher identity assets, and the
              dry-run review flow.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: 'Protected app entry',
                  value: 'Login required',
                },
                {
                  label: 'Session persistence',
                  value: 'Local restore',
                },
                {
                  label: 'Current scope',
                  value: 'Internal only',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-white/10 bg-white/5 p-4"
                >
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    {item.label}
                  </p>
                  <p className="mt-3 text-base font-medium tracking-tight text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[32px] border border-zinc-200/80 bg-white/92 p-8 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-10">
            <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-500">
              Sign in
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950">
              Internal access only
            </h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">
              Use the configured DFY internal credentials. This MVP auth layer
              is env-backed and intentionally simple so it can be replaced later.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="email"
                  className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={formState.email}
                  onChange={(event) =>
                    handleFieldChange('email', event.target.value)
                  }
                  className={inputClasses}
                  placeholder="admin@doneforyou.internal"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={formState.password}
                  onChange={(event) =>
                    handleFieldChange('password', event.target.value)
                  }
                  className={inputClasses}
                  placeholder="Enter internal password"
                  disabled={isSubmitting}
                />
              </div>

              {errorMessage ? (
                <div className="rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-800">
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center rounded-full border border-zinc-950 bg-zinc-950 px-4 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
