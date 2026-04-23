function CreativePreviewCard({ creative, onRemove, disabled = false }) {
  const previewUrl = creative.previewUrl || creative.secureUrl || creative.url

  return (
    <article
      className={[
        'overflow-hidden rounded-[26px] border border-zinc-200/80 bg-white shadow-[0_18px_45px_-38px_rgba(15,23,42,0.35)] transition-all duration-200',
        disabled
          ? 'opacity-75'
          : 'hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_24px_55px_-36px_rgba(15,23,42,0.38)]',
      ].join(' ')}
    >
      <div className="aspect-[4/5] overflow-hidden bg-zinc-100">
        <img
          src={previewUrl}
          alt={creative.name}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="space-y-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
            {creative.formatLabel}
          </span>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
            {creative.fileSizeLabel}
          </span>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
            {creative.provider}
          </span>
        </div>

        <div>
          <p className="truncate text-sm font-medium text-zinc-950">
            {creative.name}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {creative.width && creative.height
              ? `${creative.width} x ${creative.height}px`
              : 'Preview ready from uploaded asset'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(creative.id)}
          disabled={disabled}
          className="inline-flex rounded-full border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/20 hover:bg-white disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
        >
          Remove
        </button>
      </div>
    </article>
  )
}

export default CreativePreviewCard
