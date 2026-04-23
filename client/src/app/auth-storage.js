const STORAGE_KEY = 'dfy-meta-ads-launcher:auth-session'

export function getStoredAuthSession() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY)

    if (!storedValue) {
      return null
    }

    const parsedValue = JSON.parse(storedValue)

    if (!parsedValue || typeof parsedValue !== 'object' || Array.isArray(parsedValue)) {
      return null
    }

    return typeof parsedValue.token === 'string' && parsedValue.token
      ? parsedValue
      : null
  } catch {
    return null
  }
}

export function getStoredAuthToken() {
  return getStoredAuthSession()?.token ?? ''
}

export function persistAuthSession(session) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage write failures so login can still work in-memory.
  }
}

export function clearStoredAuthSession() {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage remove failures.
  }
}
