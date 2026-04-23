/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { fetchBrands } from '../services/mock-contract-api.js'

const BrandContext = createContext(null)
const STORAGE_KEY = 'dfy-meta-ads-launcher:selected-brand-id'

function getStoredBrandId() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function BrandProvider({ children }) {
  const [storedSelectedBrandId, setStoredSelectedBrandId] =
    useState(getStoredBrandId)
  const [brandAccessNotice, setBrandAccessNotice] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [brandsState, setBrandsState] = useState({
    items: [],
    status: 'loading',
    error: null,
  })

  const brands = brandsState.items
  const selectedBrand =
    brands.find((brand) => brand.id === storedSelectedBrandId) ?? null
  const selectedBrandId = selectedBrand?.id ?? null
  const hasAccessibleBrands = brands.length > 0
  const storedSelectedBrandIdRef = useRef(storedSelectedBrandId)

  useEffect(() => {
    storedSelectedBrandIdRef.current = storedSelectedBrandId
  }, [storedSelectedBrandId])

  useEffect(() => {
    const abortController = new AbortController()

    async function loadBrands() {
      setBrandsState({
        items: [],
        status: 'loading',
        error: null,
      })

      try {
        const response = await fetchBrands({ signal: abortController.signal })
        const nextStoredSelectedBrandId = storedSelectedBrandIdRef.current
        const hasSelectedBrandAccess =
          nextStoredSelectedBrandId &&
          response.items.some((brand) => brand.id === nextStoredSelectedBrandId)

        if (nextStoredSelectedBrandId && !hasSelectedBrandAccess) {
          setStoredSelectedBrandId(null)
          setBrandAccessNotice({
            type: 'selection-cleared',
            brandId: nextStoredSelectedBrandId,
            message:
              'Your saved brand selection is no longer available to this account, so the app cleared it before continuing.',
          })
        }

        setBrandsState({
          items: response.items,
          status: 'ready',
          error: null,
        })
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        setBrandsState({
          items: [],
          status: 'error',
          error,
        })
      }
    }

    loadBrands()

    return () => {
      abortController.abort()
    }
  }, [reloadToken])

  useEffect(() => {
    if (typeof window === 'undefined' || brandsState.status !== 'ready') {
      return
    }

    try {
      if (selectedBrand?.id) {
        window.localStorage.setItem(STORAGE_KEY, selectedBrand.id)
      } else {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // Ignore storage write failures so the UI still works locally.
    }
  }, [brandsState.status, selectedBrand])

  function selectBrand(brandId) {
    setBrandAccessNotice(null)
    setStoredSelectedBrandId(
      brands.some((brand) => brand.id === brandId) ? brandId : null,
    )
  }

  function clearSelectedBrand() {
    setBrandAccessNotice(null)
    setStoredSelectedBrandId(null)
  }

  function dismissBrandAccessNotice() {
    setBrandAccessNotice(null)
  }

  function refreshBrands() {
    setReloadToken((currentValue) => currentValue + 1)
  }

  return (
    <BrandContext.Provider
      value={{
        brands,
        brandsError: brandsState.error,
        brandsStatus: brandsState.status,
        isLoadingBrands: brandsState.status === 'loading',
        hasAccessibleBrands,
        brandAccessNotice,
        dismissBrandAccessNotice,
        refreshBrands,
        selectedBrand,
        selectedBrandId,
        selectBrand,
        clearSelectedBrand,
      }}
    >
      {children}
    </BrandContext.Provider>
  )
}

export function useBrandContext() {
  const context = useContext(BrandContext)

  if (!context) {
    throw new Error('useBrandContext must be used within a BrandProvider')
  }

  return context
}
