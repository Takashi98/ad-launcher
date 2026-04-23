import { Link } from 'react-router-dom'

function RestrictedAccessState({
  eyebrow = 'Restricted access',
  title,
  description,
  items = [],
  actionLabel = null,
  actionTo = '/brands',
  secondaryLabel = 'Backend access enforced',
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-[30px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          {description}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {actionLabel ? (
            <Link
              to={actionTo}
              className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
            >
              {actionLabel}
            </Link>
          ) : null}
          {secondaryLabel ? (
            <span className="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-600">
              {secondaryLabel}
            </span>
          ) : null}
        </div>
      </div>

      {items.length > 0 ? (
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
      ) : null}
    </section>
  )
}

export default RestrictedAccessState
