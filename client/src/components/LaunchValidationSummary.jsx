function LaunchValidationSummary({
  isLaunchReady,
  readyCount,
  totalCount,
  validationErrors,
}) {
  if (isLaunchReady) {
    return (
      <div className="rounded-[24px] border border-emerald-200/80 bg-emerald-50 p-5 shadow-[0_16px_38px_-30px_rgba(5,150,105,0.25)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-emerald-700">
          Validation ready
        </p>
        <h3 className="mt-3 text-lg font-semibold tracking-tight text-emerald-950">
          All required launch inputs are ready
        </h3>
        <p className="mt-2 text-sm leading-6 text-emerald-800">
          {readyCount}/{totalCount} required launch checks are complete. The
          backend review can now run against this payload.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-[24px] border border-amber-200/80 bg-amber-50 p-5 shadow-[0_16px_38px_-30px_rgba(217,119,6,0.2)]">
      <p className="text-[11px] uppercase tracking-[0.28em] text-amber-700">
        Validation warning
      </p>
      <h3 className="mt-3 text-lg font-semibold tracking-tight text-amber-950">
        Submission is currently blocked
      </h3>
      <p className="mt-2 text-sm leading-6 text-amber-800">
        {validationErrors.length} required item
        {validationErrors.length === 1 ? '' : 's'} still need attention before
        the dry-run submit can succeed.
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

export default LaunchValidationSummary
