import { useMemo, useState } from 'react'

const roleOptions = [
  { value: 'admin', label: 'Admin' },
  { value: 'operator', label: 'Operator' },
  { value: 'viewer', label: 'Viewer' },
]

const inputClasses =
  'mt-2 w-full rounded-[18px] border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition-colors duration-200 focus:border-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400'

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
    return 'No brands assigned yet.'
  }

  return allowedBrandIds
    .map((brandId) => brandLookup.get(brandId)?.name ?? brandId)
    .join(', ')
}

function AdminUserCard({ user, brands, onSave }) {
  const [draft, setDraft] = useState({
    role: user.role,
    isActive: user.isActive,
    allowedBrandIds: user.allowedBrandIds,
  })
  const [saveState, setSaveState] = useState({
    status: 'idle',
    message: '',
  })

  const brandLookup = useMemo(
    () => new Map(brands.map((brand) => [brand.id, brand])),
    [brands],
  )
  const normalizedAllowedBrandIds = [...draft.allowedBrandIds].sort()
  const normalizedUserAllowedBrandIds = [...user.allowedBrandIds].sort()
  const isDirty =
    draft.role !== user.role ||
    draft.isActive !== user.isActive ||
    normalizedAllowedBrandIds.join('|') !==
      normalizedUserAllowedBrandIds.join('|')

  function toggleBrand(brandId) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      allowedBrandIds: currentDraft.allowedBrandIds.includes(brandId)
        ? currentDraft.allowedBrandIds.filter(
            (allowedBrandId) => allowedBrandId !== brandId,
          )
        : [...currentDraft.allowedBrandIds, brandId],
    }))
    setSaveState({
      status: 'idle',
      message: '',
    })
  }

  async function handleSave() {
    if (!isDirty || saveState.status === 'saving') {
      return
    }

    setSaveState({
      status: 'saving',
      message: '',
    })

    try {
      await onSave(user.id, {
        role: draft.role,
        isActive: draft.isActive,
        allowedBrandIds: draft.allowedBrandIds,
      })

      setSaveState({
        status: 'success',
        message: 'User permissions updated.',
      })
    } catch (error) {
      const fieldMessages = Array.isArray(error?.details?.fields)
        ? error.details.fields.map((item) => item.message).join(' ')
        : ''

      setSaveState({
        status: 'error',
        message:
          fieldMessages || error?.message || 'User update could not be saved.',
      })
    }
  }

  return (
    <article className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.22)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Internal user
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            {user.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
            {roleOptions.find((option) => option.value === user.role)?.label ??
              'Viewer'}
          </span>
          <span
            className={[
              'rounded-full border px-3 py-1.5 text-xs font-medium',
              user.isActive
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-zinc-200 bg-zinc-100 text-zinc-600',
            ].join(' ')}
          >
            {user.isActive ? 'Active' : 'Inactive'}
          </span>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
            {user.allowedBrandIds.length} allowed brand
            {user.allowedBrandIds.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[220px_180px_minmax(0,1fr)]">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
          Role
          <select
            value={draft.role}
            onChange={(event) => {
              setDraft((currentDraft) => ({
                ...currentDraft,
                role: event.target.value,
              }))
              setSaveState({
                status: 'idle',
                message: '',
              })
            }}
            className={inputClasses}
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
            Active state
          </p>
          <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-medium text-zinc-950">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(event) => {
                setDraft((currentDraft) => ({
                  ...currentDraft,
                  isActive: event.target.checked,
                }))
                setSaveState({
                  status: 'idle',
                  message: '',
                })
              }}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-950 focus:ring-zinc-950"
            />
            User can sign in
          </label>
        </div>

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
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {saveState.status === 'success' ? (
            <p className="text-sm font-medium text-emerald-700">
              {saveState.message}
            </p>
          ) : null}
          {saveState.status === 'error' ? (
            <p className="text-sm font-medium text-rose-700">
              {saveState.message}
            </p>
          ) : null}
          {saveState.status === 'idle' && isDirty ? (
            <p className="text-sm text-amber-700">
              Unsaved changes are ready to apply.
            </p>
          ) : null}
          {saveState.status === 'idle' && !isDirty ? (
            <p className="text-sm text-zinc-500">
              No pending permission changes.
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!isDirty || saveState.status === 'saving'}
          className="inline-flex items-center justify-center rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
        >
          {saveState.status === 'saving' ? 'Saving user...' : 'Save user'}
        </button>
      </div>
    </article>
  )
}

export default AdminUserCard
