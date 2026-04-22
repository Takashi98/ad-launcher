/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import { useBrandContext } from './brand-context.jsx'
import { useCampaignContext } from './campaign-context.jsx'
import { getCampaignById, isCampaignSelectable } from '../data/mock-campaigns.js'
import {
  getAdSetById,
  getAdSetsForCampaign,
  isAdSetSelectable,
  mockAdSets,
} from '../data/mock-adsets.js'

const AdSetContext = createContext(null)
const STORAGE_KEY = 'dfy-meta-ads-launcher:selected-adsets-by-brand-campaign'

function getSelectionKey(brandId, campaignId) {
  return `${brandId}::${campaignId}`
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

function sanitizeAdSetSelections(selectionMap) {
  return Object.fromEntries(
    Object.entries(selectionMap)
      .map(([selectionKey, adSetIds]) => {
        const [brandId, campaignId] = selectionKey.split('::')
        const campaign = getCampaignById(campaignId)

        if (
          !brandId ||
          !campaignId ||
          !campaign ||
          campaign.brandId !== brandId ||
          !isCampaignSelectable(campaign) ||
          !Array.isArray(adSetIds)
        ) {
          return null
        }

        const validAdSetIds = Array.from(new Set(adSetIds)).filter((adSetId) => {
          const adSet = getAdSetById(adSetId)

          return (
            adSet?.brandId === brandId &&
            adSet.campaignId === campaignId &&
            isAdSetSelectable(adSet)
          )
        })

        return validAdSetIds.length > 0 ? [selectionKey, validAdSetIds] : null
      })
      .filter(Boolean),
  )
}

export function AdSetProvider({ children }) {
  const { selectedBrandId } = useBrandContext()
  const { selectedCampaignId } = useCampaignContext()
  const [selectedAdSetsByContext, setSelectedAdSetsByContext] = useState(() =>
    sanitizeAdSetSelections(readStoredAdSetSelections()),
  )
  const sanitizedSelectedAdSetsByContext = sanitizeAdSetSelections(
    selectedAdSetsByContext,
  )

  const selectionKey =
    selectedBrandId && selectedCampaignId
      ? getSelectionKey(selectedBrandId, selectedCampaignId)
      : null
  const campaignAdSets =
    selectedBrandId && selectedCampaignId
      ? getAdSetsForCampaign(selectedBrandId, selectedCampaignId)
      : []
  const storedSelectedAdSetIds = selectionKey
    ? sanitizedSelectedAdSetsByContext[selectionKey] ?? []
    : []
  const selectedAdSets = campaignAdSets.filter((adSet) =>
    storedSelectedAdSetIds.includes(adSet.id),
  )

  useEffect(() => {
    const sanitizedSelections = sanitizeAdSetSelections(selectedAdSetsByContext)

    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(sanitizedSelections),
        )
      }
    } catch {
      // Ignore storage write failures so the UI still works locally.
    }
  }, [selectedAdSetsByContext, selectedBrandId, selectedCampaignId])

  function toggleAdSetSelection(adSetId) {
    if (!selectionKey) {
      return
    }

    const adSet = getAdSetById(adSetId)

    if (
      !adSet ||
      adSet.brandId !== selectedBrandId ||
      adSet.campaignId !== selectedCampaignId ||
      !isAdSetSelectable(adSet)
    ) {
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
  }

  function clearSelectedAdSets() {
    if (!selectionKey) {
      return
    }

    setSelectedAdSetsByContext((currentSelections) => {
      const nextSelections = { ...currentSelections }
      delete nextSelections[selectionKey]
      return nextSelections
    })
  }

  return (
    <AdSetContext.Provider
      value={{
        adSets: mockAdSets,
        campaignAdSets,
        selectedAdSetIds: selectedAdSets.map((adSet) => adSet.id),
        selectedAdSets,
        selectedAdSetCount: selectedAdSets.length,
        toggleAdSetSelection,
        clearSelectedAdSets,
      }}
    >
      {children}
    </AdSetContext.Provider>
  )
}

export function useAdSetContext() {
  const context = useContext(AdSetContext)

  if (!context) {
    throw new Error('useAdSetContext must be used within an AdSetProvider')
  }

  return context
}
