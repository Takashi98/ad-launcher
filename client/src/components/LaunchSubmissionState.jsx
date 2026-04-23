function formatStatusLabel(status) {
  return String(status || 'unknown')
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function renderReadOnlyCard(currentUserRoleLabel) {
  return (
    <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-100 p-5 shadow-[0_16px_38px_-30px_rgba(15,23,42,0.18)]">
      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
        Read-only access
      </p>
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
        {currentUserRoleLabel ?? 'Viewer'} access cannot submit launcher actions
      </h3>
      <p className="mt-2 text-sm leading-6 text-zinc-700">
        Payload details remain visible for review, but dry-run review and real
        Meta launch stay reserved for admin and operator sessions.
      </p>
    </div>
  )
}

function LaunchSubmissionState({
  status,
  submissionAction,
  launchModeLabel,
  launchWriteEnabled,
  isLauncherReadOnly,
  currentUserRoleLabel,
  validationErrors,
  submissionError,
  result,
  isRealLaunchEligible,
}) {
  const launchModeName = launchModeLabel.replace(/ mode$/i, '')

  if (status === 'submitting') {
    if (submissionAction === 'launch') {
      const isBulkLaunch = launchModeName.toLowerCase().includes('bulk')

      return (
        <div className="rounded-[24px] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-[0_18px_46px_-34px_rgba(15,23,42,0.55)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-400">
            Real launch in progress
          </p>
          <h3 className="mt-3 text-lg font-semibold tracking-tight">
            {isBulkLaunch
              ? 'Creating real paused Meta ads'
              : 'Creating a real paused Meta ad'}
          </h3>
          <p className="mt-2 text-sm leading-6 text-zinc-300">
            {isBulkLaunch
              ? 'The launcher is sending the authenticated bulk-launch payload to the backend. This creates one real paused Meta ad for each selected ad set if the request succeeds.'
              : 'The launcher is sending the authenticated single-launch payload to the backend. This creates a real paused Meta ad if the request succeeds.'}
          </p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-white" />
          </div>
        </div>
      )
    }

    return (
      <div className="rounded-[24px] border border-zinc-200 bg-zinc-950 p-5 text-white shadow-[0_18px_46px_-34px_rgba(15,23,42,0.55)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-400">
          Dry run in progress
        </p>
        <h3 className="mt-3 text-lg font-semibold tracking-tight">
          Sending backend dry-run review
        </h3>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          The launcher is sending the current review payload to the backend
          review endpoint. No Meta launch request is being made.
        </p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-white" />
        </div>
      </div>
    )
  }

  if (status === 'success' && result) {
    if (submissionAction === 'launch') {
      if (result.mode === 'bulk') {
        return (
          <div className="rounded-[24px] border border-emerald-200/80 bg-emerald-50 p-5 shadow-[0_16px_38px_-30px_rgba(5,150,105,0.25)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-emerald-700">
              Real bulk launch success
            </p>
            <h3 className="mt-3 text-lg font-semibold tracking-tight text-emerald-950">
              Real paused Meta ads created
            </h3>
            <p className="mt-2 text-sm leading-6 text-emerald-800">
              {result.summary?.resultCount ?? result.results.length} paused Meta
              ads were created at {result.completedAtLabel}. Each selected ad
              set received its own ad.
            </p>
            {result.message ? (
              <p className="mt-3 text-sm leading-6 text-emerald-800">
                {result.message}
              </p>
            ) : null}

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                  Launch mode
                </p>
                <p className="mt-2 text-sm font-medium text-emerald-950">
                  Bulk launch mode
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                  Ad sets launched
                </p>
                <p className="mt-2 text-sm font-medium text-emerald-950">
                  {result.summary?.adSetCount ?? result.results.length}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                  Ads created
                </p>
                <p className="mt-2 text-sm font-medium text-emerald-950">
                  {result.summary?.resultCount ?? result.results.length}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {result.results.map((item) => (
                <div
                  key={`${item.adSetId}-${item.adId}`}
                  className="rounded-2xl border border-emerald-200 bg-white px-4 py-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                        {item.adSetName || item.adSetId}
                      </p>
                      <p className="mt-2 text-sm font-medium text-emerald-950">
                        {item.adName}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-emerald-800">
                        {item.adSetId}
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                      {formatStatusLabel(item.status)}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 px-3 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                        Ad creative ID
                      </p>
                      <p className="mt-2 text-sm font-medium text-emerald-950">
                        {item.adCreativeId}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 px-3 py-3">
                      <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                        Ad ID
                      </p>
                      <p className="mt-2 text-sm font-medium text-emerald-950">
                        {item.adId}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      }

      return (
        <div className="rounded-[24px] border border-emerald-200/80 bg-emerald-50 p-5 shadow-[0_16px_38px_-30px_rgba(5,150,105,0.25)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-emerald-700">
            Real launch success
          </p>
          <h3 className="mt-3 text-lg font-semibold tracking-tight text-emerald-950">
            Real paused Meta ad created
          </h3>
            <p className="mt-2 text-sm leading-6 text-emerald-800">
            {launchModeName} created a real Meta ad at {result.completedAtLabel}.
            The ad was created in paused status and is not live yet.
          </p>
          {result.message ? (
            <p className="mt-3 text-sm leading-6 text-emerald-800">
              {result.message}
            </p>
          ) : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                Launch mode
              </p>
              <p className="mt-2 text-sm font-medium text-emerald-950">
                Single launch mode
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                Ad set used
              </p>
              <p className="mt-2 text-sm font-medium text-emerald-950">
                {result.adSetName}
              </p>
              <p className="mt-1 text-xs leading-5 text-emerald-800">
                {result.adSetId}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                Ad creative ID
              </p>
              <p className="mt-2 text-sm font-medium text-emerald-950">
                {result.adCreativeId}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                Ad ID
              </p>
              <p className="mt-2 text-sm font-medium text-emerald-950">
                {result.adId}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3 sm:col-span-2">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                Status
              </p>
              <p className="mt-2 text-sm font-medium text-emerald-950">
                {formatStatusLabel(result.status)}
              </p>
              <p className="mt-1 text-xs leading-5 text-emerald-800">
                The created Meta ad is paused and requires a later activation
                step outside this task.
              </p>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="rounded-[24px] border border-emerald-200/80 bg-emerald-50 p-5 shadow-[0_16px_38px_-30px_rgba(5,150,105,0.25)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-emerald-700">
          Dry-run success
        </p>
        <h3 className="mt-3 text-lg font-semibold tracking-tight text-emerald-950">
          Backend dry-run review completed
        </h3>
          <p className="mt-2 text-sm leading-6 text-emerald-800">
          {launchModeName} was ready to launch for {result.adSetCount} ad set
          {result.adSetCount === 1 ? '' : 's'} at {result.completedAtLabel}.
        </p>
        {result.message ? (
          <p className="mt-3 text-sm leading-6 text-emerald-800">
            {result.message}
          </p>
        ) : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
              Ad name
            </p>
            <p className="mt-2 text-sm font-medium text-emerald-950">
              {result.adName}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
              Creatives
            </p>
            <p className="mt-2 text-sm font-medium text-emerald-950">
              {result.creativeCount} uploaded creative
              {result.creativeCount === 1 ? '' : 's'} prepared
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-emerald-800">
          This dry run does not create anything in Meta.
        </p>
      </div>
    )
  }

  if (status === 'blocked') {
    if (isLauncherReadOnly) {
      return renderReadOnlyCard(currentUserRoleLabel)
    }

    if (submissionAction === 'launch') {
      return (
        <div className="rounded-[24px] border border-amber-200/80 bg-amber-50 p-5 shadow-[0_16px_38px_-30px_rgba(217,119,6,0.2)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-amber-700">
            Real launch blocked
          </p>
          <h3 className="mt-3 text-lg font-semibold tracking-tight text-amber-950">
            {launchWriteEnabled
              ? `Real ${launchModeName.toLowerCase()} cannot continue yet`
              : 'Real Meta launch is disabled in this environment'}
          </h3>
          <p className="mt-2 text-sm leading-6 text-amber-800">
            {launchWriteEnabled
              ? `Complete the required launcher inputs first. The confirmed ${launchModeName.toLowerCase()} action only proceeds once the payload and typed confirmation are both valid.`
              : 'Dry-run review stays available, but the backend is currently blocking real Meta write requests for safety.'}
          </p>
          {validationErrors.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {validationErrors.map((item) => (
                <span
                  key={item.field}
                  className="rounded-full border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900"
                >
                  {item.label}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      )
    }

    return (
      <div className="rounded-[24px] border border-amber-200/80 bg-amber-50 p-5 shadow-[0_16px_38px_-30px_rgba(217,119,6,0.2)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-amber-700">
          Submission blocked
        </p>
        <h3 className="mt-3 text-lg font-semibold tracking-tight text-amber-950">
          Dry-run submit cannot continue yet
        </h3>
        <p className="mt-2 text-sm leading-6 text-amber-800">
          Fill the remaining required inputs, then run the simulation again.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {validationErrors.map((item) => (
            <span
              key={item.field}
              className="rounded-full border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900"
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>
    )
  }

  if (status === 'error' && submissionError) {
    if (submissionAction === 'launch') {
      const isWriteDisabledError = submissionError.code === 'LAUNCH_WRITE_DISABLED'
      const partialResults = Array.isArray(submissionError.results)
        ? submissionError.results
        : []

      return (
        <div className="rounded-[24px] border border-rose-200/80 bg-rose-50 p-5 shadow-[0_16px_38px_-30px_rgba(190,24,93,0.18)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-rose-700">
            {isWriteDisabledError ? 'Real launch disabled' : 'Real launch failed'}
          </p>
          <h3 className="mt-3 text-lg font-semibold tracking-tight text-rose-950">
            {isWriteDisabledError
              ? 'The backend blocked real launch in this environment'
              : `The real ${launchModeName.toLowerCase()} request did not complete`}
          </h3>
          <p className="mt-2 text-sm leading-6 text-rose-900">
            {submissionError.message}
          </p>
          {submissionError.stepLabel ? (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">
                Failed step
              </p>
              <p className="mt-2 text-sm leading-6 text-rose-900">
                {submissionError.stepLabel}
                {submissionError.adSetName
                  ? ` for ${submissionError.adSetName}.`
                  : '.'}
              </p>
            </div>
          ) : null}
          {partialResults.length > 0 ? (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">
                Completed before failure
              </p>
              {partialResults.map((item) => (
                <div
                  key={`${item.adSetId}-${item.adId}`}
                  className="rounded-2xl border border-rose-200 bg-white px-4 py-3"
                >
                  <p className="text-sm font-medium text-rose-950">
                    {item.adSetName || item.adSetId}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-rose-900">
                    {item.adId} / {item.adCreativeId}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
          {submissionError.validationErrors.length > 0 ? (
            <div className="mt-4 space-y-2">
              {submissionError.validationErrors.map((item) => (
                <div
                  key={`${item.field}-${item.message}`}
                  className="rounded-2xl border border-rose-200 bg-white px-4 py-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">
                    {item.label}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-rose-900">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-rose-800">
              Review the launcher inputs and retry only when this {launchModeName.toLowerCase()}{' '}
              is safe to create as real paused Meta inventory.
            </p>
          )}
        </div>
      )
    }

    return (
      <div className="rounded-[24px] border border-rose-200/80 bg-rose-50 p-5 shadow-[0_16px_38px_-30px_rgba(190,24,93,0.18)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-rose-700">
          Backend review failed
        </p>
        <h3 className="mt-3 text-lg font-semibold tracking-tight text-rose-950">
          The dry-run review request could not complete
        </h3>
        <p className="mt-2 text-sm leading-6 text-rose-900">
          {submissionError.message}
        </p>
        {submissionError.validationErrors.length > 0 ? (
          <div className="mt-4 space-y-2">
            {submissionError.validationErrors.map((item) => (
              <div
                key={`${item.field}-${item.message}`}
                className="rounded-2xl border border-rose-200 bg-white px-4 py-3"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">
                  {item.label}
                </p>
                <p className="mt-2 text-sm leading-6 text-rose-900">
                  {item.message}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-rose-800">
            Retry the backend review once the backend API is reachable again.
          </p>
        )}
      </div>
    )
  }

  if (isLauncherReadOnly) {
    return renderReadOnlyCard(currentUserRoleLabel)
  }

  return (
    <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
        Launch actions
      </p>
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
        Dry run stays available
      </h3>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        You can keep using backend dry-run review at any time. Real{' '}
        {launchModeName.toLowerCase()} becomes available only when the payload is
        fully valid
        {isRealLaunchEligible
          ? '. The real launch confirmation can be opened below.'
          : launchWriteEnabled
            ? '.'
            : '. The backend write path is currently disabled for safety.'}
      </p>
    </div>
  )
}

export default LaunchSubmissionState
