import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../app/auth-context.jsx'
import AdminBrandCard from '../components/AdminBrandCard.jsx'
import AdminCreateBrandCard from '../components/AdminCreateBrandCard.jsx'
import {
  createAdminBrand,
  fetchAdminBrands,
  updateAdminBrand,
} from '../services/mock-contract-api.js'

function AdminBrandsPage() {
  const { currentUser } = useAuthContext()
  const [reloadToken, setReloadToken] = useState(0)
  const [pageState, setPageState] = useState({
    brands: [],
    status: 'loading',
    error: null,
  })

  useEffect(() => {
    const abortController = new AbortController()

    async function loadBrands() {
      setPageState((currentState) => ({
        ...currentState,
        status: 'loading',
        error: null,
      }))

      try {
        const response = await fetchAdminBrands({
          signal: abortController.signal,
        })

        if (abortController.signal.aborted) {
          return
        }

        setPageState({
          brands: response.items,
          status: 'ready',
          error: null,
        })
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        setPageState({
          brands: [],
          status: 'error',
          error,
        })
      }
    }

    loadBrands()

    return () => {
      abortController.abort()
    }
  }, [reloadToken])

  async function handleCreateBrand(payload) {
    const createdBrand = await createAdminBrand(payload)

    setPageState((currentState) => ({
      ...currentState,
      brands: [createdBrand, ...currentState.brands],
    }))

    return createdBrand
  }

  async function handleSaveBrand(brandId, updates) {
    const updatedBrand = await updateAdminBrand(brandId, updates)

    setPageState((currentState) => ({
      ...currentState,
      brands: currentState.brands.map((brand) =>
        brand.id === updatedBrand.id ? updatedBrand : brand,
      ),
    }))

    return updatedBrand
  }

  function refreshPage() {
    setReloadToken((currentValue) => currentValue + 1)
  }

  const brands = pageState.brands
  const activeCount = brands.filter((brand) => brand.isActive).length
  const mappedCount = brands.filter((brand) => brand.metaAdAccountId).length
  const unmappedCount = brands.length - mappedCount
  const currentAdminRecord = useMemo(() => {
    return currentUser
      ? {
          name: currentUser.name,
          role: currentUser.role,
        }
      : null
  }, [currentUser])

  if (pageState.status === 'loading') {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          Admin brands
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Loading brand mappings
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          Pulling Mongo-backed brand records so internal brand state and Meta ad
          account mappings can be managed safely in one place.
        </p>
      </section>
    )
  }

  if (pageState.status === 'error') {
    return (
      <section className="rounded-[30px] border border-rose-200 bg-rose-50 p-6 shadow-[0_24px_65px_-45px_rgba(190,24,93,0.18)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-rose-700">
          Admin brands
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
          Brand mappings could not load
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-rose-900 sm:text-base">
          {pageState.error?.message ??
            'The backend could not return the admin brands list.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshPage}
            className="inline-flex rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
          >
            Retry brand load
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              Admin brands
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Brand mappings and Meta account context
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              Manage internal brand records, active state, and Meta ad account
              mappings without touching MongoDB directly. Active brands feed the
              regular brand-selection flow, while this page keeps admin control
              broad and simple.
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Current admin session
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              {currentUser?.name ?? 'Admin'}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              {currentAdminRecord
                ? `${currentAdminRecord.role} / brand management`
                : 'Using admin-only access to manage brand mappings.'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Brands
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {brands.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Mongo-backed brand records currently managed by the app.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Active
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {activeCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Visible to the regular brand-selection flow.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Meta mapped
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {mappedCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Brand records that already have a Meta ad account id.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Mapping pending
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {unmappedCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Brands that still need a Meta ad account id.
            </p>
          </div>
        </div>
      </div>

      <AdminCreateBrandCard onCreate={handleCreateBrand} />

      <div className="rounded-[28px] border border-zinc-200/80 bg-white/90 p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.22)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Edit brands
            </p>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
              Update one brand at a time
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Change brand display name, operational description, active state,
              and the Meta ad account mapping without changing the stable brand
              id used elsewhere in the app.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/brand-diagnostics"
              className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
            >
              Open diagnostics
            </Link>
            <button
              type="button"
              onClick={refreshPage}
              className="inline-flex rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-white"
            >
              Refresh brands
            </button>
          </div>
        </div>
      </div>

      {brands.length === 0 ? (
        <section className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.22)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Admin brands
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            No brands found yet
          </h2>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            Create the first brand mapping above to unlock brand selection and
            later Meta account alignment inside the app.
          </p>
        </section>
      ) : (
        <div className="grid gap-4">
          {brands.map((brand) => (
            <AdminBrandCard
              key={`${brand.id}:${reloadToken}`}
              brand={brand}
              onSave={handleSaveBrand}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default AdminBrandsPage
