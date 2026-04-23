/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useBrandContext } from './brand-context.jsx'
import { useCampaignContext } from './campaign-context.jsx'
import { useAdSetContext } from './adset-context.jsx'
import {
  fetchBrandInstagramAccounts,
  fetchBrandLeadForms,
  fetchBrandPages,
  deleteCreativeAsset,
  uploadCreativeAssets,
} from '../services/mock-contract-api.js'

const LauncherFormContext = createContext(null)

export const ctaOptions = [
  { value: 'LEARN_MORE', label: 'Learn more' },
  { value: 'SIGN_UP', label: 'Sign up' },
  { value: 'BOOK_NOW', label: 'Book now' },
  { value: 'GET_QUOTE', label: 'Get quote' },
  { value: 'APPLY_NOW', label: 'Apply now' },
]

function getSelectedAsset(items, itemId) {
  return items.find((item) => item.id === itemId) ?? null
}

function getLaunchMode(selectedAdSetCount) {
  return selectedAdSetCount === 1 ? 'single' : 'bulk'
}

function getLaunchModeLabel(launchMode) {
  return launchMode === 'single' ? 'Single launch mode' : 'Bulk launch mode'
}

function createSelectionKey(brandId, campaignId, adSetIds) {
  if (!brandId || !campaignId || adSetIds.length === 0) {
    return null
  }

  return `${brandId}::${campaignId}::${[...adSetIds].sort().join(',')}`
}

function getDefaultAssetId(items) {
  return items.find((item) => item.status === 'active')?.id ?? items[0]?.id ?? ''
}

function getEmptyAssetState(status = 'idle') {
  return {
    items: [],
    status,
    error: null,
  }
}

function createIdentityAssetsState(status = 'idle') {
  return {
    pages: getEmptyAssetState(status),
    instagramAccounts: getEmptyAssetState(status),
    leadForms: getEmptyAssetState(status),
  }
}

function syncSelectedAssetId(currentValue, items, status) {
  if (status !== 'ready') {
    return currentValue
  }

  if (items.length === 0) {
    return ''
  }

  return items.some((item) => item.id === currentValue)
    ? currentValue
    : getDefaultAssetId(items)
}

function getDestinationUrlState(destinationUrl) {
  const trimmedValue = destinationUrl.trim()

  if (!trimmedValue) {
    return {
      isValid: false,
      guidance: 'Add the destination URL before running a dry launch.',
    }
  }

  try {
    const parsedUrl = new URL(trimmedValue)

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return {
        isValid: false,
        guidance: 'Use a full http or https destination URL.',
      }
    }

    return {
      isValid: true,
      guidance: 'Destination URL is ready for the dry-run payload.',
    }
  } catch {
    return {
      isValid: false,
      guidance: 'Use a valid full destination URL, for example https://brand.com/page.',
    }
  }
}

