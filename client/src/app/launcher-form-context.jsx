/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useBrandContext } from './brand-context.jsx'
import { useCampaignContext } from './campaign-context.jsx'
import { useAdSetContext } from './adset-context.jsx'
import {
  getFacebookPagesForBrand,
  getInstagramAccountsForBrand,
  getLeadFormsForBrand,
} from '../data/mock-brand-assets.js'

const LauncherFormContext = createContext(null)

export const ctaOptions = [
  { value: 'LEARN_MORE', label: 'Learn more' },
  { value: 'SIGN_UP', label: 'Sign up' },
  { value: 'BOOK_NOW', label: 'Book now' },
  { value: 'GET_QUOTE', label: 'Get quote' },
  { value: 'APPLY_NOW', label: 'Apply now' },
]

function createSelectionKey(brandId, campaignId, adSetIds) {
  if (!brandId || !campaignId || adSetIds.length === 0) {
    return null
  }

  return `${brandId}::${campaignId}::${[...adSetIds].sort().join(',')}`
}

function getDefaultAssetId(items) {
  return items.find((item) => item.status === 'active')?.id ?? items[0]?.id ?? ''
}

function buildDefaultForm({
  facebookPages,
  instagramAccounts,
  leadForms,
  selectedCampaign,
}) {
  return {
    facebookPageId: getDefaultAssetId(facebookPages),
    instagramAccountId: getDefaultAssetId(instagramAccounts),
    leadFormId: getDefaultAssetId(leadForms),
    adName: selectedCampaign ? `${selectedCampaign.name} / New ad` : '',
    primaryText: '',
    headline: '',
    description: '',
    cta: 'LEARN_MORE',
    destinationUrl: '',
    utmSource: 'facebook',
    utmMedium: 'paid-social',
    utmCampaign: selectedCampaign?.id ?? '',
    utmContent: '',
    creatives: [],
  }
}

function revokeCreativeUrls(creatives) {
  if (typeof window === 'undefined') {
    return
  }

  creatives.forEach((creative) => {
    window.URL.revokeObjectURL(creative.previewUrl)
  })
}

function formatFileSize(sizeInBytes) {
  if (sizeInBytes >= 1024 * 1024) {
    return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return `${Math.max(1, Math.round(sizeInBytes / 1024))} KB`
}

function getFormatLabel(width, height) {
  if (!width || !height) {
    return 'Local image'
  }

  const ratio = width / height

  if (Math.abs(ratio - 1) <= 0.08) {
    return 'Square (1:1)'
  }

  if (Math.abs(ratio - 0.8) <= 0.08) {
    return 'Portrait (4:5)'
  }

  if (ratio > 1.05) {
    return 'Landscape'
  }

  return 'Portrait'
}

function readImageDimensions(previewUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => {
      resolve({
        width: image.naturalWidth,
        height: image.naturalHeight,
      })
    }

    image.onerror = reject
    image.src = previewUrl
  })
}

async function buildCreativePreview(file) {
  const previewUrl = window.URL.createObjectURL(file)

  try {
    const { width, height } = await readImageDimensions(previewUrl)

    return {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${file.name}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      file,
      name: file.name,
      mimeType: file.type || 'image',
      fileSizeLabel: formatFileSize(file.size),
      width,
      height,
      formatLabel: getFormatLabel(width, height),
      previewUrl,
    }
  } catch {
    return {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${file.name}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      file,
      name: file.name,
      mimeType: file.type || 'image',
      fileSizeLabel: formatFileSize(file.size),
      width: null,
      height: null,
      formatLabel: 'Local image',
      previewUrl,
    }
  }
}

