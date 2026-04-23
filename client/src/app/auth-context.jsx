/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useCallback } from 'react'
import {
  clearStoredAuthSession,
  getStoredAuthSession,
  persistAuthSession,
} from './auth-storage.js'
import {
  fetchCurrentSession,
  loginAuth,
  logoutAuth,
} from '../services/mock-contract-api.js'

const AuthContext = createContext(null)

function normalizeStoredSession(apiSession) {
  return {
    token: apiSession?.session?.token ?? apiSession?.token ?? '',
    expiresAt: apiSession?.session?.expiresAt ?? apiSession?.expiresAt ?? null,
    user: apiSession?.user ?? null,
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => {
    const storedSession = getStoredAuthSession()

    if (!storedSession?.token) {
      return {
        status: 'unauthenticated',
        session: null,
        user: null,
      }
    }

    return {
      status: 'checking',
      session: storedSession,
      user: storedSession.user ?? null,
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

  const login = useCallback(async (credentials) => {
    const response = await loginAuth(credentials)
    const nextSession = normalizeStoredSession(response)

    persistAuthSession(nextSession)
    setAuthState({
      status: 'authenticated',
      session: nextSession,
      user: nextSession.user,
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
    })
  }, [authState.session])

  const value = useMemo(
    () => ({
      authStatus: authState.status,
      isAuthenticated: authState.status === 'authenticated',
      isCheckingAuth: authState.status === 'checking',
      session: authState.session,
      currentUser: authState.user,
      login,
      logout,
    }),
    [authState, login, logout],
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