function buildValidationItems({
  selectedBrand,
  selectedCampaign,
  selectedAdSetCount,
  selectedFacebookPage,
  selectedInstagramAccount,
  selectedLeadForm,
  formState,
}) {
  const destinationUrlState = getDestinationUrlState(formState.destinationUrl)

  return [
    {
      field: 'brandId',
      label: 'Selected brand',
      isValid: Boolean(selectedBrand),
      guidance: 'Choose a brand before entering the launch form.',
    },
    {
      field: 'campaignId',
      label: 'Selected campaign',
      isValid: Boolean(selectedCampaign),
      guidance: 'Choose the campaign that should receive the ad launch.',
    },
    {
      field: 'adSetIds',
      label: 'Selected ad sets',
      isValid: selectedAdSetCount > 0,
      guidance: 'Choose at least one ad set before launch review.',
    },
    {
      field: 'identity.facebookPageId',
      label: 'Facebook Page',
      isValid: Boolean(selectedFacebookPage),
      guidance: 'Select the Facebook Page that should own the ad identity.',
    },
    {
      field: 'identity.instagramAccountId',
      label: 'Instagram account',
      isValid: Boolean(selectedInstagramAccount),
      guidance: 'Select the Instagram account paired with this ad.',
    },
    {
      field: 'identity.leadFormId',
      label: 'Lead form',
      isValid: Boolean(selectedLeadForm),
      guidance: 'Select the lead form that matches the campaign intent.',
    },
    {
      field: 'copy.adName',
      label: 'Ad name',
      isValid: Boolean(formState.adName.trim()),
      guidance: 'Add an internal ad name before submission.',
    },
    {
      field: 'copy.primaryText',
      label: 'Primary text',
      isValid: Boolean(formState.primaryText.trim()),
      guidance: 'Add the primary body copy for the ad.',
    },
    {
      field: 'copy.headline',
      label: 'Headline',
      isValid: Boolean(formState.headline.trim()),
      guidance: 'Add the headline shown in the final review.',
    },
    {
      field: 'destination.cta',
      label: 'CTA',
      isValid: Boolean(formState.cta),
      guidance: 'Choose the CTA label for the launch payload.',
    },
    {
      field: 'destination.url',
      label: 'Destination URL',
      isValid: destinationUrlState.isValid,
      guidance: destinationUrlState.guidance,
    },
    {
      field: 'creatives',
      label: 'Uploaded creatives',
      isValid: formState.creatives.length > 0,
      guidance: 'Upload at least one image creative before submission.',
    },
  ]
}

