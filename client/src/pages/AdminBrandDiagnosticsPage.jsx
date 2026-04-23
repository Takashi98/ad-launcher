import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../app/auth-context.jsx'
import {
  fetchAdminBrands,
  fetchBrandInstagramAccounts,
  fetchBrandLeadForms,
  fetchBrandPages,
  fetchMetaStatus,
} from '../services/mock-contract-api.js'

const selectClasses =
  'mt-2 w-full rounded-[18px] border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition-colors duration-200 focus:border-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400'

function createCollectionState() {
  return {
    items: [],
    status: 'idle',
    error: null,
    meta: null,
  }
}

function createDiagnosticsState() {
  return {
    status: 'idle',
    pages: createCollectionState(),
    instagramAccounts: createCollectionState(),
    leadForms: createCollectionState(),
  }
}

function normalizeAdAccountId(value) {
  const trimmedValue = String(value || '').trim()

  if (!trimmedValue) {
    return ''
  }

  const normalizedValue = trimmedValue.replace(/^act_/, '')

  return normalizedValue ? `act_${normalizedValue}` : ''
}

function getStatusBadgeClasses(status) {
  const normalizedStatus = String(status || '').trim().toLowerCase()

  if (normalizedStatus === 'active') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }

  return 'border-zinc-200 bg-zinc-100 text-zinc-600'
}

function getToneStyles(tone) {
  if (tone === 'warning') {
    return {
      badge: 'border-amber-200 bg-amber-50 text-amber-700',
      panel: 'border-amber-200/80 bg-amber-50/70',
      text: 'text-amber-900',
      helper: 'text-amber-700',
    }
  }

  if (tone === 'success') {
    return {
      badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      panel: 'border-emerald-200/80 bg-emerald-50/70',
      text: 'text-emerald-900',
      helper: 'text-emerald-700',
    }
  }

  return {
    badge: 'border-zinc-200 bg-zinc-100 text-zinc-600',
    panel: 'border-zinc-200/80 bg-zinc-50/70',
    text: 'text-zinc-950',
    helper: 'text-zinc-600',
  }
}

function buildLinkedAssetHealth(item, pagesById, pagesStatus) {
  if (pagesStatus !== 'ready') {
    return {
      tone: 'neutral',
      label: 'Page check pending',
      description:
        'Page diagnostics are not ready yet, so page linkage cannot be verified.',
    }
  }

  if (item.pageId && pagesById.has(item.pageId)) {
    return {
      tone: 'success',
      label: 'Page matched',
      description: `Linked to ${pagesById.get(item.pageId)?.name ?? item.pageName ?? item.pageId}.`,
    }
  }

  if (!item.pageId && !item.pageName) {
    return {
      tone: 'warning',
      label: 'Page link missing',
      description:
        'Meta did not return a source Page reference for this record.',
    }
  }

  return {
    tone: 'warning',
    label: 'Page mismatch',
    description: item.pageName
      ? `${item.pageName} is not in the current promoted Page list.`
      : `Page ${item.pageId} is not in the current promoted Page list.`,
  }
}

function DiagnosticsCollectionCard({
  eyebrow,
  title,
  description,
  status,
  error,
  meta,
  countLabel,
  emptyTitle,
  emptyDescription,
  children,
}) {
  return (
    <article className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-5 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.22)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            {eyebrow}
          </p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">{description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {meta?.source ? (
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600">
              Source {meta.source}
            </span>
          ) : null}
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600">
            {countLabel}
          </span>
        </div>
      </div>

      {status === 'loading' ? (
        <div className="mt-5 rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-5">
          <p className="text-sm font-medium text-zinc-950">
            Loading {title.toLowerCase()}
          </p>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Pulling the latest read-only identity asset data for this brand.
          </p>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="mt-5 rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-5">
          <p className="text-sm font-medium text-rose-900">
            {title} could not load
          </p>
          <p className="mt-2 text-sm leading-6 text-rose-800">
            {error?.message ??
              'The backend could not return this diagnostics collection.'}
          </p>
        </div>
      ) : null}

      {status === 'ready' && !children ? (
        <div className="mt-5 rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-5">
          <p className="text-sm font-medium text-zinc-950">{emptyTitle}</p>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            {emptyDescription}
          </p>
        </div>
      ) : null}

      {status === 'ready' && children ? <div className="mt-5">{children}</div> : null}
    </article>
  )
}

