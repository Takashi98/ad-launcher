const budgetFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function AdSetCard({ adSet, isSelected, onToggle }) {
  const isSelectable = adSet.status === 'active'

  return (
    <button
      type="button"
      onClick={() => onToggle(adSet.id)}
      disabled={!isSelectable}
      aria-pressed={isSelected}
      className={[
        'w-full rounded-[28px] border p-6 text-left transition-all duration-200',
        isSelected
          ? 'border-zinc-950 bg-zinc-950 text-white shadow-[0_30px_78px_-48px_rgba(15,23,42,0.88)] ring-1 ring-zinc-700'
          : isSelectable
            ? 'border-zinc-200/80 bg-white/92 text-zinc-950 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)] hover:-translate-y-1 hover:border-zinc-950/30 hover:bg-white hover:shadow-[0_26px_68px_-44px_rgba(15,23,42,0.42)]'
            : 'border-zinc-200/80 bg-zinc-100/70 text-zinc-500 opacity-80 shadow-[0_14px_35px_-30px_rgba(15,23,42,0.18)]',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={[
              'rounded-full border px-3 py-1.5 text-xs font-medium',
              isSelected
                ? 'border-white/10 bg-white/10 text-white'
                : isSelectable
                  ? 'border-zinc-200 bg-zinc-50 text-zinc-700'
                  : 'border-zinc-200 bg-zinc-100 text-zinc-500',
            ].join(' ')}
          >
            {adSet.audienceLabel}
          </span>
          <span
            className={[
              'rounded-full border px-3 py-1.5 text-xs font-medium',
              adSet.status === 'active'
                ? isSelected
                  ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : isSelected
                  ? 'border-zinc-500/30 bg-zinc-500/10 text-zinc-300'
                  : 'border-zinc-200 bg-zinc-100 text-zinc-500',
            ].join(' ')}
          >
            {adSet.status === 'active' ? 'Active' : 'Inactive'}
          </span>
        </div>

        <span
          className={[
            'text-sm font-semibold tracking-tight',
            isSelected
              ? 'text-white'
              : isSelectable
                ? 'text-zinc-950'
                : 'text-zinc-500',
          ].join(' ')}
        >
          {isSelected
            ? 'Selected'
            : isSelectable
              ? 'Click to select'
              : 'Not selectable'}
        </span>
      </div>

      <h3 className="mt-4 text-2xl font-semibold tracking-tight">{adSet.name}</h3>
      <p
        className={[
          'mt-3 text-sm leading-7',
          isSelected ? 'text-zinc-300' : 'text-zinc-600',
        ].join(' ')}
      >
        {adSet.description}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div
          className={[
            'rounded-2xl border px-4 py-3',
            isSelected
              ? 'border-white/10 bg-white/5'
              : 'border-zinc-200/80 bg-zinc-50',
          ].join(' ')}
        >
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Optimization
          </p>
          <p className="mt-2 text-sm font-medium tracking-tight">
            {adSet.optimizationLabel}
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
            Placements
          </p>
          <p className="mt-2 text-sm font-medium tracking-tight">
            {adSet.placementsLabel}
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
            Daily budget
          </p>
          <p className="mt-2 text-sm font-medium tracking-tight">
            {budgetFormatter.format(adSet.dailyBudget)}
          </p>
        </div>
      </div>
    </button>
  )
}

export default AdSetCard
