/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import { useBrandContext } from './brand-context.jsx'
import {
  getBrandPerformanceSummary,
  getCampaignById,
  getCampaignsForBrand,
  isCampaignSelectable,
  mockCampaigns,
} from '../data/mock-campaigns.js'

const CampaignContext = createContext(null)
const STORAGE_KEY = 'dfy-meta-ads-launcher:selected-campaign-by-brand'

function readStoredCampaignSelections() {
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

function sanitizeCampaignSelections(selectionMap) {
  return Object.fromEntries(
    Object.entries(selectionMap).filter(([brandId, campaignId]) => {
      const campaign = getCampaignById(campaignId)

      return (
        campaign?.brandId === brandId &&
        isCampaignSelectable(campaign)
      )
    }),
  )
}

export function CampaignProvider({ children }) {
  const { selectedBrandId } = useBrandContext()
  const [selectedCampaignByBrand, setSelectedCampaignByBrand] = useState(() =>
    sanitizeCampaignSelections(readStoredCampaignSelections()),
  )
  const sanitizedSelectedCampaignByBrand = sanitizeCampaignSelections(
    selectedCampaignByBrand,
  )

  const brandCampaigns = selectedBrandId ? getCampaignsForBrand(selectedBrandId) : []
  const storedSelectedCampaignId = selectedBrandId
    ? sanitizedSelectedCampaignByBrand[selectedBrandId] ?? null
    : null
  const selectedCampaign = brandCampaigns.find(
    (campaign) => campaign.id === storedSelectedCampaignId,
  ) ?? null

  const brandPerformanceSummary = selectedBrandId
    ? getBrandPerformanceSummary(selectedBrandId)
    : {
        campaignCount: 0,
        activeCampaignCount: 0,
        inactiveCampaignCount: 0,
        last3Days: {
          spend: 0,
          leads: 0,
          cpl: 0,
        },
      }

  useEffect(() => {
    const sanitizedSelections = sanitizeCampaignSelections(selectedCampaignByBrand)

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
  }, [selectedBrandId, selectedCampaignByBrand])

  function selectCampaign(campaignId) {
    if (!selectedBrandId) {
      return
    }

    const campaign = getCampaignById(campaignId)

    setSelectedCampaignByBrand((currentSelections) => {
      const nextSelections = { ...currentSelections }

      if (
        campaign &&
        campaign.brandId === selectedBrandId &&
        isCampaignSelectable(campaign)
      ) {
        nextSelections[selectedBrandId] = campaign.id
      } else {
        delete nextSelections[selectedBrandId]
      }

      return nextSelections
    })
  }

  function clearSelectedCampaign() {
    if (!selectedBrandId) {
      return
    }

    setSelectedCampaignByBrand((currentSelections) => {
      const nextSelections = { ...currentSelections }
      delete nextSelections[selectedBrandId]
      return nextSelections
    })
  }

  return (
    <CampaignContext.Provider
      value={{
        campaigns: mockCampaigns,
        brandCampaigns,
        brandPerformanceSummary,
        selectedCampaign,
        selectedCampaignId: selectedCampaign?.id ?? null,
        selectCampaign,
        clearSelectedCampaign,
      }}
    >
      {children}
    </CampaignContext.Provider>
  )
}

export function useCampaignContext() {
  const context = useContext(CampaignContext)

  if (!context) {
    throw new Error('useCampaignContext must be used within a CampaignProvider')
  }

  return context
}
