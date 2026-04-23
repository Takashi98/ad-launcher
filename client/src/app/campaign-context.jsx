/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useBrandContext } from './brand-context.jsx'
import {
  fetchCampaigns,
  getDefaultPerformanceSummary,
} from '../services/mock-contract-api.js'

const CampaignContext = createContext(null)
const STORAGE_KEY = 'dfy-meta-ads-launcher:selected-campaign-by-brand'

function isCampaignSelectable(campaign) {
  return campaign?.status === 'active'
}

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

function sanitizeSelectionForBrand(selectionMap, brandId, campaigns) {
  if (!brandId) {
    return selectionMap
  }

  const selectedCampaignId = selectionMap[brandId]
  const selectedCampaign = campaigns.find(
    (campaign) => campaign.id === selectedCampaignId,
  )

  if (!selectedCampaignId || (selectedCampaign && isCampaignSelectable(selectedCampaign))) {
    return selectionMap
  }

  const nextSelections = { ...selectionMap }
  delete nextSelections[brandId]
  return nextSelections
}

export function CampaignProvider({ children }) {
  const { selectedBrandId } = useBrandContext()
  const [reloadToken, setReloadToken] = useState(0)
  const [selectedCampaignByBrand, setSelectedCampaignByBrand] = useState(
    readStoredCampaignSelections,
  )
  const [campaignsState, setCampaignsState] = useState({
    brandId: null,
    items: [],
    summary: getDefaultPerformanceSummary(),
    status: 'idle',
    error: null,
  })

  useEffect(() => {
    if (!selectedBrandId) {
      return
    }

    const abortController = new AbortController()

    async function loadCampaigns() {
      setCampaignsState({
        brandId: selectedBrandId,
        items: [],
        summary: getDefaultPerformanceSummary(),
        status: 'loading',
        error: null,
      })

      try {
        const response = await fetchCampaigns(selectedBrandId, {
          signal: abortController.signal,
        })

        setCampaignsState({
          brandId: selectedBrandId,
          items: response.items,
          summary: response.meta.summary,
          status: 'ready',
          error: null,
        })

        setSelectedCampaignByBrand((currentSelections) =>
          sanitizeSelectionForBrand(
            currentSelections,
            selectedBrandId,
            response.items,
          ),
        )
      } catch (error) {
        if (abortController.signal.aborted) {
          return
        }

        setCampaignsState({
          brandId: selectedBrandId,
          items: [],
          summary: getDefaultPerformanceSummary(),
          status: 'error',
          error,
        })
      }
    }

    loadCampaigns()

    return () => {
      abortController.abort()
    }
  }, [selectedBrandId, reloadToken])

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(selectedCampaignByBrand),
        )
      }
    } catch {
      // Ignore storage write failures so the UI still works locally.
    }
  }, [selectedCampaignByBrand])

  const brandCampaigns = useMemo(
    () =>
      campaignsState.brandId === selectedBrandId ? campaignsState.items : [],
    [campaignsState.brandId, campaignsState.items, selectedBrandId],
  )
  const brandPerformanceSummary = useMemo(
    () =>
      campaignsState.brandId === selectedBrandId
        ? campaignsState.summary
        : getDefaultPerformanceSummary(),
    [campaignsState.brandId, campaignsState.summary, selectedBrandId],
  )
  const campaignsStatus =
    !selectedBrandId || campaignsState.brandId === selectedBrandId
      ? campaignsState.status
      : 'loading'
  const campaignsError =
    campaignsState.brandId === selectedBrandId ? campaignsState.error : null
  const storedSelectedCampaignId = selectedBrandId
    ? selectedCampaignByBrand[selectedBrandId] ?? null
    : null
  const selectedCampaign =
    brandCampaigns.find((campaign) => campaign.id === storedSelectedCampaignId) ??
    null

  const value = useMemo(
    () => ({
      brandCampaigns,
      brandPerformanceSummary,
      campaigns: brandCampaigns,
      campaignsError,
      campaignsStatus,
      isLoadingCampaigns: campaignsStatus === 'loading',
      refreshCampaigns: () => {
        setReloadToken((currentValue) => currentValue + 1)
      },
      selectedCampaign,
      selectedCampaignId: selectedCampaign?.id ?? null,
      selectCampaign: (campaignId) => {
        if (!selectedBrandId) {
          return
        }

        const campaign = brandCampaigns.find(
          (currentCampaign) => currentCampaign.id === campaignId,
        )

        setSelectedCampaignByBrand((currentSelections) => {
          const nextSelections = { ...currentSelections }

          if (campaign && isCampaignSelectable(campaign)) {
            nextSelections[selectedBrandId] = campaign.id
          } else {
            delete nextSelections[selectedBrandId]
          }

          return nextSelections
        })
      },
      clearSelectedCampaign: () => {
        if (!selectedBrandId) {
          return
        }

        setSelectedCampaignByBrand((currentSelections) => {
          const nextSelections = { ...currentSelections }
          delete nextSelections[selectedBrandId]
          return nextSelections
        })
      },
    }),
    [
      brandCampaigns,
      brandPerformanceSummary,
      campaignsError,
      campaignsStatus,
      selectedBrandId,
      selectedCampaign,
    ],
  )

  return (
    <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>
  )
}

export function useCampaignContext() {
  const context = useContext(CampaignContext)

  if (!context) {
    throw new Error('useCampaignContext must be used within a CampaignProvider')
  }

  return context
}
