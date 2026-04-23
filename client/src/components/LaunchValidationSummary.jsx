function LaunchValidationSummary({
  isLaunchReady,
  isRealLaunchEligible,
  isLauncherReadOnly,
  launchWriteEnabled,
  launchModeLabel,
  currentUserRoleLabel,
  readyCount,
  totalCount,
  validationErrors,
}) {
  const launchModeName = launchModeLabel.replace(/ mode$/i, '')

  if (isLauncherReadOnly) {
    return (
      <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-100 p-5 shadow-[0_16px_38px_-30px_rgba(15,23,42,0.18)]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
          Read-only access
        </p>
        <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
          {currentUserRoleLabel ?? 'Viewer'} access cannot submit launcher actions
        </h3>
        <p className="mt-2 text-sm leading-6 text-zinc-700">
          {readyCount}/{totalCount} required launch checks may still be completed,
          but dry-run review and real launch stay reserved for admin and operator
          sessions.
        </p>
      </div>
    )
  }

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
          {readyCount}/{totalCount} required launch checks are complete. Dry-run
          review can run against this payload
          {isRealLaunchEligible
            ? `, and real ${launchModeName.toLowerCase()} is available.`
            : launchWriteEnabled
              ? ', but the confirmed real launch action is temporarily unavailable from the current state.'
              : ', and real launch is disabled in this environment.'}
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
        backend review or real launch can succeed.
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
