import { Link } from 'react-router-dom'
import { useAuthContext } from '../app/auth-context.jsx'
import { useBrandContext } from '../app/brand-context.jsx'
import RestrictedAccessState from '../components/RestrictedAccessState.jsx'

function BrandsPage() {
  const { currentUserRoleLabel } = useAuthContext()
  const {
    brands,
    brandsError,
    brandsStatus,
    hasAccessibleBrands,
    brandAccessNotice,
    dismissBrandAccessNotice,
    refreshBrands,
    selectedBrand,
    selectedBrandId,
    selectBrand,
    clearSelectedBrand,
  } = useBrandContext()

  return (
    <section className="flex flex-col gap-6">
      <div className="overflow-hidden rounded-[30px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              Brand context
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Choose the brand before anything else
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              This screen establishes the shared brand context used by the rest
              of the app. Brand data now comes from the backend and only
              includes brands allowed for this signed-in session, while the
              current selection still restores from localStorage when it remains
              valid.
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Current selection
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              {selectedBrand ? selectedBrand.name : 'No brand selected'}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              {selectedBrand
                ? 'Campaigns, Launcher, and History now resolve against this shared brand context.'
                : hasAccessibleBrands
                  ? 'Select a brand here to unlock the dependent routes in the correct account context.'
                  : 'This session does not currently have any assigned brand access.'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-zinc-200/80 bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Allowed brands
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {brandsStatus === 'loading'
                ? 'Loading...'
                : brandsStatus === 'error'
                  ? 'Unavailable'
                  : `${brands.length} available`}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              The backend already filters this list to the brands this session
              can access.
            </p>
          </div>

          <div className="rounded-[24px] border border-zinc-200/80 bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Persistence
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              Local browser storage
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              The selected brand is restored on refresh through localStorage in
              the current browser after the backend brands list loads and is
              cleared automatically if access changes.
            </p>
          </div>

          <div className="rounded-[24px] border border-zinc-200/80 bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Session role
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {currentUserRoleLabel ?? 'Authenticated user'}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Backend brand access and launcher permissions now follow this
              signed-in role and any assigned brand access.
            </p>
          </div>
        </div>
      </div>

      {brandAccessNotice ? (
        <div className="rounded-[28px] border border-amber-200/80 bg-amber-50 p-5 shadow-[0_16px_38px_-30px_rgba(217,119,6,0.2)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-amber-700">
                Access update
              </p>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-amber-950">
                Saved brand selection cleared
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-amber-900">
                {brandAccessNotice.message}
              </p>
            </div>

            <button
              type="button"
              onClick={dismissBrandAccessNotice}
              className="inline-flex rounded-full border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-900 transition-colors duration-200 hover:border-amber-400 hover:bg-amber-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)]">
        <div className="grid gap-4 md:grid-cols-2">
          {brandsStatus === 'loading' ? (
            <div className="md:col-span-2 rounded-[28px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Backend brands API
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                Loading brands
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                Fetching brand options from the backend brand contract so the
                saved brand context can be restored safely.
              </p>
            </div>
          ) : brandsStatus === 'error' ? (
            <div className="md:col-span-2 rounded-[28px] border border-rose-200 bg-rose-50 p-6 shadow-[0_20px_55px_-42px_rgba(190,24,93,0.18)]">
              <p className="text-[11px] uppercase tracking-[0.28em] text-rose-700">
                Backend brands API
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-rose-950">
                Brands could not load
              </h2>
              <p className="mt-3 text-sm leading-7 text-rose-900">
                {brandsError?.message ??
                  'The backend brands API did not return the brand list.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={refreshBrands}
                  className="inline-flex rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
                >
                  Retry brand load
                </button>
              </div>
            </div>
          ) : !hasAccessibleBrands ? (
            <div className="md:col-span-2">
              <RestrictedAccessState
                eyebrow="Brand access restricted"
                title="No brand access is assigned to this session"
                description="The backend returned zero allowed brands for this signed-in user, so there is nothing available to select yet."
                secondaryLabel={`${currentUserRoleLabel ?? 'Authenticated'} access`}
                items={[
                  {
                    eyebrow: 'Backend scope',
                    title: 'Allowed brands only',
                    description:
                      'The Brands page now reflects only the backend-approved brand list for this signed-in user.',
                  },
                  {
                    eyebrow: 'Operator safety',
                    title: 'Selections clear automatically',
                    description:
                      'Any saved local brand that falls outside the new backend access scope is cleared before campaign, launcher, or history flows can continue.',
                  },
                  {
                    eyebrow: 'Next step',
                    title: 'Ask an admin for brand access',
                    description:
                      'An admin must assign one or more brand ids to this user before the rest of the app can resolve a working brand context.',
                  },
                ]}
              />
            </div>
          ) : (
            brands.map((brand) => {
            const isSelected = brand.id === selectedBrandId

            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => selectBrand(brand.id)}
                aria-pressed={isSelected}
                className={[
                  'group relative overflow-hidden rounded-[28px] border p-6 text-left transition-all duration-200 hover:-translate-y-1',
                  isSelected
                    ? 'border-zinc-950 bg-zinc-950 text-white shadow-[0_30px_80px_-52px_rgba(15,23,42,0.88)] ring-1 ring-zinc-700'
                    : 'border-zinc-200/80 bg-white/88 text-zinc-950 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)] hover:border-zinc-950/30 hover:bg-white hover:shadow-[0_26px_65px_-44px_rgba(15,23,42,0.42)]',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p
                    className={[
                      'text-[11px] uppercase tracking-[0.28em]',
                        isSelected ? 'text-zinc-300' : 'text-zinc-500',
                    ].join(' ')}
                    >
                      {brand.vertical}
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                      {brand.name}
                    </h2>
                    <p
                      className={[
                        'mt-3 text-sm leading-7',
                        isSelected ? 'text-zinc-300' : 'text-zinc-600',
                      ].join(' ')}
                    >
                      {brand.summary}
                    </p>
                  </div>

                  <span
                    className={[
                      'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium',
                      isSelected
                        ? 'border-white/10 bg-white/10 text-white'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 group-hover:border-zinc-300 group-hover:bg-white',
                    ].join(' ')}
                  >
                    {isSelected ? 'Selected' : 'Available'}
                  </span>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div
                    className={[
                      'rounded-2xl border px-4 py-3',
                      isSelected
                        ? 'border-white/10 bg-white/5'
                        : 'border-zinc-200/80 bg-zinc-50',
                    ].join(' ')}
                  >
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Ad account
                    </p>
                    <p className="mt-2 text-sm font-medium tracking-tight">
                      {brand.adAccountName}
                    </p>
                  </div>

                  <div
                    className={[
                      'rounded-2xl border px-4 py-3',
                      isSelected
                        ? 'border-white/10 bg-white/5'
                        : 'border-zinc-200/80 bg-zinc-50',
                    ].join(' ')}
                  >
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Active campaigns
                    </p>
                    <p className="mt-2 text-sm font-medium tracking-tight">
                      {brand.activeCampaigns} active campaigns
                    </p>
                  </div>

                  <div
                    className={[
                      'rounded-2xl border px-4 py-3',
                      isSelected
                        ? 'border-white/10 bg-white/5'
                        : 'border-zinc-200/80 bg-zinc-50',
                    ].join(' ')}
                  >
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Page
                    </p>
                    <p className="mt-2 text-sm font-medium tracking-tight">
                      {brand.pageName}
                    </p>
                  </div>

                  <div
                    className={[
                      'rounded-2xl border px-4 py-3',
                      isSelected
                        ? 'border-white/10 bg-white/5'
                        : 'border-zinc-200/80 bg-zinc-50',
                    ].join(' ')}
                  >
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Instagram
                    </p>
                    <p className="mt-2 text-sm font-medium tracking-tight">
                      {brand.instagramHandle}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <p
                    className={[
                      'text-sm',
                      isSelected ? 'text-zinc-300' : 'text-zinc-600',
                    ].join(' ')}
                  >
                    {brand.leadForms.length} lead forms ready for future mapping
                  </p>
                  <span
                    className={[
                      'text-sm font-semibold tracking-tight',
                      isSelected ? 'text-white' : 'text-zinc-950',
                    ].join(' ')}
                  >
                    {isSelected ? 'Selected brand' : 'Click to select'}
                  </span>
                </div>
              </button>
            )
            })
          )}
        </div>

        <aside className="rounded-[28px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Selected brand
          </p>

          {selectedBrand ? (
            <>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                {selectedBrand.name}
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                {selectedBrand.summary}
              </p>

              <div className="mt-6 space-y-3">
                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Ad account
                  </p>
                  <p className="mt-2 text-sm font-medium text-zinc-950">
                    {selectedBrand.adAccountName}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    {selectedBrand.adAccountId}
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Asset context
                  </p>
                  <p className="mt-2 text-sm font-medium text-zinc-950">
                    {selectedBrand.pageName}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    {selectedBrand.instagramHandle}
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Lead forms and objective
                  </p>
                  <p className="mt-2 text-sm font-medium text-zinc-950">
                    {selectedBrand.leadForms.length} lead forms
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    {selectedBrand.primaryObjective}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  to="/campaigns"
                  className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
                >
                  Open campaigns
                </Link>
                <button
                  type="button"
                  onClick={clearSelectedBrand}
                  className="inline-flex rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-white"
                >
                  Clear selection
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                {hasAccessibleBrands
                  ? 'No brand selected yet'
                  : 'No brand access assigned'}
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                {hasAccessibleBrands
                  ? 'Select a brand from the list to establish the working context used across campaign review, launcher setup, and history.'
                  : 'This signed-in session does not currently have any backend-approved brands to select, so the shared brand context stays empty.'}
              </p>

              <div className="mt-6 space-y-3">
                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    {hasAccessibleBrands ? 'Why it matters' : 'Access scope'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    {hasAccessibleBrands
                      ? 'Brand context keeps Page, Instagram account, lead forms, and later launch actions aligned to the correct account.'
                      : 'Brand access is now backend-enforced, so only assigned brands appear here and the rest of the app stays safely blocked without one.'}
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    {hasAccessibleBrands ? 'Access-aware persistence' : 'Next step'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    {hasAccessibleBrands
                      ? 'Once chosen, the brand is restored on refresh from localStorage only while the backend still allows access to it.'
                      : 'Ask an admin to assign one or more brand ids to this user, then refresh this page to restore a selectable brand list.'}
                  </p>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

export default BrandsPage
