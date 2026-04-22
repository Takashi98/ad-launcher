import { Link } from 'react-router-dom'
import { useBrandContext } from '../app/brand-context.jsx'

function BrandsPage() {
  const {
    brands,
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
              This screen establishes the frontend brand context used by the
              rest of the app. The selection is stored locally so operators can
              return to the same working brand after refresh.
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
                ? 'Campaigns, Launcher, and History now resolve against this frontend brand context.'
                : 'Select a brand here to unlock the dependent routes in the correct account context.'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-zinc-200/80 bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Mock brands
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {brands.length} available
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Frontend-only dataset for establishing brand selection and
              context-dependent navigation.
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
              the current browser.
            </p>
          </div>

          <div className="rounded-[24px] border border-zinc-200/80 bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Working context
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {selectedBrand ? selectedBrand.adAccountName : 'Choose a brand'}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Page, Instagram account, lead forms, and downstream workflows
              will all depend on this selected brand context.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)]">
        <div className="grid gap-4 md:grid-cols-2">
          {brands.map((brand) => {
            const isSelected = brand.id === selectedBrandId

            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => selectBrand(brand.id)}
                aria-pressed={isSelected}
                className={[
                  'group rounded-[28px] border p-6 text-left transition-all duration-200',
                  isSelected
                    ? 'border-zinc-950 bg-zinc-950 text-white shadow-[0_28px_70px_-50px_rgba(15,23,42,0.85)]'
                    : 'border-zinc-200/80 bg-white/80 text-zinc-950 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)] hover:border-zinc-300 hover:bg-white',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p
                      className={[
                        'text-[11px] uppercase tracking-[0.28em]',
                        isSelected ? 'text-zinc-400' : 'text-zinc-500',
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
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600',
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
                      {brand.activeCampaigns} mock campaigns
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
                      'text-sm font-medium',
                      isSelected ? 'text-white' : 'text-zinc-950',
                    ].join(' ')}
                  >
                    {isSelected ? 'Selected brand' : 'Select brand'}
                  </span>
                </div>
              </button>
            )
          })}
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
                  className="inline-flex rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950"
                >
                  Clear selection
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                No brand selected yet
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                Select a brand from the list to establish the working context
                used across campaign review, launcher setup, and history.
              </p>

              <div className="mt-6 space-y-3">
                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Why it matters
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    Brand context keeps Page, Instagram account, lead forms, and
                    later launch actions aligned to the correct account.
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Current persistence
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    Once chosen, the brand is restored on refresh from
                    localStorage in this browser.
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
