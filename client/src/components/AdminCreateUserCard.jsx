import { useMemo, useState } from 'react'

const roleOptions = [
  { value: 'admin', label: 'Admin' },
  { value: 'operator', label: 'Operator' },
  { value: 'viewer', label: 'Viewer' },
]

const inputClasses =
  'mt-2 w-full rounded-[18px] border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition-colors duration-200 focus:border-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400'

const defaultDraft = {
  name: '',
  email: '',
  password: '',
  role: 'viewer',
  allowedBrandIds: [],
  isActive: true,
}

function getBrandHelperText(brand) {
  return (
    brand.description ||
    brand.metaAdAccountId ||
    brand.vertical ||
    'Meta account mapping pending.'
  )
}

function getAllowedBrandSummary(allowedBrandIds, brandLookup, role) {
  if (role === 'admin') {
    return 'Admin keeps broad backend access across all brands.'
  }

  if (allowedBrandIds.length === 0) {
    return 'No brand access will be assigned until brands are selected.'
  }

  return allowedBrandIds
    .map((brandId) => brandLookup.get(brandId)?.name ?? brandId)
    .join(', ')
}

function AdminCreateUserCard({ brands, onCreate }) {
  const [draft, setDraft] = useState(defaultDraft)
  const [submitState, setSubmitState] = useState({
    status: 'idle',
    message: '',
  })

  const brandLookup = useMemo(
    () => new Map(brands.map((brand) => [brand.id, brand])),
    [brands],
  )

  function updateDraft(field, value) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }))
    setSubmitState({
      status: 'idle',
      message: '',
    })
  }

  function toggleBrand(brandId) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      allowedBrandIds: currentDraft.allowedBrandIds.includes(brandId)
        ? currentDraft.allowedBrandIds.filter(
            (allowedBrandId) => allowedBrandId !== brandId,
          )
        : [...currentDraft.allowedBrandIds, brandId],
    }))
    setSubmitState({
      status: 'idle',
      message: '',
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitState.status === 'saving') {
      return
    }

    setSubmitState({
      status: 'saving',
      message: '',
    })

    try {
      await onCreate({
        name: draft.name,
        email: draft.email,
        password: draft.password,
        role: draft.role,
        allowedBrandIds: draft.allowedBrandIds,
        isActive: draft.isActive,
      })

      setDraft(defaultDraft)
      setSubmitState({
        status: 'success',
        message: 'User created successfully.',
      })
    } catch (error) {
      const fieldMessages = Array.isArray(error?.details?.fields)
        ? error.details.fields.map((item) => item.message).join(' ')
        : ''

      setSubmitState({
        status: 'error',
        message:
          fieldMessages || error?.message || 'User creation could not be saved.',
      })
    }
  }

  return (
    <article className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.22)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Create internal user
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            Add a new operator, viewer, or admin
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Create internal users directly from the app with a role, brand
            access, active state, and an initial password. Password hashes stay
            backend-only and are never returned here.
          </p>
        </div>

        <div className="rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-4 lg:max-w-sm">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Creation guidance
          </p>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            New users default to the safest role and no brand access unless you
            assign it. Passwords must be at least 8 characters.
          </p>
        </div>
      </div>

      <form className="mt-6" onSubmit={handleSubmit}>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_220px]">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Full name
            <input
              type="text"
              value={draft.name}
              onChange={(event) => updateDraft('name', event.target.value)}
              placeholder="Taylor Rowan"
              className={inputClasses}
              autoComplete="off"
            />
          </label>

          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Role
            <select
              value={draft.role}
              onChange={(event) => updateDraft('role', event.target.value)}
              className={inputClasses}
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Email
            <input
              type="email"
              value={draft.email}
              onChange={(event) => updateDraft('email', event.target.value)}
              placeholder="taylor@doneforyou.internal"
              className={inputClasses}
              autoComplete="off"
            />
          </label>

          <div className="rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
              Active state
            </p>
            <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-medium text-zinc-950">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(event) => updateDraft('isActive', event.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-zinc-950 focus:ring-zinc-950"
              />
              User can sign in immediately
            </label>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Initial password
            <input
              type="password"
              value={draft.password}
              onChange={(event) => updateDraft('password', event.target.value)}
              placeholder="At least 8 characters"
              className={inputClasses}
              autoComplete="new-password"
            />
          </label>

          <div className="rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
              Allowed brands
            </p>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              {getAllowedBrandSummary(
                draft.allowedBrandIds,
                brandLookup,
                draft.role,
              )}
            </p>

            {brands.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-500">
                Brand options are unavailable right now.
              </p>
            ) : (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {brands.map((brand) => {
                  const isSelected = draft.allowedBrandIds.includes(brand.id)

                  return (
                    <label
                      key={brand.id}
                      className={[
                        'flex cursor-pointer items-start gap-3 rounded-[18px] border px-3 py-3 text-sm transition-colors duration-200',
                        isSelected
                          ? 'border-zinc-950 bg-white text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300',
                      ].join(' ')}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleBrand(brand.id)}
                        className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-zinc-950 focus:ring-zinc-950"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium">{brand.name}</span>
                        <span className="mt-1 block text-xs leading-5 text-zinc-500">
                          {getBrandHelperText(brand)}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {submitState.status === 'success' ? (
              <p className="text-sm font-medium text-emerald-700">
                {submitState.message}
              </p>
            ) : null}
            {submitState.status === 'error' ? (
              <p className="text-sm font-medium text-rose-700">
                {submitState.message}
              </p>
            ) : null}
            {submitState.status === 'idle' ? (
              <p className="text-sm text-zinc-500">
                Created users appear in the editable list below immediately.
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitState.status === 'saving'}
            className="inline-flex items-center justify-center rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
          >
            {submitState.status === 'saving' ? 'Creating user...' : 'Create user'}
          </button>
        </div>
      </form>
    </article>
  )
}

export default AdminCreateUserCard
