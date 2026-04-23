import { useState } from 'react'

const inputClasses =
  'mt-2 w-full rounded-[18px] border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition-colors duration-200 focus:border-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400'

function AdminBrandCard({ brand, onSave }) {
  const [draft, setDraft] = useState({
    name: brand.name,
    description: brand.description,
    metaAdAccountId: brand.metaAdAccountId,
    isActive: brand.isActive,
  })
  const [saveState, setSaveState] = useState({
    status: 'idle',
    message: '',
  })

  const isDirty =
    draft.name !== brand.name ||
    draft.description !== brand.description ||
    draft.metaAdAccountId !== brand.metaAdAccountId ||
    draft.isActive !== brand.isActive

  function updateDraft(field, value) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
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
      await onSave(brand.id, {
        name: draft.name,
        description: draft.description,
        metaAdAccountId: draft.metaAdAccountId,
        isActive: draft.isActive,
      })

      setSaveState({
        status: 'success',
        message: 'Brand updated.',
      })
    } catch (error) {
      const fieldMessages = Array.isArray(error?.details?.fields)
        ? error.details.fields.map((item) => item.message).join(' ')
        : ''

      setSaveState({
        status: 'error',
        message:
          fieldMessages || error?.message || 'Brand update could not be saved.',
      })
    }
  }

  return (
    <article className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.22)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Managed brand
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            {brand.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">{brand.id}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={[
              'rounded-full border px-3 py-1.5 text-xs font-medium',
              brand.isActive
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-zinc-200 bg-zinc-100 text-zinc-600',
            ].join(' ')}
          >
            {brand.isActive ? 'Active' : 'Inactive'}
          </span>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700">
            {brand.metaAdAccountId ? 'Mapped' : 'Mapping pending'}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
          Brand name
          <input
            type="text"
            value={draft.name}
            onChange={(event) => updateDraft('name', event.target.value)}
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
            Brand is visible to the app
          </label>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Inactive brands stay editable here but no longer appear in the
            regular brand selection flow.
          </p>
        </div>

        <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
          Meta ad account id
          <input
            type="text"
            value={draft.metaAdAccountId}
            onChange={(event) =>
              updateDraft('metaAdAccountId', event.target.value)
            }
            className={inputClasses}
            autoComplete="off"
          />
        </label>

        <div className="rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
            Mapping snapshot
          </p>
          <p className="mt-3 text-sm font-medium text-zinc-950">
            {draft.metaAdAccountId || 'No Meta ad account id set'}
          </p>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            The configured id is used later for account-aware brand mapping and
            admin operations.
          </p>
        </div>

        <label className="block lg:col-span-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
          Description
          <textarea
            value={draft.description}
            onChange={(event) => updateDraft('description', event.target.value)}
            rows={4}
            className={`${inputClasses} min-h-[124px] resize-y py-3`}
          />
        </label>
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
              No pending brand changes.
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!isDirty || saveState.status === 'saving'}
          className="inline-flex items-center justify-center rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
        >
          {saveState.status === 'saving' ? 'Saving brand...' : 'Save brand'}
        </button>
      </div>
    </article>
  )
}

export default AdminBrandCard
