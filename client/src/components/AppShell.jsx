import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuthContext } from '../app/auth-context.jsx'
import { useBrandContext } from '../app/brand-context.jsx'
import { useCampaignContext } from '../app/campaign-context.jsx'
import { useAdSetContext } from '../app/adset-context.jsx'
import {
  getActiveNavigationItem,
  getNavigationItemsForUser,
} from '../app/navigation.js'

function getDesktopNavClasses(isActive) {
  return [
    'group flex items-start gap-3 rounded-2xl border px-4 py-3 transition-all duration-200 hover:-translate-y-0.5',
    isActive
      ? 'border-zinc-100 bg-white text-zinc-950 shadow-[0_18px_42px_-28px_rgba(255,255,255,0.72)] ring-1 ring-white/10'
      : 'border-transparent text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100 hover:shadow-[0_18px_40px_-32px_rgba(15,23,42,0.55)]',
  ].join(' ')
}

function getMobileNavClasses(isActive) {
  return [
    'inline-flex min-w-fit rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200',
    isActive
      ? 'border-zinc-950 bg-zinc-950 text-white shadow-[0_14px_32px_-24px_rgba(15,23,42,0.45)]'
      : 'border-zinc-200 bg-white text-zinc-700 hover:-translate-y-0.5 hover:border-zinc-950/30 hover:bg-zinc-50 hover:text-zinc-950',
  ].join(' ')
}

