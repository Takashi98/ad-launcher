import { useEffect, useState } from 'react'
import { useBrandContext } from '../app/brand-context.jsx'
import BrandRequiredState from '../components/BrandRequiredState.jsx'
import RestrictedAccessState from '../components/RestrictedAccessState.jsx'
import LaunchHistoryRecordCard from '../components/LaunchHistoryRecordCard.jsx'
import { fetchLaunchHistory } from '../services/mock-contract-api.js'

const typeOptions = [
  { value: 'all', label: 'All activity' },
  { value: 'dry_run', label: 'Dry runs' },
  { value: 'single_launch', label: 'Single launches' },
  { value: 'bulk_launch', label: 'Bulk launches' },
]

const statusOptions = [
  { value: 'all', label: 'All outcomes' },
  { value: 'success', label: 'Success' },
  { value: 'failed', label: 'Failed' },
  { value: 'blocked', label: 'Blocked' },
]

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

function formatTimestamp(value) {
  if (!value) {
    return 'No history yet'
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown time'
  }

  return dateTimeFormatter.format(parsedDate)
}

function HistoryPage() {
  const {
    brandsError,
    brandsStatus,
    hasAccessibleBrands,
    refreshBrands,
    selectedBrand,
  } = useBrandContext()
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
  })
  const [reloadToken, setReloadToken] = useState(0)
  const [historyState, setHistoryState] = useState({
    items: [],
    meta: {
      count: 0,
      filters: {
        type: null,
        status: null,
        brandId: null,
      },
    },
    status: 'idle',
    error: null,
  })

  useEffect(() => {
    if (!selectedBrand) {
      return
    }

    const abortController = new AbortController()

    async function loadHistory() {
      setHistoryState((currentState) => ({
        ...currentState,
        status: 'loading',
        error: null,
      }))

      try {
        const response = await fetchLaunchHistory(
          {
            brandId: selectedBrand.id,
            type: filters.type === 'all' ? '' : filters.type,
            status: filters.status === 'all' ? '' : filters.status,
          },
          { signal: abortController.signal },
        )

        setHistoryState({
          items: response.items,
          meta: response.meta,
          status: 'ready',
          error: null,
        })
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        setHistoryState({
          items: [],
          meta: {
            count: 0,
            filters: {
              type: null,
              status: null,
              brandId: selectedBrand.id,
            },
          },
          status: 'error',
          error,
        })
      }
    }

    loadHistory()

    return () => {
      abortController.abort()
    }
  }, [filters.status, filters.type, reloadToken, selectedBrand])

  function refreshHistory() {
    setReloadToken((currentValue) => currentValue + 1)
  }

  function resetFilters() {
    setFilters({
      type: 'all',
      status: 'all',
    })
  }

  if (brandsStatus === 'loading') {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          Restoring context
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Loading history context
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          The History page is waiting for the backend brand context before it can
          scope audit records safely.
        </p>
      </section>
    )
  }

  if (brandsStatus === 'error') {
    return (
      <section className="rounded-[30px] border border-rose-200 bg-rose-50 p-6 shadow-[0_24px_65px_-45px_rgba(190,24,93,0.18)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-rose-700">
          Brand context
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
          History could not load brand scope
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-rose-900 sm:text-base">
          {brandsError?.message ??
            'The backend brand context failed before history records could be loaded.'}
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
      </section>
    )
  }

  if (!selectedBrand) {
    if (!hasAccessibleBrands) {
      return (
        <RestrictedAccessState
          eyebrow="Brand access restricted"
          title="History is unavailable without brand access"
          description="Launch history records stay brand-scoped for operator safety, so this session needs at least one allowed brand before any history can load."
          actionLabel="Open Brands"
          actionTo="/brands"
          secondaryLabel="Read-only audit scope"
          items={[
            {
              eyebrow: 'Audit safety',
              title: 'Records stay inside allowed brands',
              description:
                'The History page only requests audit records for the currently selected brand, and the backend enforces that same brand access again.',
            },
            {
              eyebrow: 'Stored context',
              title: 'Unauthorized brand context clears first',
              description:
                'If a previously saved brand is no longer permitted, the shared frontend context is cleared before history filters or records render.',
            },
            {
              eyebrow: 'Next step',
              title: 'Ask for brand assignment',
              description:
                'An admin must assign one or more brands to this user before launch history can be reviewed from this screen.',
            },
          ]}
        />
      )
    }

    return (
      <BrandRequiredState
        pageLabel="History"
        description="Choose a brand first before reviewing launch history. Logs and operator traceability need to resolve against the correct brand context."
        items={[
          {
            eyebrow: 'Safety',
            title: 'Correct audit context',
            description:
              'History stays filtered through the chosen brand so operators do not confuse launch outcomes across accounts.',
          },
          {
            eyebrow: 'Operator use',
            title: 'Dry runs and single-launch attempts',
            description:
              'This page now surfaces recorded backend review and launch attempts once the working brand is selected.',
          },
          {
            eyebrow: 'Next step',
            title: 'Select brand in Brands',
            description:
              'Pick the working brand first, then return here to inspect the correct audit trail.',
          },
        ]}
      />
    )
  }

  const records = historyState.items
  const successCount = records.filter((record) => record.status === 'success').length
  const blockedCount = records.filter((record) => record.status === 'blocked').length
  const failedCount = records.filter((record) => record.status === 'failed').length
  const latestRecord = records[0] ?? null
  const activeTypeLabel =
    typeOptions.find((option) => option.value === filters.type)?.label ??
    'All activity'
  const activeStatusLabel =
    statusOptions.find((option) => option.value === filters.status)?.label ??
    'All outcomes'

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-[30px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              {selectedBrand.name} history
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Launch history
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              Read-only backend audit records for dry-run reviews, single-launch
              attempts, and bulk-launch attempts in the selected brand context.
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Active filter scope
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              {activeTypeLabel} / {activeStatusLabel}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              Brand is locked to {selectedBrand.name} so operators stay inside the
              correct audit context.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Records
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {historyState.meta.count}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Returned for the selected brand and current filters.
            </p>
          </div>

          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Successful
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {successCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Review or launch attempts that completed cleanly.
            </p>
          </div>

          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Blocked / failed
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {blockedCount + failedCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Blocked safety checks and failed backend attempts combined.
            </p>
          </div>

          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Latest activity
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {formatTimestamp(latestRecord?.createdAt)}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Most recent record returned for this brand scope.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-[28px] border border-zinc-200/80 bg-white/88 p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)] sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Filters
            </p>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
              Practical record filters
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Type and outcome can change here. Brand is automatically scoped to{' '}
              {selectedBrand.name}.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={refreshHistory}
              className="rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-white"
            >
              Refresh history
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-white"
            >
              Reset filters
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Type
            <select
              value={filters.type}
              onChange={(event) =>
                setFilters((currentFilters) => ({
                  ...currentFilters,
                  type: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-[22px] border border-zinc-200/80 bg-white px-4 py-3 text-[15px] text-zinc-950 outline-none transition-all duration-200 focus:border-zinc-950"
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Status
            <select
              value={filters.status}
              onChange={(event) =>
                setFilters((currentFilters) => ({
                  ...currentFilters,
                  status: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-[22px] border border-zinc-200/80 bg-white px-4 py-3 text-[15px] text-zinc-950 outline-none transition-all duration-200 focus:border-zinc-950"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-[22px] border border-zinc-200/80 bg-zinc-50 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
              Brand filter
            </p>
            <p className="mt-2 text-sm font-medium text-zinc-950">
              {selectedBrand.name}
            </p>
            <p className="mt-1 text-xs leading-5 text-zinc-500">
              {selectedBrand.id}
            </p>
          </div>
        </div>
      </div>

      {historyState.status === 'loading' ? (
        <section className="rounded-[28px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            History load
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            Loading launch records
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
            The History page is waiting for the backend to return dry-run and
            single-launch records for {selectedBrand.name}.
          </p>
        </section>
      ) : null}

      {historyState.status === 'error' ? (
        <section className="rounded-[28px] border border-rose-200 bg-rose-50 p-6 shadow-[0_20px_55px_-42px_rgba(190,24,93,0.18)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-rose-700">
            History load
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-rose-950">
            Launch history could not load
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-rose-900">
            {historyState.error?.message ??
              'The backend could not return launch-history records for the selected brand.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={refreshHistory}
              className="rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
            >
              Retry history load
            </button>
          </div>
        </section>
      ) : null}

      {historyState.status === 'ready' && records.length === 0 ? (
        <section className="rounded-[28px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            No records
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            No launch history matched this scope
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
            No backend dry-run, single-launch, or bulk-launch records matched{' '}
            {selectedBrand.name} with the current filters. Adjust the filters or
            return after the next launcher action is recorded.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-white"
            >
              Clear filters
            </button>
            <button
              type="button"
              onClick={refreshHistory}
              className="rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
            >
              Refresh history
            </button>
          </div>
        </section>
      ) : null}

      {historyState.status === 'ready' && records.length > 0 ? (
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Records returned
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
                {historyState.meta.count} operator-safe record
                {historyState.meta.count === 1 ? '' : 's'}
              </h2>
            </div>
            <p className="text-sm leading-6 text-zinc-500">
              Newest records appear first. Sensitive tokens and creative URLs are
              intentionally excluded.
            </p>
          </div>

          <div className="space-y-4">
            {records.map((record) => (
              <LaunchHistoryRecordCard key={record.id} record={record} />
            ))}
          </div>
        </section>
      ) : null}
    </section>
  )
}

export default HistoryPage
