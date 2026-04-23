/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useCallback } from 'react'
import {
  clearStoredAuthSession,
  getStoredAuthSession,
  persistAuthSession,
} from './auth-storage.js'
import {
  canUseLauncherActionsForUser,
  formatUserRoleLabel,
  isAdminUser,
  isViewerOnlyRole,
  normalizeUserRole,
} from './authz.js'
import {
  fetchCurrentSession,
  loginAuth,
  logoutAuth,
} from '../services/mock-contract-api.js'

const AuthContext = createContext(null)

const defaultAppCapabilities = {
  launchWriteEnabled: false,
  launchConfirmationText: 'CREATE PAUSED META AD',
}

function normalizeAuthUser(user) {
  if (!user) {
    return null
  }

  return {
    ...user,
    role: normalizeUserRole(user.role),
  }
}

function normalizeStoredSession(apiSession) {
  return {
    token: apiSession?.session?.token ?? apiSession?.token ?? '',
    expiresAt: apiSession?.session?.expiresAt ?? apiSession?.expiresAt ?? null,
    user: normalizeAuthUser(apiSession?.user),
    capabilities: {
      launchWriteEnabled:
        typeof apiSession?.capabilities?.launchWriteEnabled === 'boolean'
          ? apiSession.capabilities.launchWriteEnabled
          : defaultAppCapabilities.launchWriteEnabled,
      launchConfirmationText:
        apiSession?.capabilities?.launchConfirmationText ??
        defaultAppCapabilities.launchConfirmationText,
    },
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => {
    const storedSession = getStoredAuthSession()
    const normalizedUser = normalizeAuthUser(storedSession?.user)

    if (!storedSession?.token) {
      return {
        status: 'unauthenticated',
        session: null,
        user: null,
        capabilities: defaultAppCapabilities,
      }
    }

    return {
      status: 'checking',
      session: {
        ...storedSession,
        user: normalizedUser,
      },
      user: normalizedUser,
      capabilities: storedSession.capabilities ?? defaultAppCapabilities,
    }
  })

  useEffect(() => {
    if (!authState.session?.token) {
      return
    }

    const abortController = new AbortController()

    async function restoreSession() {
      try {
        const response = await fetchCurrentSession({
          signal: abortController.signal,
        })

        const nextSession = normalizeStoredSession({
          ...response,
          session: {
            ...response.session,
            token: authState.session.token,
          },
        })

        persistAuthSession(nextSession)

        if (abortController.signal.aborted) {
          return
        }

        setAuthState({
          status: 'authenticated',
          session: nextSession,
          user: nextSession.user,
          capabilities: nextSession.capabilities,
        })
      } catch {
        if (abortController.signal.aborted) {
          return
        }

        clearStoredAuthSession()
        setAuthState({
          status: 'unauthenticated',
          session: null,
          user: null,
          capabilities: defaultAppCapabilities,
        })
      }
    }

    if (authState.status === 'checking') {
      restoreSession()
    }

    return () => {
      abortController.abort()
    }
  }, [authState.session, authState.status])

  const currentUserRole = authState.user ? normalizeUserRole(authState.user) : null
  const currentUserRoleLabel = currentUserRole
    ? formatUserRoleLabel(currentUserRole)
    : null
  const canUseLauncherActions = authState.user
    ? canUseLauncherActionsForUser(authState.user)
    : false
  const isAdmin = authState.user ? isAdminUser(authState.user) : false
  const isViewerOnly = authState.user ? isViewerOnlyRole(authState.user) : false

  const login = useCallback(async (credentials) => {
    const response = await loginAuth(credentials)
    const nextSession = normalizeStoredSession(response)

    persistAuthSession(nextSession)
    setAuthState({
      status: 'authenticated',
      session: nextSession,
      user: nextSession.user,
      capabilities: nextSession.capabilities,
    })

    return nextSession
  }, [])

  const logout = useCallback(async () => {
    try {
      if (authState.session?.token) {
        await logoutAuth()
      }
    } catch {
      // Logout should still clear the local session if the request fails.
    }

    clearStoredAuthSession()
    setAuthState({
      status: 'unauthenticated',
      session: null,
      user: null,
      capabilities: defaultAppCapabilities,
    })
  }, [authState.session])

  const value = useMemo(
    () => ({
      authStatus: authState.status,
      isAuthenticated: authState.status === 'authenticated',
      isCheckingAuth: authState.status === 'checking',
      session: authState.session,
      currentUser: authState.user,
      currentUserRole,
      currentUserRoleLabel,
      canUseLauncherActions,
      isAdmin,
      isViewerOnly,
      appCapabilities: authState.capabilities ?? defaultAppCapabilities,
      login,
      logout,
    }),
    [
      authState,
      canUseLauncherActions,
      currentUserRole,
      currentUserRoleLabel,
      isAdmin,
      isViewerOnly,
      login,
      logout,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }

  return context
}
