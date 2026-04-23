function LaunchSubmissionState({
  status,
  launchModeLabel,
  validationErrors,
  submissionError,
  result,
}) {
  if (status === 'submitting') {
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
    return (
      <div className="rounded-[24px] border border-emerald-200/80 bg-emerald-50 p-5 shadow-[0_16px_38px_-30px_rgba(5,150,105,0.25)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-emerald-700">
          Simulated success
        </p>
        <h3 className="mt-3 text-lg font-semibold tracking-tight text-emerald-950">
          Backend dry-run review completed
        </h3>
        <p className="mt-2 text-sm leading-6 text-emerald-800">
          {launchModeLabel} was ready to launch for {result.adSetCount} ad set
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
          Real Meta launch execution is still disabled in this task.
        </p>
      </div>
    )
  }

  if (status === 'blocked') {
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

  return (
    <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
        Backend review
      </p>
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
        Dry run only
      </h3>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        This review sends the current launcher payload to the backend review
        endpoint and surfaces whether the request is ready, but it still does
        not launch anything in Meta.
      </p>
    </div>
  )
}

export default LaunchSubmissionState
