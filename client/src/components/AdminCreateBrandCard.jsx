import { useState } from 'react'

const inputClasses =
  'mt-2 w-full rounded-[18px] border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition-colors duration-200 focus:border-zinc-950 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400'

const defaultDraft = {
  name: '',
  description: '',
  metaAdAccountId: '',
  isActive: true,
}

function AdminCreateBrandCard({ onCreate }) {
  const [draft, setDraft] = useState(defaultDraft)
  const [submitState, setSubmitState] = useState({
    status: 'idle',
    message: '',
  })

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
        description: draft.description,
        metaAdAccountId: draft.metaAdAccountId,
        isActive: draft.isActive,
      })

      setDraft(defaultDraft)
      setSubmitState({
        status: 'success',
        message: 'Brand created successfully.',
      })
    } catch (error) {
      const fieldMessages = Array.isArray(error?.details?.fields)
        ? error.details.fields.map((item) => item.message).join(' ')
        : ''

      setSubmitState({
        status: 'error',
        message:
          fieldMessages || error?.message || 'Brand creation could not be saved.',
      })
    }
  }

  return (
    <article className="rounded-[28px] border border-zinc-200/80 bg-white/92 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.22)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Create brand
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            Add a new brand mapping
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Create internal brands with a stable generated id, active state,
            description, and Meta ad account mapping for later access control
            and launcher flows.
          </p>
        </div>

        <div className="rounded-[22px] border border-zinc-200 bg-zinc-50 px-4 py-4 lg:max-w-sm">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            Mapping guidance
          </p>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Brand ids are generated from the name once, and the Meta ad account
            id should match the account this brand will operate against.
          </p>
        </div>
      </div>

      <form className="mt-6" onSubmit={handleSubmit}>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Brand name
            <input
              type="text"
              value={draft.name}
              onChange={(event) => updateDraft('name', event.target.value)}
              placeholder="Done For You Dental"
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
              Brand is available to the app
            </label>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Meta ad account id
            <input
              type="text"
              value={draft.metaAdAccountId}
              onChange={(event) =>
                updateDraft('metaAdAccountId', event.target.value)
              }
              placeholder="act_1234567890"
              className={inputClasses}
              autoComplete="off"
            />
          </label>

          <label className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700">
            Description
            <textarea
              value={draft.description}
              onChange={(event) => updateDraft('description', event.target.value)}
              placeholder="Internal summary for operators and admins."
              rows={4}
              className={`${inputClasses} min-h-[124px] resize-y py-3`}
            />
          </label>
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
                Newly created brands appear in the editable list below
                immediately.
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitState.status === 'saving'}
            className="inline-flex items-center justify-center rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
          >
            {submitState.status === 'saving' ? 'Creating brand...' : 'Create brand'}
          </button>
        </div>
      </form>
    </article>
  )
}

export default AdminCreateBrandCard