export function LauncherFormProvider({ children }) {
  const { selectedBrandId } = useBrandContext()
  const { selectedCampaign } = useCampaignContext()
  const { selectedAdSetIds } = useAdSetContext()

  const facebookPages = useMemo(
    () => (selectedBrandId ? getFacebookPagesForBrand(selectedBrandId) : []),
    [selectedBrandId],
  )
  const instagramAccounts = useMemo(
    () =>
      selectedBrandId ? getInstagramAccountsForBrand(selectedBrandId) : [],
    [selectedBrandId],
  )
  const leadForms = useMemo(
    () => (selectedBrandId ? getLeadFormsForBrand(selectedBrandId) : []),
    [selectedBrandId],
  )
  const currentSelectionKey = createSelectionKey(
    selectedBrandId,
    selectedCampaign?.id ?? null,
    selectedAdSetIds,
  )
  const latestCreativesRef = useRef([])
  const [launcherFormState, setLauncherFormState] = useState(() => ({
    selectionKey: null,
    values: buildDefaultForm({
      facebookPages: [],
      instagramAccounts: [],
      leadForms: [],
      selectedCampaign: null,
    }),
  }))

  useEffect(() => {
    setLauncherFormState((currentState) => {
      if (currentState.selectionKey === currentSelectionKey) {
        return currentState
      }

      revokeCreativeUrls(currentState.values.creatives)
      latestCreativesRef.current = []

      return {
        selectionKey: currentSelectionKey,
        values: currentSelectionKey
          ? buildDefaultForm({
              facebookPages,
              instagramAccounts,
              leadForms,
              selectedCampaign,
            })
          : buildDefaultForm({
              facebookPages: [],
              instagramAccounts: [],
              leadForms: [],
              selectedCampaign: null,
            }),
      }
    })
  }, [
    currentSelectionKey,
    facebookPages,
    instagramAccounts,
    leadForms,
    selectedCampaign,
  ])

  useEffect(() => {
    latestCreativesRef.current = launcherFormState.values.creatives
  }, [launcherFormState.values.creatives])

  useEffect(
    () => () => {
      revokeCreativeUrls(latestCreativesRef.current)
    },
    [],
  )

  function updateField(fieldName, value) {
    setLauncherFormState((currentState) => {
      if (currentState.selectionKey !== currentSelectionKey) {
        return currentState
      }

      return {
        ...currentState,
        values: {
          ...currentState.values,
          [fieldName]: value,
        },
      }
    })
  }

  async function addCreatives(fileList) {
    if (!currentSelectionKey) {
      return { addedCount: 0, skippedCount: 0 }
    }

    const imageFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith('image/'),
    )
    const skippedCount = fileList.length - imageFiles.length

    if (imageFiles.length === 0) {
      return { addedCount: 0, skippedCount }
    }

    const activeSelectionKey = currentSelectionKey
    const nextCreatives = await Promise.all(
      imageFiles.map((file) => buildCreativePreview(file)),
    )

    setLauncherFormState((currentState) => {
      if (currentState.selectionKey !== activeSelectionKey) {
        revokeCreativeUrls(nextCreatives)
        return currentState
      }

      return {
        ...currentState,
        values: {
          ...currentState.values,
          creatives: [...currentState.values.creatives, ...nextCreatives],
        },
      }
    })

    return { addedCount: nextCreatives.length, skippedCount }
  }

  function removeCreative(creativeId) {
    setLauncherFormState((currentState) => {
      const creativeToRemove = currentState.values.creatives.find(
        (creative) => creative.id === creativeId,
      )

      if (!creativeToRemove) {
        return currentState
      }

      revokeCreativeUrls([creativeToRemove])

      return {
        ...currentState,
        values: {
          ...currentState.values,
          creatives: currentState.values.creatives.filter(
            (creative) => creative.id !== creativeId,
          ),
        },
      }
    })
  }

  function resetForm() {
    setLauncherFormState((currentState) => {
      revokeCreativeUrls(currentState.values.creatives)
      latestCreativesRef.current = []

      return {
        selectionKey: currentSelectionKey,
        values: currentSelectionKey
          ? buildDefaultForm({
              facebookPages,
              instagramAccounts,
              leadForms,
              selectedCampaign,
            })
          : buildDefaultForm({
              facebookPages: [],
              instagramAccounts: [],
              leadForms: [],
              selectedCampaign: null,
            }),
      }
    })
  }

  return (
    <LauncherFormContext.Provider
      value={{
        facebookPages,
        instagramAccounts,
        leadForms,
        ctaOptions,
        formState: launcherFormState.values,
        updateField,
        addCreatives,
        removeCreative,
        resetForm,
      }}
    >
      {children}
    </LauncherFormContext.Provider>
  )
}

export function useLauncherFormContext() {
  const context = useContext(LauncherFormContext)

  if (!context) {
    throw new Error(
      'useLauncherFormContext must be used within a LauncherFormProvider',
    )
  }

  return context
}
