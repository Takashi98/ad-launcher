function PerformanceSummaryCard({ label, value, caption, inverted = false }) {
  return (
    <article
      className={[
        'rounded-[24px] border p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]',
        inverted
          ? 'border-zinc-950 bg-zinc-950 text-white'
          : 'border-zinc-200/80 bg-white/88 text-zinc-950',
      ].join(' ')}
    >
      <p
        className={[
          'text-[11px] uppercase tracking-[0.28em]',
          inverted ? 'text-zinc-400' : 'text-zinc-500',
        ].join(' ')}
      >
        {label}
      </p>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
      <p
        className={[
          'mt-3 text-sm leading-6',
          inverted ? 'text-zinc-300' : 'text-zinc-600',
        ].join(' ')}
      >
        {caption}
      </p>
    </article>
  )
}

export default PerformanceSummaryCard