function AppShell() {
  const location = useLocation()
  const {
    currentUser,
    currentUserRoleLabel,
    canUseLauncherActions,
    isAdmin,
    logout,
  } = useAuthContext()
  const availableNavigationItems = getNavigationItemsForUser(currentUser)
  const activeItem = getActiveNavigationItem(location.pathname, currentUser)
  const { hasAccessibleBrands, selectedBrand } = useBrandContext()
  const { selectedCampaign } = useCampaignContext()
  const { selectedAdSetCount } = useAdSetContext()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    if (isLoggingOut) {
      return
    }

    setIsLoggingOut(true)

    try {
      await logout()
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-zinc-950">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.72),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(226,232,240,0.48),transparent_24%)]" />

      <div className="relative flex min-h-screen">
        <aside className="hidden w-80 shrink-0 border-r border-zinc-200/70 bg-zinc-950 px-6 py-8 text-zinc-100 lg:flex lg:flex-col">
          <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.65)]">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white text-lg font-semibold text-zinc-950">
                D
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Internal launcher
                </p>
                <h1 className="mt-1 text-lg font-semibold tracking-tight text-white">
                  DFY Meta Ads Launcher
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-zinc-400">
              Guided workflow foundation for running ads inside existing Meta
              campaigns and ad sets with less operator error.
            </p>
          </div>

          <nav className="mt-8 flex flex-col gap-2">
            {availableNavigationItems.map((item, index) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => getDesktopNavClasses(isActive)}
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={[
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-semibold transition-colors duration-200',
                        isActive
                          ? 'border-zinc-200 bg-zinc-100 text-zinc-950'
                          : 'border-zinc-800 bg-zinc-900 text-zinc-500 group-hover:border-zinc-700 group-hover:text-zinc-300',
                      ].join(' ')}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold tracking-tight">
                        {item.label}
                      </p>
                      <p
                        className={[
                          'mt-1 text-xs leading-5 transition-colors duration-200',
                          isActive ? 'text-zinc-600' : 'text-zinc-500',
                        ].join(' ')}
                      >
                        {item.description}
                      </p>
                    </div>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto rounded-[28px] border border-white/10 bg-white/5 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Session
                </p>
                <p className="mt-3 text-base font-medium text-white">
                  {currentUser?.name ?? 'Internal operator'}
                </p>
                <p className="mt-1 text-sm leading-6 text-zinc-400">
                  {currentUser?.email ?? 'internal@doneforyou'}
                </p>
                {currentUserRoleLabel ? (
                  <span className="mt-3 inline-flex rounded-full border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300">
                    {currentUserRoleLabel}
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex rounded-full border border-white/10 bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-800 disabled:bg-zinc-900 disabled:text-zinc-500"
              >
                {isLoggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </div>

            <div className="my-5 border-t border-white/10" />

            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Brand context
            </p>

                {selectedBrand ? (
              <>
                <p className="mt-3 text-base font-medium text-white">
                  {selectedBrand.name}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  {selectedBrand.adAccountName}
                  <br />
                  {selectedBrand.pageName}
                  {' / '}
                  {selectedBrand.instagramHandle}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300">
                    {selectedBrand.activeCampaigns} active campaigns
                  </span>
                  <span className="rounded-full border border-white/10 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300">
                    {selectedBrand.leadForms.length} lead forms
                  </span>
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-zinc-900/80 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Selected campaign
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {selectedCampaign
                      ? selectedCampaign.name
                      : 'No campaign selected'}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">
                    {selectedCampaign
                      ? `${selectedCampaign.objectiveLabel} / ${selectedCampaign.status}`
                      : 'Choose an active campaign before opening Launcher.'}
                  </p>
                </div>

                <div className="mt-3 rounded-2xl border border-white/10 bg-zinc-900/80 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Selected ad sets
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {selectedAdSetCount > 0
                      ? `${selectedAdSetCount} ad sets selected`
                      : 'No ad sets selected'}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">
                    {selectedAdSetCount > 0
                      ? 'Launcher can move to the next placeholder step.'
                      : 'Choose one or more ad sets after selecting a campaign.'}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    to="/brands"
                    className="inline-flex rounded-full border border-white/10 bg-white px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:bg-zinc-100"
                  >
                    Change brand
                  </Link>
                  <Link
                    to="/campaigns"
                    className="inline-flex rounded-full border border-white/10 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
                  >
                    {selectedCampaign ? 'Change campaign' : 'Choose campaign'}
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="mt-3 text-base font-medium text-white">
                  No brand selected
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  {hasAccessibleBrands
                    ? 'Choose a brand first to unlock campaign review, launcher steps, and history in the correct account context.'
                    : 'This session does not currently have any assigned brand access, so the rest of the app stays scoped down safely.'}
                </p>
                <Link
                  to="/brands"
                  className="mt-5 inline-flex rounded-full border border-white/10 bg-white px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:bg-zinc-100"
                >
                  {hasAccessibleBrands ? 'Choose brand' : 'Review brand access'}
                </Link>
              </>
            )}
          </div>
        </aside>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-zinc-200/70 bg-white/80 backdrop-blur-xl">
            <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-zinc-500 lg:hidden">
                    <span>DFY Meta Ads Launcher</span>
                    <span className="h-1 w-1 rounded-full bg-zinc-300" />
                    <span>Internal</span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Product foundation
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
                      {activeItem.label}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-600 sm:text-base">
                      {activeItem.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {currentUser ? (
                    <>
                      <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                        {currentUser.name}
                      </span>
                      {currentUserRoleLabel ? (
                        <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                          {currentUserRoleLabel}
                        </span>
                      ) : null}
                      <span
                        className={[
                          'rounded-full border px-3 py-1.5 text-xs font-medium',
                          canUseLauncherActions
                            ? 'border-zinc-200 bg-white text-zinc-600'
                            : 'border-amber-200 bg-amber-50 text-amber-700',
                        ].join(' ')}
                      >
                        {canUseLauncherActions
                          ? 'Launcher enabled'
                          : 'Launcher read-only'}
                      </span>
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors duration-200 hover:border-zinc-950/30 hover:bg-zinc-50 hover:text-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
                      >
                        {isLoggingOut ? 'Signing out...' : 'Logout'}
                      </button>
                    </>
                  ) : null}
                  <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                    Premium shell
                  </span>
                  {isAdmin ? (
                    <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                      Admin tools enabled
                    </span>
                  ) : null}

                  {selectedBrand ? (
                    <>
                      <span className="rounded-full border border-zinc-200 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white">
                        {selectedBrand.name}
                      </span>
                      <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                        {selectedBrand.adAccountName}
                      </span>
                      {selectedCampaign ? (
                        <span className="max-w-[240px] truncate rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                          {selectedCampaign.name}
                        </span>
                      ) : null}
                      {selectedAdSetCount > 0 ? (
                        <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                          {selectedAdSetCount} ad sets
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <Link
                      to="/brands"
                      className="rounded-full border border-zinc-200 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
                    >
                      Choose brand
                    </Link>
                  )}
                </div>
              </div>

              <nav className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
                {availableNavigationItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => getMobileNavClasses(isActive)}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </header>

          <main className="flex-1">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

export default AppShell
