const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const statusStyles = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  failed: 'border-rose-200 bg-rose-50 text-rose-700',
  blocked: 'border-amber-200 bg-amber-50 text-amber-700',
}

const typeLabels = {
  dry_run: 'Dry run',
  single_launch: 'Single launch',
  bulk_launch: 'Bulk launch',
}

const modeLabels = {
  single: 'Single',
  bulk: 'Bulk',
}

function truncateValue(value, maxLength = 22) {
  if (!value) {
    return 'Not captured'
  }

  if (value.length > maxLength) {
    return `${value.slice(0, maxLength)}...`
  }

  return value
}

function formatCreatedAt(value) {
  if (!value) {
    return 'Unknown time'
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown time'
  }

  return dateTimeFormatter.format(parsedDate)
}

function getPrimaryMessage(record) {
  if (record.error?.message) {
    return record.error.message
  }

  if (record.message) {
    return record.message
  }

  if (record.type === 'dry_run') {
    return 'Backend review attempt recorded.'
  }

  if (record.type === 'bulk_launch') {
    return 'Bulk-launch attempt recorded.'
  }

  return 'Single-launch attempt recorded.'
}

function getAdSetSummary(adSetIds) {
  if (!adSetIds.length) {
    return 'No ad sets captured'
  }

  if (adSetIds.length === 1) {
    return truncateValue(adSetIds[0], 28)
  }

  return `${adSetIds.length} ad sets`
}

function LaunchHistoryRecordCard({ record }) {
  const creativeCount = record.creatives.length
  const statusClasses = statusStyles[record.status] ?? statusStyles.failed
  const typeLabel = typeLabels[record.type] ?? record.type
  const modeLabel = record.mode ? modeLabels[record.mode] ?? record.mode : 'N/A'
  const primaryMessage = getPrimaryMessage(record)

  return (
    <article className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)] sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
              {typeLabel}
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] ${statusClasses}`}
            >
              {record.status}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-600">
              {modeLabel}
            </span>
          </div>

          <h2 className="mt-4 text-xl font-semibold tracking-tight text-zinc-950">
            {record.adName || `${typeLabel} activity`}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-zinc-600">
            {primaryMessage}
          </p>
        </div>

        <div className="rounded-[22px] border border-zinc-200/80 bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
            Recorded
          </p>
          <p className="mt-2 font-medium text-zinc-950">
            {formatCreatedAt(record.createdAt)}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[22px] border border-zinc-200/80 bg-zinc-50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">
            Operator
          </p>
          <p className="mt-2 text-sm font-medium text-zinc-950">
            {record.user?.name || 'Unknown operator'}
          </p>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            {record.user?.email || 'No user email captured'}
          </p>
        </div>

        <div className="rounded-[22px] border border-zinc-200/80 bg-zinc-50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">
            Campaign
          </p>
          <p className="mt-2 text-sm font-medium text-zinc-950">
            {record.campaignName || truncateValue(record.campaignId, 28)}
          </p>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            {truncateValue(record.campaignId, 28)}
          </p>
        </div>

        <div className="rounded-[22px] border border-zinc-200/80 bg-zinc-50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">
            Ad sets
          </p>
          <p className="mt-2 text-sm font-medium text-zinc-950">
            {getAdSetSummary(record.adSetIds)}
          </p>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            {creativeCount} creative{creativeCount === 1 ? '' : 's'} captured
          </p>
        </div>

        <div className="rounded-[22px] border border-zinc-200/80 bg-zinc-50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">
            Meta objects
          </p>
          <p className="mt-2 text-sm font-medium text-zinc-950">
            {record.meta.adId ? truncateValue(record.meta.adId, 28) : 'No ad id'}
          </p>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Creative{' '}
            {record.meta.adCreativeId
              ? truncateValue(record.meta.adCreativeId, 24)
              : 'not created'}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <div className="rounded-[24px] border border-zinc-200/80 bg-white p-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">
            Context and assets
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
              Brand {truncateValue(record.brandId, 20)}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
              Page {truncateValue(record.identity.facebookPageId, 20)}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
              Instagram {truncateValue(record.identity.instagramAccountId, 20)}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
              Lead form {truncateValue(record.identity.leadFormId, 20)}
            </span>
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
              Writes {record.launchWriteEnabled ? 'enabled' : 'disabled'}
            </span>
          </div>

          {record.summary ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
                Review ad sets {record.summary.adSetCount ?? 0}
              </span>
              <span className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
                Review creatives {record.summary.creativeCount ?? 0}
              </span>
            </div>
          ) : null}
        </div>

        <div
          className={`rounded-[24px] border px-4 py-4 ${
            record.error
              ? 'border-rose-200 bg-rose-50'
              : 'border-zinc-200/80 bg-zinc-50'
          }`}
        >
          <p
            className={`text-[11px] uppercase tracking-[0.24em] ${
              record.error ? 'text-rose-700' : 'text-zinc-500'
            }`}
          >
            Outcome detail
          </p>
          <p
            className={`mt-3 text-sm font-medium ${
              record.error ? 'text-rose-950' : 'text-zinc-950'
            }`}
          >
            {record.error?.code || 'No error recorded'}
          </p>
          <p
            className={`mt-2 text-sm leading-6 ${
              record.error ? 'text-rose-800' : 'text-zinc-600'
            }`}
          >
            {record.error?.step
              ? `${record.error.message} Step: ${record.error.step}.`
              : record.error?.message || primaryMessage}
          </p>
          {record.error?.fields?.length ? (
            <div className="mt-3 space-y-2">
              {record.error.fields.slice(0, 3).map((fieldError) => (
                <div
                  key={`${record.id}-${fieldError.field}-${fieldError.message}`}
                  className="rounded-2xl border border-rose-200/80 bg-white/70 px-3 py-2"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
                    {fieldError.field || 'Field'}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-rose-900">
                    {fieldError.message}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default LaunchHistoryRecordCard
