import { Link } from 'react-router-dom'

function AdSetRequiredState({
  pageLabel,
  brandName,
  campaignName,
  description,
  items,
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-[30px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              Ad-set context required
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Choose one or more ad sets to unlock {pageLabel}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-zinc-200 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white">
              {brandName}
            </span>
            <span className="max-w-[240px] truncate rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
              {campaignName}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to="/campaigns"
            className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
          >
            Choose ad sets first
          </Link>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-600">
            Frontend ad-set foundation
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.title}
            className="rounded-[24px] border border-zinc-200/80 bg-white/80 p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]"
          >
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              {item.eyebrow}
            </p>
            <h2 className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {item.title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              {item.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default AdSetRequiredState
