function LauncherSection({ eyebrow, title, description, children, aside }) {
  return (
    <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-3xl">
          <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
            {eyebrow}
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
            {title}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
            {description}
          </p>
        </div>

        {aside ? <div className="xl:max-w-sm">{aside}</div> : null}
      </div>

      <div className="mt-8 border-t border-zinc-200/70 pt-8">{children}</div>
    </section>
  )
}

export default LauncherSection
