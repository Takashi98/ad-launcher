/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import { mockBrands } from './mock-brands.js'

const BrandContext = createContext(null)
const STORAGE_KEY = 'dfy-meta-ads-launcher:selected-brand-id'

function getStoredBrandId() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const storedBrandId = window.localStorage.getItem(STORAGE_KEY)

    return mockBrands.some((brand) => brand.id === storedBrandId)
      ? storedBrandId
      : null
  } catch {
    return null
  }
}

export function BrandProvider({ children }) {
  const [selectedBrandId, setSelectedBrandId] = useState(getStoredBrandId)
  const selectedBrand =
    mockBrands.find((brand) => brand.id === selectedBrandId) ?? null

  useEffect(() => {
    if (typeof window === 'undefined') {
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
  }, [selectedBrand])

  function selectBrand(brandId) {
    setSelectedBrandId(
      mockBrands.some((brand) => brand.id === brandId) ? brandId : null,
    )
  }

  function clearSelectedBrand() {
    setSelectedBrandId(null)
  }

  return (
    <BrandContext.Provider
      value={{
        brands: mockBrands,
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