function buildLaunchPayloadPreview({
  selectedBrand,
  selectedCampaign,
  selectedAdSets,
  selectedFacebookPage,
  selectedInstagramAccount,
  selectedLeadForm,
  formState,
}) {
  return {
    brandId: selectedBrand?.id ?? '',
    campaignId: selectedCampaign?.id ?? '',
    adSetIds: selectedAdSets.map((adSet) => adSet.id),
    identity: {
      facebookPageId: selectedFacebookPage?.id ?? '',
      instagramAccountId: selectedInstagramAccount?.id ?? '',
      leadFormId: selectedLeadForm?.id ?? '',
    },
    copy: {
      adName: formState.adName.trim(),
      primaryText: formState.primaryText.trim(),
      headline: formState.headline.trim(),
      description: formState.description.trim() || null,
    },
    destination: {
      cta: formState.cta,
      url: formState.destinationUrl.trim(),
    },
    tracking: {
      utmSource: formState.utmSource.trim(),
      utmMedium: formState.utmMedium.trim(),
      utmCampaign: formState.utmCampaign.trim(),
      utmContent: formState.utmContent.trim(),
    },
    creatives: formState.creatives.map((creative) => ({
      id: creative.id,
      name: creative.name,
      format: creative.formatLabel,
      fileSize: creative.fileSizeLabel,
      secureUrl: creative.secureUrl,
      provider: creative.provider,
      width: creative.width,
      height: creative.height,
      bytes: creative.bytes,
    })),
  }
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

export function LauncherFormProvider({ children }) {
  const { selectedBrand, selectedBrandId } = useBrandContext()
  const { selectedCampaign } = useCampaignContext()
  const { selectedAdSetIds, selectedAdSets, selectedAdSetCount } = useAdSetContext()
  const currentSelectionKey = createSelectionKey(
    selectedBrandId,
    selectedCampaign?.id ?? null,
    selectedAdSetIds,
  )
  const [identityReloadToken, setIdentityReloadToken] = useState(0)
  const [identityAssetsState, setIdentityAssetsState] = useState(() =>
    createIdentityAssetsState(),
  )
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
    if (!selectedBrandId) {
      return
    }

    const abortController = new AbortController()

    async function loadIdentityAssets() {
      setIdentityAssetsState(createIdentityAssetsState('loading'))

      const [pagesResult, instagramResult, leadFormsResult] =
        await Promise.allSettled([
          fetchBrandPages(selectedBrandId, {
            signal: abortController.signal,
          }),
          fetchBrandInstagramAccounts(selectedBrandId, {
            signal: abortController.signal,
          }),
          fetchBrandLeadForms(selectedBrandId, {
            signal: abortController.signal,
          }),
        ])

      if (abortController.signal.aborted) {
        return
      }

      setIdentityAssetsState({
        pages:
          pagesResult.status === 'fulfilled'
            ? {
                items: pagesResult.value.items,
                status: 'ready',
                error: null,
              }
            : {
                items: [],
                status: 'error',
                error: pagesResult.reason,
              },
        instagramAccounts:
          instagramResult.status === 'fulfilled'
            ? {
                items: instagramResult.value.items,
                status: 'ready',
                error: null,
              }
            : {
                items: [],
                status: 'error',
                error: instagramResult.reason,
              },
        leadForms:
          leadFormsResult.status === 'fulfilled'
            ? {
                items: leadFormsResult.value.items,
                status: 'ready',
                error: null,
              }
            : {
                items: [],
                status: 'error',
                error: leadFormsResult.reason,
              },
      })
    }

    loadIdentityAssets()

    return () => {
      abortController.abort()
    }
  }, [selectedBrandId, identityReloadToken])

  const facebookPages = identityAssetsState.pages.items
  const instagramAccounts = identityAssetsState.instagramAccounts.items
  const leadForms = identityAssetsState.leadForms.items
  const facebookPagesStatus = identityAssetsState.pages.status
  const instagramAccountsStatus = identityAssetsState.instagramAccounts.status
  const leadFormsStatus = identityAssetsState.leadForms.status
  const facebookPagesError = identityAssetsState.pages.error
  const instagramAccountsError = identityAssetsState.instagramAccounts.error
  const leadFormsError = identityAssetsState.leadForms.error

  useEffect(() => {
    let isCancelled = false

    Promise.resolve().then(() => {
      if (isCancelled) {
        return
      }

      setLauncherFormState((currentState) => {
        if (currentState.selectionKey === currentSelectionKey) {
          return currentState
        }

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
    })

    return () => {
      isCancelled = true
    }
  }, [
    currentSelectionKey,
    facebookPages,
    instagramAccounts,
    leadForms,
    selectedCampaign,
  ])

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
      return { addedCount: 0, skippedCount: 0, failedCount: 0, failedItems: [] }
    }

    const allFiles = Array.from(fileList)
    const imageFiles = allFiles.filter((file) =>
      file.type.startsWith('image/'),
    )
    const skippedCount = allFiles.length - imageFiles.length

    if (imageFiles.length === 0) {
      return { addedCount: 0, skippedCount, failedCount: 0, failedItems: [] }
    }

    const activeSelectionKey = currentSelectionKey
    let uploadResult

    try {
      uploadResult = await uploadCreativeAssets(imageFiles)
    } catch (error) {
      error.skippedCount = skippedCount
      throw error
    }

    setLauncherFormState((currentState) => {
      if (currentState.selectionKey !== activeSelectionKey) {
        return currentState
      }

      return {
        ...currentState,
        values: {
          ...currentState.values,
          creatives: [...currentState.values.creatives, ...uploadResult.items],
        },
      }
    })

    return {
      addedCount: uploadResult.items.length,
      skippedCount,
      failedCount: uploadResult.errors.length,
      failedItems: uploadResult.errors,
    }
  }

  async function removeCreative(creativeId) {
    let removedCreative = null

    setLauncherFormState((currentState) => {
      removedCreative = currentState.values.creatives.find(
        (creative) => creative.id === creativeId,
      )

      if (!removedCreative) {
        return currentState
      }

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

    if (!removedCreative || !removedCreative.id || removedCreative.provider !== 'cloudinary') {
      return {
        removed: Boolean(removedCreative),
        deleted: false,
        deleteStatus: 'skipped',
        error: null,
      }
    }

    try {
      const result = await deleteCreativeAsset(removedCreative.id)

      return {
        removed: true,
        deleted: result.deleted,
        deleteStatus: result.status,
        error: null,
      }
    } catch (error) {
      return {
        removed: true,
        deleted: false,
        deleteStatus: 'failed',
        error,
      }
    }
  }

  function resetForm() {
    setLauncherFormState(() => {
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

  function refreshIdentityAssets() {
    setIdentityReloadToken((currentValue) => currentValue + 1)
  }

  const resolvedFacebookPageId = useMemo(
    () =>
      syncSelectedAssetId(
        launcherFormState.values.facebookPageId,
        facebookPages,
        facebookPagesStatus,
      ),
    [facebookPages, facebookPagesStatus, launcherFormState.values.facebookPageId],
  )
  const resolvedInstagramAccountId = useMemo(
    () =>
      syncSelectedAssetId(
        launcherFormState.values.instagramAccountId,
        instagramAccounts,
        instagramAccountsStatus,
      ),
    [
      instagramAccounts,
      instagramAccountsStatus,
      launcherFormState.values.instagramAccountId,
    ],
  )
  const resolvedLeadFormId = useMemo(
    () =>
      syncSelectedAssetId(
        launcherFormState.values.leadFormId,
        leadForms,
        leadFormsStatus,
      ),
    [leadForms, leadFormsStatus, launcherFormState.values.leadFormId],
  )
  const selectedFacebookPage = useMemo(
    () => getSelectedAsset(facebookPages, resolvedFacebookPageId),
    [facebookPages, resolvedFacebookPageId],
  )
  const selectedInstagramAccount = useMemo(
    () =>
      getSelectedAsset(
        instagramAccounts,
        resolvedInstagramAccountId,
      ),
    [instagramAccounts, resolvedInstagramAccountId],
  )
  const selectedLeadForm = useMemo(
    () => getSelectedAsset(leadForms, resolvedLeadFormId),
    [leadForms, resolvedLeadFormId],
  )
  const launchMode = getLaunchMode(selectedAdSetCount)
  const validationItems = useMemo(
    () =>
      buildValidationItems({
        selectedBrand,
        selectedCampaign,
        selectedAdSetCount,
        selectedFacebookPage,
        selectedInstagramAccount,
        selectedLeadForm,
        formState: launcherFormState.values,
      }),
    [
      selectedBrand,
      selectedCampaign,
      selectedAdSetCount,
      selectedFacebookPage,
      selectedInstagramAccount,
      selectedLeadForm,
      launcherFormState.values,
    ],
  )
  const validationErrors = validationItems.filter((item) => !item.isValid)
  const isLaunchReady = validationErrors.length === 0
  const launchPayloadPreview = useMemo(
    () =>
      buildLaunchPayloadPreview({
        selectedBrand,
        selectedCampaign,
        selectedAdSets,
        selectedFacebookPage,
        selectedInstagramAccount,
        selectedLeadForm,
        formState: launcherFormState.values,
      }),
    [
      selectedBrand,
      selectedCampaign,
      selectedAdSets,
      selectedFacebookPage,
      selectedInstagramAccount,
      selectedLeadForm,
      launcherFormState.values,
    ],
  )

  return (
    <LauncherFormContext.Provider
      value={{
        facebookPages,
        facebookPagesError,
        facebookPagesStatus,
        instagramAccounts,
        instagramAccountsError,
        instagramAccountsStatus,
        leadForms,
        leadFormsError,
        leadFormsStatus,
        refreshIdentityAssets,
        ctaOptions,
        formState: launcherFormState.values,
        resolvedFacebookPageId,
        resolvedInstagramAccountId,
        resolvedLeadFormId,
        selectedFacebookPage,
        selectedInstagramAccount,
        selectedLeadForm,
        launchMode,
        launchModeLabel: getLaunchModeLabel(launchMode),
        validationItems,
        validationErrors,
        isLaunchReady,
        launchPayloadPreview,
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
