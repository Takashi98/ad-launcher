function CreativePreviewCard({ creative, onRemove }) {
  return (
    <article className="overflow-hidden rounded-[26px] border border-zinc-200/80 bg-white shadow-[0_18px_45px_-38px_rgba(15,23,42,0.35)]">
      <div className="aspect-[4/5] overflow-hidden bg-zinc-100">
        <img
          src={creative.previewUrl}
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
        </div>

        <div>
          <p className="truncate text-sm font-medium text-zinc-950">
            {creative.name}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {creative.width && creative.height
              ? `${creative.width} x ${creative.height}px`
              : 'Preview loaded locally'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(creative.id)}
          className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950"
        >
          Remove
        </button>
      </div>
    </article>
  )
}

export default CreativePreviewCard
