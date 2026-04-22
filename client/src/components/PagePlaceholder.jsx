function PagePlaceholder({ eyebrow, title, description, metrics, panels, nextItems }) {
  return (
    <section className="flex flex-col gap-6">
      <div className="overflow-hidden rounded-[30px] border border-zinc-200/80 bg-white/85 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              {description}
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Current status
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              Placeholder foundation only
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              Task 001 creates the routed shell and base design language. Live
              workflows and data arrive in later tasks.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5"
            >
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                {metric.label}
              </p>
              <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                {metric.value}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {metric.caption}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.95fr)]">
        <div className="grid gap-4 md:grid-cols-2">
          {panels.map((panel) => (
            <article
              key={panel.title}
              className="rounded-[28px] border border-zinc-200/80 bg-white/80 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]"
            >
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                {panel.eyebrow}
              </p>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
                {panel.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-600">
                {panel.description}
              </p>
            </article>
          ))}
        </div>

        <aside className="rounded-[28px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Planned content
          </p>
          <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
            What this page will eventually contain
          </h2>

          <div className="mt-6 space-y-4">
            {nextItems.map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3"
              >
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-zinc-950" />
                <p className="text-sm leading-6 text-zinc-700">{item}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}

export default PagePlaceholder