function PageRecordCard({ page }) {
  return (
    <div className="rounded-[22px] border border-zinc-200/80 bg-zinc-50/80 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-tight text-zinc-950">
            {page.name}
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.22em] text-zinc-500">
            {page.id}
          </p>
        </div>

        <span
          className={[
            'rounded-full border px-3 py-1.5 text-xs font-medium',
            getStatusBadgeClasses(page.status),
          ].join(' ')}
        >
          {page.status}
        </span>
      </div>

      <p className="mt-4 text-sm leading-6 text-zinc-600">{page.helperText}</p>
    </div>
  )
}

function LinkedAssetRecordCard({ item, eyebrow, secondaryLabel, health }) {
  const toneStyles = getToneStyles(health.tone)

  return (
    <div className={`rounded-[22px] border p-4 ${toneStyles.panel}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">
            {eyebrow}
          </p>
          <p className="mt-2 text-sm font-semibold tracking-tight text-zinc-950">
            {item.name}
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.22em] text-zinc-500">
            {item.id}
          </p>
          {secondaryLabel ? (
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              {secondaryLabel}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={[
              'rounded-full border px-3 py-1.5 text-xs font-medium',
              getStatusBadgeClasses(item.status),
            ].join(' ')}
          >
            {item.status}
          </span>
          <span
            className={[
              'rounded-full border px-3 py-1.5 text-xs font-medium',
              toneStyles.badge,
            ].join(' ')}
          >
            {health.label}
          </span>
        </div>
      </div>

      <p className={`mt-4 text-sm leading-6 ${toneStyles.text}`}>
        {health.description}
      </p>
      <p className={`mt-2 text-sm leading-6 ${toneStyles.helper}`}>
        {item.helperText}
      </p>
    </div>
  )
}

function AdminBrandDiagnosticsPage() {
  const { currentUser } = useAuthContext()
  const [reloadToken, setReloadToken] = useState(0)
  const [pageState, setPageState] = useState({
    brands: [],
    status: 'loading',
    error: null,
  })
  const [selectedBrandId, setSelectedBrandId] = useState('')
  const [metaState, setMetaState] = useState({
    status: 'loading',
    data: null,
    error: null,
  })
  const [diagnosticsState, setDiagnosticsState] = useState(createDiagnosticsState())

  useEffect(() => {
    const abortController = new AbortController()

    async function loadAdminDiagnosticsShell() {
      setPageState((currentState) => ({
        ...currentState,
        status: 'loading',
        error: null,
      }))

      const brandsResult = await fetchAdminBrands({
        signal: abortController.signal,
      }).then(
        (value) => ({ status: 'fulfilled', value }),
        (reason) => ({ status: 'rejected', reason }),
      )

      if (abortController.signal.aborted) {
        return
      }

      if (brandsResult.status === 'rejected') {
        setPageState({
          brands: [],
          status: 'error',
          error: brandsResult.reason,
        })
        return
      }

      const nextBrands = brandsResult.value.items

      setPageState({
        brands: nextBrands,
        status: 'ready',
        error: null,
      })
      setSelectedBrandId((currentBrandId) => {
        if (nextBrands.some((brand) => brand.id === currentBrandId)) {
          return currentBrandId
        }

        return nextBrands[0]?.id ?? ''
      })
    }

    loadAdminDiagnosticsShell()

    return () => {
      abortController.abort()
    }
  }, [reloadToken])

  const brands = pageState.brands
  const selectedBrand = useMemo(
    () => brands.find((brand) => brand.id === selectedBrandId) ?? null,
    [brands, selectedBrandId],
  )

  useEffect(() => {
    if (!selectedBrand) {
      return
    }

    const abortController = new AbortController()

    async function loadMetaStatus() {
      setMetaState({
        status: 'loading',
        data: null,
        error: null,
      })

      try {
        const response = await fetchMetaStatus(selectedBrand.id, {
          signal: abortController.signal,
        })

        if (abortController.signal.aborted) {
          return
        }

        setMetaState({
          status: 'ready',
          data: response,
          error: null,
        })
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        setMetaState({
          status: 'error',
          data: null,
          error,
        })
      }
    }

    loadMetaStatus()

    return () => {
      abortController.abort()
    }
  }, [selectedBrand])

  const resolvedMetaState = selectedBrand
    ? metaState
    : {
        status: 'idle',
        data: null,
        error: null,
      }

  useEffect(() => {
    if (!selectedBrandId) {
      return
    }

    const abortController = new AbortController()

    async function loadDiagnostics() {
      setDiagnosticsState({
        status: 'loading',
        pages: {
          items: [],
          status: 'loading',
          error: null,
          meta: null,
        },
        instagramAccounts: {
          items: [],
          status: 'loading',
          error: null,
          meta: null,
        },
        leadForms: {
          items: [],
          status: 'loading',
          error: null,
          meta: null,
        },
      })

      const requests = [
        ['pages', fetchBrandPages(selectedBrandId, { signal: abortController.signal })],
        [
          'instagramAccounts',
          fetchBrandInstagramAccounts(selectedBrandId, {
            signal: abortController.signal,
          }),
        ],
        [
          'leadForms',
          fetchBrandLeadForms(selectedBrandId, { signal: abortController.signal }),
        ],
      ]

      const results = await Promise.allSettled(requests.map(([, request]) => request))

      if (abortController.signal.aborted) {
        return
      }

      const nextDiagnosticsState = {
        status: 'ready',
        pages: createCollectionState(),
        instagramAccounts: createCollectionState(),
        leadForms: createCollectionState(),
      }

      results.forEach((result, index) => {
        const key = requests[index][0]

        if (result.status === 'fulfilled') {
          nextDiagnosticsState[key] = {
            items: result.value.items,
            status: 'ready',
            error: null,
            meta: result.value.meta ?? null,
          }
          return
        }

        nextDiagnosticsState[key] = {
          items: [],
          status: 'error',
          error: result.reason,
          meta: null,
        }
      })

      if (results.every((result) => result.status === 'rejected')) {
        nextDiagnosticsState.status = 'error'
      }

      setDiagnosticsState(nextDiagnosticsState)
    }

    loadDiagnostics()

    return () => {
      abortController.abort()
    }
  }, [selectedBrandId, reloadToken])

  const resolvedDiagnosticsState = selectedBrandId
    ? diagnosticsState
    : createDiagnosticsState()

  const pageIdMap = useMemo(() => {
    return resolvedDiagnosticsState.pages.items.reduce((map, page) => {
      map.set(page.id, page)
      return map
    }, new Map())
  }, [resolvedDiagnosticsState.pages.items])

  const instagramAccounts = useMemo(() => {
    return resolvedDiagnosticsState.instagramAccounts.items.map((account) => ({
      ...account,
      health: buildLinkedAssetHealth(
        account,
        pageIdMap,
        resolvedDiagnosticsState.pages.status,
      ),
    }))
  }, [
    resolvedDiagnosticsState.instagramAccounts.items,
    resolvedDiagnosticsState.pages.status,
    pageIdMap,
  ])

  const leadForms = useMemo(() => {
    return resolvedDiagnosticsState.leadForms.items.map((leadForm) => ({
      ...leadForm,
      health: buildLinkedAssetHealth(
        leadForm,
        pageIdMap,
        resolvedDiagnosticsState.pages.status,
      ),
    }))
  }, [
    resolvedDiagnosticsState.leadForms.items,
    resolvedDiagnosticsState.pages.status,
    pageIdMap,
  ])

  const diagnosticsSource =
    resolvedDiagnosticsState.pages.meta?.source ||
    resolvedDiagnosticsState.instagramAccounts.meta?.source ||
    resolvedDiagnosticsState.leadForms.meta?.source ||
    null
  const allCollectionsReady =
    resolvedDiagnosticsState.pages.status === 'ready' &&
    resolvedDiagnosticsState.instagramAccounts.status === 'ready' &&
    resolvedDiagnosticsState.leadForms.status === 'ready'

  const configuredMetaAdAccountId = normalizeAdAccountId(
    resolvedMetaState.data?.account?.id || resolvedMetaState.data?.config?.adAccountId,
  )
  const brandMetaAdAccountId = normalizeAdAccountId(selectedBrand?.metaAdAccountId)

  const mismatchMessages = useMemo(() => {
    if (!selectedBrand) {
      return []
    }

    const nextMessages = []

    if (!selectedBrand.isActive) {
      nextMessages.push(
        'This brand is inactive in the app, so diagnostics are read-only visibility checks only.',
      )
    }

    if (!selectedBrand.metaAdAccountId) {
      nextMessages.push(
        'This brand does not have a Meta ad account id yet, so live asset alignment is still pending.',
      )
    }

    if (diagnosticsSource === 'mock') {
      nextMessages.push(
        'The current diagnostics source is mock, so this screen is not verifying live Meta asset health yet.',
      )
    }

    if (
      diagnosticsSource === 'meta' &&
      brandMetaAdAccountId &&
      configuredMetaAdAccountId &&
      brandMetaAdAccountId !== configuredMetaAdAccountId
    ) {
      nextMessages.push(
        `This brand maps to ${brandMetaAdAccountId}, but the live Meta diagnostics are currently reading ${configuredMetaAdAccountId}.`,
      )
    }

    if (diagnosticsSource === 'meta' && resolvedMetaState.status === 'error') {
      nextMessages.push(
        resolvedMetaState.error?.message ??
          'The backend could not verify the current live Meta account status.',
      )
    }

    const instagramMismatchCount = instagramAccounts.filter(
      (account) => account.health.tone === 'warning',
    ).length
    const leadFormMismatchCount = leadForms.filter(
      (leadForm) => leadForm.health.tone === 'warning',
    ).length

    if (
      resolvedDiagnosticsState.pages.status === 'ready' &&
      resolvedDiagnosticsState.pages.items.length === 0 &&
      (instagramAccounts.length > 0 || leadForms.length > 0)
    ) {
      nextMessages.push(
        'Pages are missing, but Instagram accounts or lead forms were still returned, so asset linkage needs a manual check.',
      )
    }

    if (instagramMismatchCount > 0) {
      nextMessages.push(
        `${instagramMismatchCount} Instagram account records have missing or mismatched Page linkage.`,
      )
    }

    if (leadFormMismatchCount > 0) {
      nextMessages.push(
        `${leadFormMismatchCount} lead form records have missing or mismatched Page linkage.`,
      )
    }

    return nextMessages
  }, [
    configuredMetaAdAccountId,
    brandMetaAdAccountId,
    diagnosticsSource,
    resolvedDiagnosticsState.pages.items.length,
    resolvedDiagnosticsState.pages.status,
    instagramAccounts,
    leadForms,
    resolvedMetaState.error?.message,
    resolvedMetaState.status,
    selectedBrand,
  ])

  function refreshPage() {
    setReloadToken((currentValue) => currentValue + 1)
  }

  if (pageState.status === 'loading') {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          Admin diagnostics
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Loading brand asset diagnostics
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          Pulling the admin brand list and current read-only asset diagnostics so
          Pages, Instagram accounts, and lead forms can be inspected safely.
        </p>
      </section>
    )
  }

  if (pageState.status === 'error') {
    return (
      <section className="rounded-[30px] border border-rose-200 bg-rose-50 p-6 shadow-[0_24px_65px_-45px_rgba(190,24,93,0.18)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-rose-700">
          Admin diagnostics
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
          Brand diagnostics could not load
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-rose-900 sm:text-base">
          {pageState.error?.message ??
            'The backend could not return the admin brand list for diagnostics.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshPage}
            className="inline-flex rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
          >
            Retry diagnostics load
          </button>
          <Link
            to="/admin/brands"
            className="inline-flex rounded-full border border-rose-300 bg-white px-4 py-2 text-sm font-medium text-rose-900 transition-colors duration-200 hover:bg-rose-100"
          >
            Return to admin brands
          </Link>
        </div>
      </section>
    )
  }

  if (brands.length === 0) {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          Admin diagnostics
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          No brands are available for inspection
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          Create a brand record first so read-only Meta identity asset
          diagnostics have a brand context to inspect.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to="/admin/brands"
            className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
          >
            Open admin brands
          </Link>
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
              Admin diagnostics
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Brand identity asset health
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              Inspect Pages, Instagram accounts, and lead forms per brand from a
              read-only admin surface before launch operators touch identity
              setup in the launcher.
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
              {currentUser?.role
                ? `${currentUser.role} / read-only asset diagnostics`
                : 'Using admin-only access to inspect brand asset health.'}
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
              Admin-managed brand records available for inspection.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Selected brand
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {selectedBrand?.name ?? 'None'}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              {selectedBrand?.isActive
                ? 'Active in the operator-facing app.'
                : 'Inactive, but still available for admin inspection.'}
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Diagnostics source
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {diagnosticsSource ?? 'Pending'}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Current provider behind the brand asset contract.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Attention
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {mismatchMessages.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Mapping or linkage issues that may need manual follow-up.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.22)] sm:p-6">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Inspect one brand
            </p>
            <label className="mt-4 block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
              Brand
              <select
                value={selectedBrandId}
                onChange={(event) => setSelectedBrandId(event.target.value)}
                className={selectClasses}
              >
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Use this read-only diagnostics view to confirm whether the current
              brand has the identity assets needed for launcher setup.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-zinc-200 bg-zinc-50 px-5 py-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Brand mapping snapshot
              </p>
              <p className="mt-3 text-base font-semibold tracking-tight text-zinc-950">
                {selectedBrand?.metaAdAccountId || 'No Meta ad account mapping'}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {selectedBrand?.description ||
                  'No admin description has been set for this brand yet.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/admin/brands"
                className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
              >
                Manage brands
              </Link>
              <button
                type="button"
                onClick={refreshPage}
                className="inline-flex rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-zinc-50"
              >
                Refresh diagnostics
              </button>
            </div>
          </div>
        </div>
      </div>

      {resolvedMetaState.status === 'ready' ? (
        <div className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.22)] sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Live Meta status
              </p>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
                {resolvedMetaState.data?.account?.name || configuredMetaAdAccountId || 'Meta account'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Configured account {configuredMetaAdAccountId || 'not set'} / graph{' '}
                {resolvedMetaState.data?.config?.graphVersion || 'unknown'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600">
                {resolvedMetaState.data?.account?.status || 'unknown'}
              </span>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600">
                {resolvedMetaState.data?.account?.currency || 'No currency'}
              </span>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600">
                {resolvedMetaState.data?.account?.timezoneName || 'No timezone'}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {mismatchMessages.length > 0 ? (
        <div className="rounded-[28px] border border-amber-200 bg-amber-50 px-5 py-5 shadow-[0_20px_55px_-42px_rgba(180,83,9,0.16)] sm:px-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-amber-700">
            Attention needed
          </p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight text-amber-950">
            Diagnostics found mapping or linkage issues
          </h2>
          <div className="mt-4 grid gap-3">
            {mismatchMessages.map((message) => (
              <div
                key={message}
                className="rounded-[20px] border border-amber-200/80 bg-white/65 px-4 py-4"
              >
                <p className="text-sm leading-6 text-amber-900">{message}</p>
              </div>
            ))}
          </div>
        </div>
      ) : selectedBrand && allCollectionsReady ? (
        <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 px-5 py-5 shadow-[0_20px_55px_-42px_rgba(5,150,105,0.16)] sm:px-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-emerald-700">
            Diagnostics healthy
          </p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight text-emerald-950">
            No obvious asset mismatches were detected
          </h2>
          <p className="mt-3 text-sm leading-6 text-emerald-900">
            Pages, Instagram accounts, and lead forms for this brand are
            currently aligned as far as the read-only diagnostics surface can
            verify.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-3">
        <DiagnosticsCollectionCard
          eyebrow="Pages"
          title="Facebook Pages"
          description="Promoted or available Pages returned for the selected brand context."
          status={resolvedDiagnosticsState.pages.status}
          error={resolvedDiagnosticsState.pages.error}
          meta={resolvedDiagnosticsState.pages.meta}
          countLabel={`${resolvedDiagnosticsState.pages.items.length} pages`}
          emptyTitle="No Pages returned"
          emptyDescription="This brand does not currently expose any Page records through the read-only asset contract."
        >
          {resolvedDiagnosticsState.pages.items.length > 0 ? (
            <div className="grid gap-3">
              {resolvedDiagnosticsState.pages.items.map((page) => (
                <PageRecordCard key={page.id} page={page} />
              ))}
            </div>
          ) : null}
        </DiagnosticsCollectionCard>

        <DiagnosticsCollectionCard
          eyebrow="Instagram"
          title="Instagram accounts"
          description="Connected Instagram identities returned for the selected brand context."
          status={resolvedDiagnosticsState.instagramAccounts.status}
          error={resolvedDiagnosticsState.instagramAccounts.error}
          meta={resolvedDiagnosticsState.instagramAccounts.meta}
          countLabel={`${instagramAccounts.length} accounts`}
          emptyTitle="No Instagram accounts returned"
          emptyDescription="No connected Instagram account records were found for this brand."
        >
          {instagramAccounts.length > 0 ? (
            <div className="grid gap-3">
              {instagramAccounts.map((account) => (
                <LinkedAssetRecordCard
                  key={account.id}
                  item={account}
                  eyebrow="Instagram account"
                  secondaryLabel={
                    account.username
                      ? `@${account.username}`
                      : account.pageName
                        ? `From ${account.pageName}`
                        : null
                  }
                  health={account.health}
                />
              ))}
            </div>
          ) : null}
        </DiagnosticsCollectionCard>

        <DiagnosticsCollectionCard
          eyebrow="Lead forms"
          title="Lead forms"
          description="Lead forms currently visible from the selected brand context."
          status={resolvedDiagnosticsState.leadForms.status}
          error={resolvedDiagnosticsState.leadForms.error}
          meta={resolvedDiagnosticsState.leadForms.meta}
          countLabel={`${leadForms.length} forms`}
          emptyTitle="No lead forms returned"
          emptyDescription="No lead form records were found for this brand."
        >
          {leadForms.length > 0 ? (
            <div className="grid gap-3">
              {leadForms.map((leadForm) => (
                <LinkedAssetRecordCard
                  key={leadForm.id}
                  item={leadForm}
                  eyebrow="Lead form"
                  secondaryLabel={
                    leadForm.pageName ? `From ${leadForm.pageName}` : null
                  }
                  health={leadForm.health}
                />
              ))}
            </div>
          ) : null}
        </DiagnosticsCollectionCard>
      </div>
    </section>
  )
}

export default AdminBrandDiagnosticsPage
