/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useBrandContext } from './brand-context.jsx'
import { useCampaignContext } from './campaign-context.jsx'
import { fetchAdSets } from '../services/mock-contract-api.js'

const AdSetContext = createContext(null)
const STORAGE_KEY = 'dfy-meta-ads-launcher:selected-adsets-by-brand-campaign'

function getSelectionKey(brandId, campaignId) {
  return `${brandId}::${campaignId}`
}

function isAdSetSelectable(adSet) {
  return adSet?.status === 'active'
}

function readStoredAdSetSelections() {
  if (typeof window === 'undefined') {
    return {}
  }

  try {
    const storedSelections = window.localStorage.getItem(STORAGE_KEY)

    if (!storedSelections) {
      return {}
    }

    const parsedSelections = JSON.parse(storedSelections)

    return parsedSelections &&
      typeof parsedSelections === 'object' &&
      !Array.isArray(parsedSelections)
      ? parsedSelections
      : {}
  } catch {
    return {}
  }
}

function sanitizeSelectionForKey(selectionMap, selectionKey, adSets) {
  if (!selectionKey) {
    return selectionMap
  }

  const currentIds = Array.isArray(selectionMap[selectionKey])
    ? selectionMap[selectionKey]
    : []
  const validIds = Array.from(new Set(currentIds)).filter((adSetId) => {
    const adSet = adSets.find((currentAdSet) => currentAdSet.id === adSetId)
    return Boolean(adSet && isAdSetSelectable(adSet))
  })

  if (
    validIds.length === currentIds.length &&
    validIds.every((value, index) => value === currentIds[index])
  ) {
    return selectionMap
  }

  const nextSelections = { ...selectionMap }

  if (validIds.length > 0) {
    nextSelections[selectionKey] = validIds
  } else {
    delete nextSelections[selectionKey]
  }

  return nextSelections
}

export function AdSetProvider({ children }) {
  const { selectedBrandId } = useBrandContext()
  const { selectedCampaignId } = useCampaignContext()
  const [reloadToken, setReloadToken] = useState(0)
  const [selectedAdSetsByContext, setSelectedAdSetsByContext] = useState(
    readStoredAdSetSelections,
  )
  const [adSetsState, setAdSetsState] = useState({
    brandId: null,
    campaignId: null,
    items: [],
    status: 'idle',
    error: null,
  })

  const selectionKey =
    selectedBrandId && selectedCampaignId
      ? getSelectionKey(selectedBrandId, selectedCampaignId)
      : null

  useEffect(() => {
    if (!selectedBrandId || !selectedCampaignId) {
      return
    }

    const abortController = new AbortController()

    async function loadAdSets() {
      setAdSetsState({
        brandId: selectedBrandId,
        campaignId: selectedCampaignId,
        items: [],
        status: 'loading',
        error: null,
      })

      try {
        const response = await fetchAdSets(selectedBrandId, selectedCampaignId, {
          signal: abortController.signal,
        })

        setAdSetsState({
          brandId: selectedBrandId,
          campaignId: selectedCampaignId,
          items: response.items,
          status: 'ready',
          error: null,
        })

        setSelectedAdSetsByContext((currentSelections) =>
          sanitizeSelectionForKey(
            currentSelections,
            selectionKey,
            response.items,
          ),
        )
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        setAdSetsState({
          brandId: selectedBrandId,
          campaignId: selectedCampaignId,
          items: [],
          status: 'error',
          error,
        })
      }
    }

    loadAdSets()

    return () => {
      abortController.abort()
    }
  }, [selectedBrandId, selectedCampaignId, selectionKey, reloadToken])

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(selectedAdSetsByContext),
        )
      }
    } catch {
      // Ignore storage write failures so the UI still works locally.
    }
  }, [selectedAdSetsByContext])

  const campaignAdSets = useMemo(
    () =>
      adSetsState.brandId === selectedBrandId &&
      adSetsState.campaignId === selectedCampaignId
        ? adSetsState.items
        : [],
    [
      adSetsState.brandId,
      adSetsState.campaignId,
      adSetsState.items,
      selectedBrandId,
      selectedCampaignId,
    ],
  )
  const adSetsStatus =
    !selectedBrandId ||
    !selectedCampaignId ||
    (adSetsState.brandId === selectedBrandId &&
      adSetsState.campaignId === selectedCampaignId)
      ? adSetsState.status
      : 'loading'
  const adSetsError =
    adSetsState.brandId === selectedBrandId &&
    adSetsState.campaignId === selectedCampaignId
      ? adSetsState.error
      : null
  const storedSelectedAdSetIds = selectionKey
    ? selectedAdSetsByContext[selectionKey] ?? []
    : []
  const selectedAdSets = campaignAdSets.filter((adSet) =>
    storedSelectedAdSetIds.includes(adSet.id),
  )

  const value = useMemo(
    () => ({
      adSets: campaignAdSets,
      adSetsError,
      adSetsStatus,
      campaignAdSets,
      clearSelectedAdSets: () => {
        if (!selectionKey) {
          return
        }

        setSelectedAdSetsByContext((currentSelections) => {
          const nextSelections = { ...currentSelections }
          delete nextSelections[selectionKey]
          return nextSelections
        })
      },
      isLoadingAdSets: adSetsStatus === 'loading',
      refreshAdSets: () => {
        setReloadToken((currentValue) => currentValue + 1)
      },
      selectedAdSetCount: selectedAdSets.length,
      selectedAdSetIds: selectedAdSets.map((adSet) => adSet.id),
      selectedAdSets,
      toggleAdSetSelection: (adSetId) => {
        if (!selectionKey) {
          return
        }

        const adSet = campaignAdSets.find(
          (currentAdSet) => currentAdSet.id === adSetId,
        )

        if (!adSet || !isAdSetSelectable(adSet)) {
          return
        }

        setSelectedAdSetsByContext((currentSelections) => {
          const nextSelections = { ...currentSelections }
          const currentIds = nextSelections[selectionKey] ?? []
          const hasAdSet = currentIds.includes(adSetId)
          const nextIds = hasAdSet
            ? currentIds.filter((currentId) => currentId !== adSetId)
            : [...currentIds, adSetId]

          if (nextIds.length > 0) {
            nextSelections[selectionKey] = nextIds
          } else {
            delete nextSelections[selectionKey]
          }

          return nextSelections
        })
      },
    }),
    [
      adSetsError,
      adSetsStatus,
      campaignAdSets,
      selectedAdSets,
      selectionKey,
    ],
  )

  return (
    <AdSetContext.Provider value={value}>{children}</AdSetContext.Provider>
  )
}

export function useAdSetContext() {
  const context = useContext(AdSetContext)

  if (!context) {
    throw new Error('useAdSetContext must be used within an AdSetProvider')
  }

  return context
}
