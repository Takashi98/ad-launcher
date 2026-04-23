import { useEffect, useMemo, useState } from 'react'
import { useAuthContext } from '../app/auth-context.jsx'
import AdminCreateUserCard from '../components/AdminCreateUserCard.jsx'
import AdminUserCard from '../components/AdminUserCard.jsx'
import {
  createAdminUser,
  fetchAdminBrands,
  fetchAdminUsers,
  updateAdminUser,
} from '../services/mock-contract-api.js'

function AdminUsersPage() {
  const { currentUser } = useAuthContext()
  const [reloadToken, setReloadToken] = useState(0)
  const [pageState, setPageState] = useState({
    users: [],
    brands: [],
    status: 'loading',
    error: null,
  })

  useEffect(() => {
    const abortController = new AbortController()

    async function loadAdminData() {
      setPageState((currentState) => ({
        ...currentState,
        status: 'loading',
        error: null,
      }))

      try {
        const [usersResponse, brandsResponse] = await Promise.all([
          fetchAdminUsers({ signal: abortController.signal }),
          fetchAdminBrands({ signal: abortController.signal }),
        ])

        if (abortController.signal.aborted) {
          return
        }

        setPageState({
          users: usersResponse.items,
          brands: brandsResponse.items,
          status: 'ready',
          error: null,
        })
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        setPageState({
          users: [],
          brands: [],
          status: 'error',
          error,
        })
      }
    }

    loadAdminData()

    return () => {
      abortController.abort()
    }
  }, [reloadToken])

  async function handleSaveUser(userId, updates) {
    const updatedUser = await updateAdminUser(userId, updates)

    setPageState((currentState) => ({
      ...currentState,
      users: currentState.users.map((user) =>
        user.id === updatedUser.id ? updatedUser : user,
      ),
    }))

    return updatedUser
  }

  async function handleCreateUser(payload) {
    const createdUser = await createAdminUser(payload)

    setPageState((currentState) => ({
      ...currentState,
      users: [createdUser, ...currentState.users],
    }))

    return createdUser
  }

  function refreshPage() {
    setReloadToken((currentValue) => currentValue + 1)
  }

  const users = pageState.users
  const brands = pageState.brands
  const adminCount = users.filter((user) => user.role === 'admin').length
  const operatorCount = users.filter((user) => user.role === 'operator').length
  const viewerCount = users.filter((user) => user.role === 'viewer').length
  const inactiveCount = users.filter((user) => !user.isActive).length
  const currentAdminRecord = useMemo(
    () => users.find((user) => user.email === currentUser?.email) ?? null,
    [currentUser?.email, users],
  )

  if (pageState.status === 'loading') {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          Admin tools
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Loading internal users
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          Pulling users and brand options from the backend so roles and allowed
          brand access can be managed safely in one place.
        </p>
      </section>
    )
  }

  if (pageState.status === 'error') {
    return (
      <section className="rounded-[30px] border border-rose-200 bg-rose-50 p-6 shadow-[0_24px_65px_-45px_rgba(190,24,93,0.18)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-rose-700">
          Admin tools
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
          Users could not load
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-rose-900 sm:text-base">
          {pageState.error?.message ??
            'The backend could not return the admin users list.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshPage}
            className="inline-flex rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
          >
            Retry admin load
          </button>
        </div>
      </section>
    )
  }

  if (users.length === 0) {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          Admin tools
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          No internal users were found
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          The admin users API returned an empty list. The initial admin
          bootstrap should normally create at least one record.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshPage}
            className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
          >
            Refresh users
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              Admin tools
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Users and permissions
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              Manage internal users, roles, allowed brand access, and active
              state from one admin-only surface without touching MongoDB
              directly.
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Current admin session
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              {currentUser?.name ?? 'Admin'}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              {currentAdminRecord
                ? `${currentAdminRecord.role} / ${currentAdminRecord.isActive ? 'active' : 'inactive'}`
                : 'Using admin-only access to manage internal users.'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 2xl:grid-cols-5">
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Users
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {users.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Internal user records returned by the backend.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Admins
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {adminCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Full internal access across all brands.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Operators
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {operatorCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Can review and launch inside assigned brands.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Viewers
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {viewerCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Read-only access inside assigned brands.
            </p>
          </div>
          <div className="rounded-[24px] border border-zinc-200/80 bg-[var(--app-panel-strong)] p-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Inactive
            </p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
              {inactiveCount}
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Users blocked from signing in.
            </p>
          </div>
        </div>
      </div>

      <AdminCreateUserCard brands={brands} onCreate={handleCreateUser} />

      <div className="rounded-[28px] border border-zinc-200/80 bg-white/90 p-5 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.22)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Edit permissions
            </p>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
              Update one user at a time
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Role, allowed brands, and active state save independently per
              user. Passwords and other sensitive fields are intentionally not
              exposed here.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshPage}
            className="inline-flex rounded-full border border-zinc-300 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-white"
          >
            Refresh users
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {users.map((user) => (
          <AdminUserCard
            key={`${user.id}:${reloadToken}`}
            user={user}
            brands={brands}
            onSave={handleSaveUser}
          />
        ))}
      </div>
    </section>
  )
}

export default AdminUsersPage
