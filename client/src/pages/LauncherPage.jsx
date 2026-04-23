import { useState } from 'react'
import { useAuthContext } from '../app/auth-context.jsx'
import { useBrandContext } from '../app/brand-context.jsx'
import { useCampaignContext } from '../app/campaign-context.jsx'
import { useAdSetContext } from '../app/adset-context.jsx'
import {
  useLauncherFormContext,
  ctaOptions,
} from '../app/launcher-form-context.jsx'
import BrandRequiredState from '../components/BrandRequiredState.jsx'
import CampaignRequiredState from '../components/CampaignRequiredState.jsx'
import AdSetRequiredState from '../components/AdSetRequiredState.jsx'
import RestrictedAccessState from '../components/RestrictedAccessState.jsx'
import LauncherSection from '../components/LauncherSection.jsx'
import CreativePreviewCard from '../components/CreativePreviewCard.jsx'
import LaunchValidationSummary from '../components/LaunchValidationSummary.jsx'
import LaunchSubmissionState from '../components/LaunchSubmissionState.jsx'
import {
  submitLauncherReview,
  submitLauncherBulkLaunch,
  submitLauncherSingleLaunch,
} from '../services/mock-contract-api.js'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const baseInputClasses =
  'mt-2 w-full rounded-[22px] border px-4 py-3.5 text-[15px] leading-6 text-zinc-950 outline-none transition-all duration-200 placeholder:text-zinc-400 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400'

const labelClasses =
  'text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-700'

const secondaryButtonClasses =
  'rounded-full border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-white disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400'

const defaultLaunchConfirmationText = 'CREATE PAUSED META AD'

function getInputClasses(hasError) {
  return [
    baseInputClasses,
    hasError
      ? 'border-amber-300 bg-amber-50 focus:border-amber-500'
      : 'border-zinc-200/80 bg-white/98 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] focus:border-zinc-950 focus:bg-white',
  ].join(' ')
}

function getTextareaClasses(hasError, minHeightClass) {
  return `${getInputClasses(hasError)} ${minHeightClass} resize-y`
}

function getFieldState(validationByField, fieldName, showErrors) {
  const validationItem = validationByField[fieldName]
  const hasError = showErrors && validationItem && !validationItem.isValid

  return {
    hasError,
    guidance: hasError ? validationItem.guidance : null,
  }
}

function getLaunchModeDescription(
  launchMode,
  selectedAdSetCount,
  launchWriteEnabled,
  isLauncherReadOnly,
  currentUserRoleLabel,
) {
  const launchModeDescription =
    launchMode === 'single' ? 'single-launch' : 'bulk-launch'

  if (isLauncherReadOnly) {
    return `${currentUserRoleLabel ?? 'Viewer'} access can inspect this ${launchModeDescription} payload, but dry-run review and real launch remain disabled for this role.`
  }

  if (launchMode === 'single') {
    if (!launchWriteEnabled) {
      return 'One selected ad set is in scope. Dry-run review stays available, but real Meta launch is disabled in this environment.'
    }

    return 'One selected ad set is in scope. Dry-run review stays available, and real paused Meta launch can be confirmed from this page.'
  }

  if (!launchWriteEnabled) {
    return `${selectedAdSetCount} selected ad sets are in scope. Dry-run review stays available, but real Meta launch is disabled in this environment.`
  }

  return `${selectedAdSetCount} selected ad sets are in scope. Dry-run review stays available, and real paused Meta ads can be confirmed from this page.`
}

function getReadinessItem(label, value, helper, ready) {
  return {
    label,
    value,
    helper,
    ready,
  }
}

function getLaunchStepLabel(step) {
  if (step === 'adCreative') {
    return 'Meta ad creative creation'
  }

  if (step === 'ad') {
    return 'Meta ad creation'
  }

  return null
}

function buildSubmissionError(error, validationByField, action = 'review') {
  const backendValidationErrors = Array.isArray(error?.details?.fields)
    ? error.details.fields.map((item) => ({
        field: item.field,
        label: validationByField[item.field]?.label ?? item.field,
        message: item.message,
      }))
    : []
  const normalizedResults = Array.isArray(error?.details?.results)
    ? error.details.results.map((item) => ({
        adSetId: item.adSetId ?? '',
        adSetName: item.adSetName ?? '',
        adCreativeId: item.adCreativeId ?? '',
        adId: item.adId ?? '',
        adName: item.adName ?? '',
        status: item.status ?? 'unknown',
      }))
    : []

  return {
    code: error?.code ?? 'REQUEST_ERROR',
    message:
      error?.code === 'LAUNCH_WRITE_DISABLED'
        ? 'Real Meta launch is disabled in this environment. Dry-run review is still available.'
        : error?.message ??
          (action === 'launch'
            ? 'The real Meta launch request failed.'
            : 'The backend launcher review request failed.'),
    stepLabel: action === 'launch' ? getLaunchStepLabel(error?.details?.step) : null,
    adSetId: error?.details?.adSetId ?? '',
    adSetName: error?.details?.adSetName ?? '',
    results: normalizedResults,
    validationErrors: backendValidationErrors,
  }
}

function buildRealLaunchResult(launchResult, selectedAdSets) {
  const completedAtLabel = dateTimeFormatter.format(new Date())

  if (launchResult.mode === 'bulk') {
    return {
      mode: launchResult.mode,
      launchType: launchResult.launchType,
      adSetIds: launchResult.adSetIds,
      summary: launchResult.summary,
      results: launchResult.results.map((item) => ({
        ...item,
        adSetName:
          item.adSetName ??
          selectedAdSets.find((adSet) => adSet.id === item.adSetId)?.name ??
          item.adSetId,
      })),
      completedAtLabel,
      message: launchResult.message,
    }
  }

  const selectedAdSet =
    selectedAdSets.find((adSet) => adSet.id === launchResult.adSetId) ??
    selectedAdSets[0] ??
    null

  return {
    mode: launchResult.mode,
    launchType: launchResult.launchType,
    adName: launchResult.adName,
    adSetId: launchResult.adSetId,
    adSetName: selectedAdSet?.name ?? launchResult.adSetId,
    adCreativeId: launchResult.adCreativeId,
    adId: launchResult.adId,
    status: launchResult.status,
    completedAtLabel,
    message: launchResult.message,
  }
}

function getRealLaunchDisabledReason({
  isLauncherReadOnly,
  currentUserRoleLabel,
  isSubmitting,
  isUploadingCreatives,
  launchWriteEnabled,
  isLaunchReady,
}) {
  if (isLauncherReadOnly) {
    return `${currentUserRoleLabel ?? 'Viewer'} access is read-only. Real Meta launch is reserved for admin and operator sessions.`
  }

  if (isSubmitting) {
    return 'Wait for the current backend request to finish first.'
  }

  if (isUploadingCreatives) {
    return 'Finish creative uploads before opening the real launch confirmation.'
  }

  if (!launchWriteEnabled) {
    return 'Real Meta launch is disabled in this environment. Dry-run review is still available.'
  }

  if (!isLaunchReady) {
    return 'Complete the required launcher inputs before opening the real launch confirmation.'
  }

  return null
}

function getReviewDisabledReason({
  isLauncherReadOnly,
  currentUserRoleLabel,
  isSubmitting,
  isUploadingCreatives,
}) {
  if (isLauncherReadOnly) {
    return `${currentUserRoleLabel ?? 'Viewer'} access is read-only. Dry-run review is reserved for admin and operator sessions.`
  }

  if (isSubmitting) {
    return 'Wait for the current backend request to finish first.'
  }

  if (isUploadingCreatives) {
    return 'Finish creative uploads before sending the backend review.'
  }

  return null
}

function getInstagramLabel(account) {
  if (!account) {
    return 'Instagram account'
  }

  return account.username ? `@${account.username}` : account.name
}

function getIdentityAssetAvailability(label, status, count) {
  if (status === 'loading') {
    return `Loading ${label.toLowerCase()}`
  }

  if (status === 'error') {
    return `${label} unavailable`
  }

  if (count === 0) {
    return `No ${label.toLowerCase()}`
  }

  return `${count} ${label.toLowerCase()}`
}

function getIdentityAssetGuidance({
  status,
  error,
  selectedItem,
  defaultMessage,
  loadingMessage,
  emptyMessage,
  showErrorMessage,
}) {
  if (showErrorMessage) {
    return showErrorMessage
  }

  if (status === 'loading') {
    return loadingMessage
  }

  if (status === 'error') {
    return (
      error?.message ?? 'The backend could not load this identity asset type.'
    )
  }

  if (!selectedItem) {
    return emptyMessage
  }

  return selectedItem.helperText ?? defaultMessage
}

function getUploadStateTextClasses(status) {
  if (status === 'error') {
    return 'text-rose-700'
  }

  if (status === 'warning') {
    return 'text-amber-700'
  }

  if (status === 'success') {
    return 'text-emerald-700'
  }

  return 'text-zinc-600'
}

function LauncherPage() {
  const {
    appCapabilities,
    canUseLauncherActions,
    currentUserRoleLabel,
  } = useAuthContext()
  const [creativeUploadState, setCreativeUploadState] = useState({
    status: 'idle',
    message: '',
    errors: [],
  })
  const [showLaunchConfirmation, setShowLaunchConfirmation] = useState(false)
  const [launchConfirmationValue, setLaunchConfirmationValue] = useState('')
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [submissionState, setSubmissionState] = useState({
    action: null,
    status: 'idle',
    result: null,
    error: null,
  })
  const {
    brandsError,
    brandsStatus,
    hasAccessibleBrands,
    refreshBrands,
    selectedBrand,
  } = useBrandContext()
  const {
    campaignsError,
    campaignsStatus,
    refreshCampaigns,
    selectedCampaign,
  } = useCampaignContext()
  const {
    adSetsError,
    adSetsStatus,
    refreshAdSets,
    selectedAdSets,
    selectedAdSetCount,
  } = useAdSetContext()
  const {
    facebookPages,
    facebookPagesError,
    facebookPagesStatus,
    instagramAccounts,
    instagramAccountsError,
    instagramAccountsStatus,
    leadForms,
    leadFormsError,
    leadFormsStatus,
    formState,
    resolvedFacebookPageId,
    resolvedInstagramAccountId,
    resolvedLeadFormId,
    selectedFacebookPage,
    selectedInstagramAccount,
    selectedLeadForm,
    launchMode,
    launchModeLabel,
    validationItems,
    validationErrors,
    isLaunchReady,
    launchPayloadPreview,
    updateField,
    addCreatives,
    removeCreative,
    resetForm,
    refreshIdentityAssets,
  } = useLauncherFormContext()

  if (brandsStatus === 'loading') {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          Restoring context
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Loading brand context
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          The launcher is waiting for the backend API to return the saved
          brand selection before the review flow can continue.
        </p>
      </section>
    )
  }

  if (brandsStatus === 'error') {
    return (
      <section className="rounded-[30px] border border-rose-200 bg-rose-50 p-6 shadow-[0_24px_65px_-45px_rgba(190,24,93,0.18)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-rose-700">
          Backend API
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
          Brand context could not load
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-rose-900 sm:text-base">
          {brandsError?.message ??
            'The launcher could not load brands from the backend API.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshBrands}
            className="inline-flex rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
          >
            Retry brand load
          </button>
        </div>
      </section>
    )
  }

  if (!selectedBrand) {
    if (!hasAccessibleBrands) {
      return (
        <RestrictedAccessState
          eyebrow="Brand access restricted"
          title="Launcher is unavailable without brand access"
          description="The launcher stays scoped to an allowed brand before any identity assets, dry-run review, or real launch controls are shown."
          actionLabel="Open Brands"
          actionTo="/brands"
          secondaryLabel="Protected operator workflow"
          items={[
            {
              eyebrow: 'Access scope',
              title: 'No backend-approved brands',
              description:
                'This signed-in session does not currently have any assigned brands, so the frontend cannot restore a safe launch context.',
            },
            {
              eyebrow: 'Launch safety',
              title: 'Identity and launch stay blocked',
              description:
                'Pages, Instagram accounts, lead forms, dry-run review, and real launch all depend on a valid allowed brand context first.',
            },
            {
              eyebrow: 'Next step',
              title: 'Ask an admin for assignment',
              description:
                'An admin must assign at least one brand to this user before the launcher can continue in the correct account context.',
            },
          ]}
        />
      )
    }

    return (
      <BrandRequiredState
        pageLabel="Launcher"
        description="Choose a brand first before opening the launcher. The launch flow must be attached to the correct Page, Instagram account, and lead form context."
        items={[
          {
            eyebrow: 'Safety',
            title: 'Brand-matched launch assets',
            description:
              'The launcher should only work after the correct brand is selected so asset choices stay operationally safe.',
          },
          {
            eyebrow: 'Future data',
            title: 'Launch form foundation',
            description:
              'Creative inputs, tracking, and ad-set selection will be tied to the selected brand in later tasks.',
          },
          {
            eyebrow: 'Next step',
            title: 'Set context in Brands',
            description:
              'Select the brand first, then return here to continue the guided launch workflow in the right account.',
          },
        ]}
      />
    )
  }

  if (campaignsStatus === 'loading') {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          {selectedBrand.name} context
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Loading campaign context
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          The launcher is restoring the saved campaign from the backend API
          before the dry-run review can continue.
        </p>
      </section>
    )
  }

  if (campaignsStatus === 'error') {
    return (
      <section className="rounded-[30px] border border-rose-200 bg-rose-50 p-6 shadow-[0_24px_65px_-45px_rgba(190,24,93,0.18)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-rose-700">
          Campaign context
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
          Campaigns could not load
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-rose-900 sm:text-base">
          {campaignsError?.message ??
            'The launcher could not load campaigns for the selected brand.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshCampaigns}
            className="inline-flex rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
          >
            Retry campaign load
          </button>
        </div>
      </section>
    )
  }

  if (!selectedCampaign) {
    return (
      <CampaignRequiredState
        pageLabel="Launcher"
        brandName={selectedBrand.name}
        description="Choose a campaign first before opening the launcher. The next workflow must be attached to both the correct brand and the correct campaign context."
        items={[
          {
            eyebrow: 'Safety',
            title: 'Brand and campaign aligned',
            description:
              'Launcher should only continue after the working brand and active campaign are both explicitly selected.',
          },
          {
            eyebrow: 'Future data',
            title: 'Ad-set handoff starts here',
            description:
              'The selected campaign will become the base context for later ad-set selection and launch inputs.',
          },
          {
            eyebrow: 'Next step',
            title: 'Choose campaign in Campaigns',
            description:
              'Open the Campaigns page, select one active campaign, then return here to continue the guided launcher flow.',
          },
        ]}
      />
    )
  }

  if (adSetsStatus === 'loading') {
    return (
      <section className="rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
          {selectedBrand.name} / {selectedCampaign.name}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
          Loading ad-set context
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
          The launcher is restoring the saved ad-set selection from the backend
          API before the review flow can continue.
        </p>
      </section>
    )
  }

  if (adSetsStatus === 'error') {
    return (
      <section className="rounded-[30px] border border-rose-200 bg-rose-50 p-6 shadow-[0_24px_65px_-45px_rgba(190,24,93,0.18)] sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-rose-700">
          Ad-set context
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
          Ad sets could not load
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-rose-900 sm:text-base">
          {adSetsError?.message ??
            'The launcher could not load ad sets for the selected campaign.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshAdSets}
            className="inline-flex rounded-full border border-rose-900 bg-rose-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-rose-800"
          >
            Retry ad-set load
          </button>
        </div>
      </section>
    )
  }

  if (selectedAdSetCount === 0) {
    return (
      <AdSetRequiredState
        pageLabel="Launcher"
        brandName={selectedBrand.name}
        campaignName={selectedCampaign.name}
        description="Choose one or more ad sets first before opening the launcher. The next workflow must now be attached to brand, campaign, and at least one selected ad set."
        items={[
          {
            eyebrow: 'Safety',
            title: 'All contexts aligned',
            description:
              'Launcher should only continue after the working brand, campaign, and ad sets are explicitly selected together.',
          },
          {
            eyebrow: 'Future data',
            title: 'Asset setup starts next',
            description:
              'The selected ad sets will become the base context for the upcoming ad asset, copy, and tracking setup flow.',
          },
          {
            eyebrow: 'Next step',
            title: 'Choose ad sets in Campaigns',
            description:
              'Open the Campaigns page, pick one active campaign, then select one or more ad sets before returning here.',
          },
        ]}
      />
    )
  }

  const validationByField = Object.fromEntries(
    validationItems.map((item) => [item.field, item]),
  )
  const showFieldErrors = submitAttempted
  const isSubmitting = submissionState.status === 'submitting'
  const selectedSingleAdSet = selectedAdSets[0] ?? null
  const isUploadingCreatives = creativeUploadState.status === 'uploading'
  const launchWriteEnabled = appCapabilities?.launchWriteEnabled ?? false
  const launchConfirmationText =
    appCapabilities?.launchConfirmationText ?? defaultLaunchConfirmationText
  const launchModeName = launchModeLabel.replace(/ mode$/i, '')
  const isLauncherReadOnly = !canUseLauncherActions
  const reviewDisabledReason = getReviewDisabledReason({
    isLauncherReadOnly,
    currentUserRoleLabel,
    isSubmitting,
    isUploadingCreatives,
  })
  const isLaunchConfirmationMatched =
    launchConfirmationValue.trim() === launchConfirmationText
  const combinedDailyBudget = selectedAdSets.reduce(
    (runningTotal, adSet) => runningTotal + adSet.dailyBudget,
    0,
  )
  const readyCount = validationItems.filter((item) => item.isValid).length
  const payloadPreviewText = JSON.stringify(launchPayloadPreview, null, 2)
  const adSetSummary = selectedAdSets.slice(0, 3).map((adSet) => adSet.name)
  const hasMoreAdSets = selectedAdSets.length > adSetSummary.length

  const facebookPageField = getFieldState(
    validationByField,
    'identity.facebookPageId',
    showFieldErrors,
  )
  const instagramField = getFieldState(
    validationByField,
    'identity.instagramAccountId',
    showFieldErrors,
  )
  const leadFormField = getFieldState(
    validationByField,
    'identity.leadFormId',
    showFieldErrors,
  )
  const adNameField = getFieldState(
    validationByField,
    'copy.adName',
    showFieldErrors,
  )
  const primaryTextField = getFieldState(
    validationByField,
    'copy.primaryText',
    showFieldErrors,
  )
  const headlineField = getFieldState(
    validationByField,
    'copy.headline',
    showFieldErrors,
  )
  const destinationField = getFieldState(
    validationByField,
    'destination.url',
    showFieldErrors,
  )
  const creativeField = getFieldState(
    validationByField,
    'creatives',
    showFieldErrors,
  )
  const isFacebookPagesLoading = facebookPagesStatus === 'loading'
  const isInstagramAccountsLoading = instagramAccountsStatus === 'loading'
  const isLeadFormsLoading = leadFormsStatus === 'loading'
  const hasIdentityAssetError =
    facebookPagesStatus === 'error' ||
    instagramAccountsStatus === 'error' ||
    leadFormsStatus === 'error'
  const realLaunchDisabledReason = getRealLaunchDisabledReason({
    isLauncherReadOnly,
    currentUserRoleLabel,
    isSubmitting,
    isUploadingCreatives,
    launchWriteEnabled,
    isLaunchReady,
  })
  const isRealLaunchEligible = !realLaunchDisabledReason
  const shouldShowLaunchConfirmation =
    showLaunchConfirmation && !realLaunchDisabledReason

  const readinessItems = [
    getReadinessItem(
      'Identity',
      selectedFacebookPage && selectedInstagramAccount && selectedLeadForm
        ? `${selectedFacebookPage.name} / ${getInstagramLabel(selectedInstagramAccount)} / ${selectedLeadForm.name}`
        : 'Select the required identity assets',
      'Page, Instagram account, and lead form must all be present.',
      Boolean(selectedFacebookPage && selectedInstagramAccount && selectedLeadForm),
    ),
    getReadinessItem(
      'Copy',
      formState.adName.trim()
        ? `${formState.adName.trim()} / ${formState.headline.trim() || 'Headline missing'}`
        : 'Add ad name and headline',
      `${formState.primaryText.trim().length} chars in primary text`,
      Boolean(
        formState.adName.trim() &&
          formState.primaryText.trim() &&
          formState.headline.trim(),
      ),
    ),
    getReadinessItem(
      'Destination',
      formState.destinationUrl.trim()
        ? `${ctaOptions.find((option) => option.value === formState.cta)?.label ?? 'CTA'} / ${formState.destinationUrl.trim()}`
        : 'Add CTA and destination URL',
      'Tracking fields are included in the backend review request.',
      Boolean(
        validationByField['destination.cta']?.isValid &&
          validationByField['destination.url']?.isValid,
      ),
    ),
    getReadinessItem(
      'Creatives',
      formState.creatives.length > 0
        ? `${formState.creatives.length} creative${formState.creatives.length === 1 ? '' : 's'} ready`
        : 'Upload one or more image creatives',
      formState.creatives.length > 0
        ? formState.creatives
            .map((creative) => `${creative.formatLabel} / ${creative.provider}`)
            .join(', ')
        : 'Square (1:1) and portrait (4:5) labels are inferred when possible.',
      formState.creatives.length > 0,
    ),
  ]

  function resetSubmissionState() {
    setShowLaunchConfirmation(false)
    setLaunchConfirmationValue('')
    setSubmissionState({
      action: null,
      status: 'idle',
      result: null,
      error: null,
    })
  }

  function handleFieldChange(fieldName, value) {
    updateField(fieldName, value)

    if (submissionState.status !== 'idle') {
      resetSubmissionState()
    }
  }

  async function handleRemoveCreative(creativeId) {
    const removalResult = await removeCreative(creativeId)

    if (removalResult.error) {
      setCreativeUploadState({
        status: 'warning',
        message:
          'Creative removed from the launcher, but Cloudinary cleanup did not complete.',
        errors: [
          {
            name: 'Cloudinary cleanup',
            message: removalResult.error.message,
          },
        ],
      })
    } else if (creativeUploadState.status !== 'idle') {
      setCreativeUploadState({
        status: 'idle',
        message: '',
        errors: [],
      })
    }

    if (submissionState.status !== 'idle') {
      resetSubmissionState()
    }
  }

  async function handleCreativeInputChange(event) {
    const { files } = event.target

    if (!files || files.length === 0 || isSubmitting || isUploadingCreatives) {
      return
    }

    if (submissionState.status !== 'idle') {
      resetSubmissionState()
    }

    setCreativeUploadState({
      status: 'uploading',
      message: `Uploading ${files.length} image${files.length === 1 ? '' : 's'} to Cloudinary...`,
      errors: [],
    })

    try {
      const { addedCount, skippedCount, failedCount, failedItems } =
        await addCreatives(files)

      if (addedCount > 0 && skippedCount === 0 && failedCount === 0) {
        setCreativeUploadState({
          status: 'success',
          message: `${addedCount} image${addedCount === 1 ? '' : 's'} uploaded and ready in the launcher.`,
          errors: [],
        })
      } else if (addedCount > 0) {
        const issues = []

        if (failedCount > 0) {
          issues.push(
            `${failedCount} upload${failedCount === 1 ? '' : 's'} could not be completed`,
          )
        }

        if (skippedCount > 0) {
          issues.push(
            `${skippedCount} unsupported file${skippedCount === 1 ? ' was' : 's were'} ignored`,
          )
        }

        setCreativeUploadState({
          status: 'warning',
          message: `${addedCount} image${addedCount === 1 ? '' : 's'} uploaded. ${issues.join('. ')}.`,
          errors: failedItems,
        })
      } else {
        setCreativeUploadState({
          status: skippedCount > 0 ? 'warning' : 'error',
          message:
            skippedCount > 0
              ? 'No images were uploaded. Unsupported files were ignored.'
              : 'No images were uploaded.',
          errors: failedItems,
        })
      }
    } catch (error) {
      const failedItems = Array.isArray(error?.details?.files)
        ? error.details.files
        : []
      const skippedCount = error?.skippedCount ?? 0
      const skipSuffix =
        skippedCount > 0
          ? ` ${skippedCount} unsupported file${skippedCount === 1 ? ' was' : 's were'} ignored.`
          : ''

      setCreativeUploadState({
        status: 'error',
        message: `${error?.message ?? 'Cloudinary could not upload the selected images.'}${skipSuffix}`,
        errors: failedItems,
      })
    }

    event.target.value = ''
  }

  function handleReset() {
    if (isSubmitting || isUploadingCreatives) {
      return
    }

    resetForm()
    setCreativeUploadState({
      status: 'idle',
      message: '',
      errors: [],
    })
    setSubmitAttempted(false)
    resetSubmissionState()
  }

  async function handleSimulatedSubmit() {
    if (isSubmitting || isUploadingCreatives) {
      return
    }

    if (isLauncherReadOnly) {
      setSubmissionState({
        action: 'review',
        status: 'blocked',
        result: null,
        error: null,
      })
      return
    }

    setShowLaunchConfirmation(false)
    setSubmitAttempted(true)

    if (!isLaunchReady) {
      setSubmissionState({
        action: 'review',
        status: 'blocked',
        result: null,
        error: null,
      })
      return
    }

    setSubmissionState({
      action: 'review',
      status: 'submitting',
      result: null,
      error: null,
    })

    try {
      const review = await submitLauncherReview(launchPayloadPreview)

      setSubmissionState({
        action: 'review',
        status: 'success',
        result: {
          adName: review.copy.adName,
          adSetCount: review.summary.adSetCount,
          creativeCount: review.summary.creativeCount,
          completedAtLabel: dateTimeFormatter.format(new Date()),
          message: review.message,
        },
        error: null,
      })
    } catch (error) {
      setSubmissionState({
        action: 'review',
        status: 'error',
        result: null,
        error: buildSubmissionError(error, validationByField, 'review'),
      })
    }
  }

  function handleOpenRealLaunchConfirmation() {
    if (realLaunchDisabledReason) {
      if (!isLaunchReady || isLauncherReadOnly) {
        setSubmitAttempted(true)
        setSubmissionState({
          action: 'launch',
          status: 'blocked',
          result: null,
          error: null,
        })
      }

      return
    }

    setSubmitAttempted(true)
    setLaunchConfirmationValue('')
    setShowLaunchConfirmation(true)
  }

  async function handleConfirmRealLaunch() {
    if (
      isLauncherReadOnly ||
      realLaunchDisabledReason ||
      !isLaunchConfirmationMatched
    ) {
      return
    }

    setShowLaunchConfirmation(false)
    setSubmissionState({
      action: 'launch',
      status: 'submitting',
      result: null,
      error: null,
    })

    try {
      const launchResult =
        launchMode === 'single'
          ? await submitLauncherSingleLaunch({
              ...launchPayloadPreview,
              confirmationText: launchConfirmationValue.trim(),
            })
          : await submitLauncherBulkLaunch({
              ...launchPayloadPreview,
              confirmationText: launchConfirmationValue.trim(),
            })

      setSubmissionState({
        action: 'launch',
        status: 'success',
        result: buildRealLaunchResult(launchResult, selectedAdSets),
        error: null,
      })
    } catch (error) {
      setSubmissionState({
        action: 'launch',
        status: 'error',
        result: null,
        error: buildSubmissionError(error, validationByField, 'launch'),
      })
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="overflow-hidden rounded-[30px] border border-zinc-200/80 bg-white/90 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              {selectedBrand.name} / {selectedCampaign.name}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Launch review and real launch
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              The launcher now validates required fields, distinguishes single
              and bulk launch modes, keeps dry-run review available, and can
              confirm real paused Meta ads through the backend when the current
              launch mode is ready.
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-400">
              Launch status
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              {launchModeLabel}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              {getLaunchModeDescription(
                launchMode,
                selectedAdSetCount,
                launchWriteEnabled,
                isLauncherReadOnly,
                currentUserRoleLabel,
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <LauncherSection
            eyebrow="Context summary"
            title="Current launch context"
            description="The launcher is scoped to the currently selected brand, campaign, and ad sets. These values define the dry-run review payload and determine whether the current real launch mode is available."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Current scope
                </p>
                <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                  {launchModeLabel}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {currencyFormatter.format(combinedDailyBudget)} combined daily
                  budget across {selectedAdSetCount} selected ad set
                  {selectedAdSetCount === 1 ? '' : 's'}.
                </p>
              </div>
            }
          >
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-[24px] border border-zinc-950 bg-zinc-950 p-5 text-white">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Brand
                </p>
                <p className="mt-3 text-xl font-semibold tracking-tight">
                  {selectedBrand.name}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-300">
                  {selectedBrand.adAccountName} / {selectedBrand.market}
                </p>
              </div>

              <div className="rounded-[24px] border border-zinc-200/80 bg-white p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Campaign
                </p>
                <p className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
                  {selectedCampaign.name}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {selectedCampaign.objectiveLabel} /{' '}
                  {selectedCampaign.adAccountLabel}
                </p>
              </div>

              <div className="rounded-[24px] border border-zinc-200/80 bg-white p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Ad sets
                </p>
                <p className="mt-3 text-xl font-semibold tracking-tight text-zinc-950">
                  {selectedAdSetCount} selected
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {adSetSummary.join(', ')}
                  {hasMoreAdSets
                    ? ` +${selectedAdSets.length - adSetSummary.length} more`
                    : ''}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {selectedAdSets.map((adSet) => (
                <span
                  key={adSet.id}
                  className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600"
                >
                  {adSet.name}
                </span>
              ))}
            </div>
          </LauncherSection>

          <LauncherSection
            eyebrow="Identity setup"
            title="Choose Page, Instagram, and lead form"
            description="Identity assets now load from the backend contract so the launcher can use real brand-matched Pages, Instagram accounts, and lead forms while keeping the existing review flow intact."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Asset availability
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    getIdentityAssetAvailability(
                      'Pages',
                      facebookPagesStatus,
                      facebookPages.length,
                    ),
                    getIdentityAssetAvailability(
                      'IG',
                      instagramAccountsStatus,
                      instagramAccounts.length,
                    ),
                    getIdentityAssetAvailability(
                      'Forms',
                      leadFormsStatus,
                      leadForms.length,
                    ),
                  ].map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600"
                    >
                      {label}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-6 text-zinc-600">
                  The launcher keeps identity matching strict by brand while the
                  backend handles the source switch between mock and Meta.
                </p>
                {hasIdentityAssetError ? (
                  <button
                    type="button"
                    onClick={refreshIdentityAssets}
                    disabled={isSubmitting}
                    className="mt-4 inline-flex rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-950 transition-colors duration-200 hover:border-zinc-950/25 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
                  >
                    Retry identity assets
                  </button>
                ) : null}
              </div>
            }
          >
            <div className="grid gap-5 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="facebookPageId"
                  className={labelClasses}
                >
                  Facebook Page
                </label>
                <select
                  id="facebookPageId"
                  value={resolvedFacebookPageId}
                  onChange={(event) =>
                    handleFieldChange('facebookPageId', event.target.value)
                  }
                  className={getInputClasses(facebookPageField.hasError)}
                  disabled={
                    isSubmitting ||
                    isFacebookPagesLoading ||
                    facebookPagesStatus === 'error' ||
                    facebookPages.length === 0
                  }
                >
                  <option value="">
                    {isFacebookPagesLoading
                      ? 'Loading Pages...'
                      : facebookPagesStatus === 'error'
                        ? 'Pages unavailable'
                        : facebookPages.length === 0
                          ? 'No Pages available'
                          : 'Select a Page'}
                  </option>
                  {facebookPages.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.name} ({page.status})
                    </option>
                  ))}
                </select>
                <p
                  className={[
                    'mt-2 text-sm leading-6',
                    facebookPageField.hasError ? 'text-amber-700' : 'text-zinc-500',
                  ].join(' ')}
                >
                  {getIdentityAssetGuidance({
                    status: facebookPagesStatus,
                    error: facebookPagesError,
                    selectedItem: selectedFacebookPage,
                    defaultMessage:
                      'Choose the Page that should own the ad identity.',
                    loadingMessage:
                      'Loading available Pages from the backend contract.',
                    emptyMessage:
                      'No Facebook Pages are currently available for the selected brand.',
                    showErrorMessage: facebookPageField.hasError
                      ? facebookPageField.guidance
                      : null,
                  })}
                </p>
              </div>

              <div>
                <label
                  htmlFor="instagramAccountId"
                  className={labelClasses}
                >
                  Instagram account
                </label>
                <select
                  id="instagramAccountId"
                  value={resolvedInstagramAccountId}
                  onChange={(event) =>
                    handleFieldChange('instagramAccountId', event.target.value)
                  }
                  className={getInputClasses(instagramField.hasError)}
                  disabled={
                    isSubmitting ||
                    isInstagramAccountsLoading ||
                    instagramAccountsStatus === 'error' ||
                    instagramAccounts.length === 0
                  }
                >
                  <option value="">
                    {isInstagramAccountsLoading
                      ? 'Loading Instagram accounts...'
                      : instagramAccountsStatus === 'error'
                        ? 'Instagram accounts unavailable'
                        : instagramAccounts.length === 0
                          ? 'No Instagram accounts available'
                          : 'Select an Instagram account'}
                  </option>
                  {instagramAccounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {getInstagramLabel(account)} ({account.status})
                    </option>
                  ))}
                </select>
                <p
                  className={[
                    'mt-2 text-sm leading-6',
                    instagramField.hasError ? 'text-amber-700' : 'text-zinc-500',
                  ].join(' ')}
                >
                  {getIdentityAssetGuidance({
                    status: instagramAccountsStatus,
                    error: instagramAccountsError,
                    selectedItem: selectedInstagramAccount,
                    defaultMessage:
                      'Choose the Instagram account paired with this brand.',
                    loadingMessage:
                      'Loading Instagram account options from the backend contract.',
                    emptyMessage:
                      'No Instagram accounts are currently available for the selected brand.',
                    showErrorMessage: instagramField.hasError
                      ? instagramField.guidance
                      : null,
                  })}
                </p>
              </div>

              <div>
                <label
                  htmlFor="leadFormId"
                  className={labelClasses}
                >
                  Lead form
                </label>
                <select
                  id="leadFormId"
                  value={resolvedLeadFormId}
                  onChange={(event) =>
                    handleFieldChange('leadFormId', event.target.value)
                  }
                  className={getInputClasses(leadFormField.hasError)}
                  disabled={
                    isSubmitting ||
                    isLeadFormsLoading ||
                    leadFormsStatus === 'error' ||
                    leadForms.length === 0
                  }
                >
                  <option value="">
                    {isLeadFormsLoading
                      ? 'Loading lead forms...'
                      : leadFormsStatus === 'error'
                        ? 'Lead forms unavailable'
                        : leadForms.length === 0
                          ? 'No lead forms available'
                          : 'Select a lead form'}
                  </option>
                  {leadForms.map((leadForm) => (
                    <option key={leadForm.id} value={leadForm.id}>
                      {leadForm.name} ({leadForm.status})
                    </option>
                  ))}
                </select>
                <p
                  className={[
                    'mt-2 text-sm leading-6',
                    leadFormField.hasError ? 'text-amber-700' : 'text-zinc-500',
                  ].join(' ')}
                >
                  {getIdentityAssetGuidance({
                    status: leadFormsStatus,
                    error: leadFormsError,
                    selectedItem: selectedLeadForm,
                    defaultMessage:
                      'Choose the form that matches the campaign intent.',
                    loadingMessage:
                      'Loading lead forms from the backend contract.',
                    emptyMessage:
                      'No lead forms are currently available for the selected brand.',
                    showErrorMessage: leadFormField.hasError
                      ? leadFormField.guidance
                      : null,
                  })}
                </p>
              </div>
            </div>
          </LauncherSection>

          <LauncherSection
            eyebrow="Copy setup"
            title="Prepare the ad copy foundation"
            description="Copy stays inside the launcher form, and the required ad name, primary text, and headline now validate before dry-run review or real launch can continue."
          >
            <div className="grid gap-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <label
                    htmlFor="adName"
                    className={labelClasses}
                  >
                    Ad name
                  </label>
                  <input
                    id="adName"
                    type="text"
                    value={formState.adName}
                    onChange={(event) =>
                      handleFieldChange('adName', event.target.value)
                    }
                    className={getInputClasses(adNameField.hasError)}
                    placeholder="Campaign variation / offer / placement"
                    disabled={isSubmitting}
                  />
                  <p
                    className={[
                      'mt-2 text-sm leading-6',
                      adNameField.hasError ? 'text-amber-700' : 'text-zinc-500',
                    ].join(' ')}
                  >
                    {adNameField.hasError
                      ? adNameField.guidance
                      : 'Internal operators will use this for launch clarity later.'}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="headline"
                    className={labelClasses}
                  >
                    Headline
                  </label>
                  <input
                    id="headline"
                    type="text"
                    value={formState.headline}
                    onChange={(event) =>
                      handleFieldChange('headline', event.target.value)
                    }
                    className={getInputClasses(headlineField.hasError)}
                    placeholder="Short offer-led headline"
                    disabled={isSubmitting}
                  />
                  <p
                    className={[
                      'mt-2 text-sm leading-6',
                      headlineField.hasError ? 'text-amber-700' : 'text-zinc-500',
                    ].join(' ')}
                  >
                    {headlineField.hasError
                      ? headlineField.guidance
                      : `${formState.headline.trim().length} characters`}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="primaryText"
                  className={labelClasses}
                >
                  Primary text
                </label>
                <textarea
                  id="primaryText"
                  value={formState.primaryText}
                  onChange={(event) =>
                    handleFieldChange('primaryText', event.target.value)
                  }
                  className={getTextareaClasses(primaryTextField.hasError, 'min-h-[140px]')}
                  placeholder="Write the body copy the operator wants to pair with the current selected ad sets."
                  disabled={isSubmitting}
                />
                <p
                  className={[
                    'mt-2 text-sm leading-6',
                    primaryTextField.hasError ? 'text-amber-700' : 'text-zinc-500',
                  ].join(' ')}
                >
                  {primaryTextField.hasError
                    ? primaryTextField.guidance
                    : `${formState.primaryText.trim().length} characters`}
                </p>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className={labelClasses}
                >
                  Description (optional)
                </label>
                <textarea
                  id="description"
                  value={formState.description}
                  onChange={(event) =>
                    handleFieldChange('description', event.target.value)
                  }
                  className={getTextareaClasses(false, 'min-h-[110px]')}
                  placeholder="Optional supporting description or extra context for the ad variation."
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </LauncherSection>

          <LauncherSection
            eyebrow="CTA and destination"
            title="Configure CTA and placeholder tracking"
            description="Destination and UTM values are captured for both dry-run review and the real launch payload. CTA and destination URL must validate before either action can continue."
          >
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <label
                  htmlFor="cta"
                  className={labelClasses}
                >
                  CTA
                </label>
                <select
                  id="cta"
                  value={formState.cta}
                  onChange={(event) =>
                    handleFieldChange('cta', event.target.value)
                  }
                  className={getInputClasses(false)}
                  disabled={isSubmitting}
                >
                  {ctaOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="destinationUrl"
                  className={labelClasses}
                >
                  Destination URL
                </label>
                <input
                  id="destinationUrl"
                  type="url"
                  value={formState.destinationUrl}
                  onChange={(event) =>
                    handleFieldChange('destinationUrl', event.target.value)
                  }
                  className={getInputClasses(destinationField.hasError)}
                  placeholder="https://brand.com/landing-page"
                  disabled={isSubmitting}
                />
                <p
                  className={[
                    'mt-2 text-sm leading-6',
                    destinationField.hasError ? 'text-amber-700' : 'text-zinc-500',
                  ].join(' ')}
                >
                  {destinationField.hasError
                    ? destinationField.guidance
                    : 'Use the final page or funnel destination that should receive traffic from this ad.'}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Tracking / UTM placeholder
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    Structured launch payload inputs. These values now flow into
                    both the backend review contract and the real launch
                    payload.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div>
                  <label
                    htmlFor="utmSource"
                    className={labelClasses}
                  >
                    UTM source
                  </label>
                  <input
                    id="utmSource"
                    type="text"
                    value={formState.utmSource}
                    onChange={(event) =>
                      handleFieldChange('utmSource', event.target.value)
                    }
                    className={getInputClasses(false)}
                    placeholder="facebook"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="utmMedium"
                    className={labelClasses}
                  >
                    UTM medium
                  </label>
                  <input
                    id="utmMedium"
                    type="text"
                    value={formState.utmMedium}
                    onChange={(event) =>
                      handleFieldChange('utmMedium', event.target.value)
                    }
                    className={getInputClasses(false)}
                    placeholder="paid-social"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="utmCampaign"
                    className={labelClasses}
                  >
                    UTM campaign
                  </label>
                  <input
                    id="utmCampaign"
                    type="text"
                    value={formState.utmCampaign}
                    onChange={(event) =>
                      handleFieldChange('utmCampaign', event.target.value)
                    }
                    className={getInputClasses(false)}
                    placeholder="campaign-name"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="utmContent"
                    className={labelClasses}
                  >
                    UTM content
                  </label>
                  <input
                    id="utmContent"
                    type="text"
                    value={formState.utmContent}
                    onChange={(event) =>
                      handleFieldChange('utmContent', event.target.value)
                    }
                    className={getInputClasses(false)}
                    placeholder="creative-variant"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>
          </LauncherSection>

          <LauncherSection
            eyebrow="Creative setup"
            title="Upload image creatives with asset-backed preview"
            description="Image creatives now upload through the authenticated backend and return Cloudinary-backed preview assets for the launcher review flow."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Storage provider
                </p>
                <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                  Cloudinary-backed uploads
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  Creative previews now come from uploaded backend asset
                  metadata and can now be used by the real single-launch and
                  bulk-launch
                  backend path.
                </p>
              </div>
            }
          >
            <div
              className={[
                'rounded-[24px] border border-dashed p-5',
                creativeField.hasError
                  ? 'border-amber-300 bg-amber-50/70'
                  : 'border-zinc-300 bg-zinc-50/80',
              ].join(' ')}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-medium tracking-tight text-zinc-950">
                    Add image creatives
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    Multiple images are supported. The launcher uploads through
                    the backend, then shows provider-backed previews with
                    inferred labels such as square (1:1) and portrait (4:5).
                  </p>
                </div>

                <label
                  className={[
                    'inline-flex rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200',
                    isSubmitting || isUploadingCreatives
                      ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400'
                      : 'cursor-pointer border-zinc-950 bg-zinc-950 text-white hover:bg-zinc-800',
                  ].join(' ')}
                >
                  {isUploadingCreatives ? 'Uploading...' : 'Upload images'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleCreativeInputChange}
                    className="sr-only"
                    disabled={isSubmitting || isUploadingCreatives}
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                  Cloudinary-backed
                </span>
                <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                  Image files only
                </span>
                <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                  Multiple creatives supported
                </span>
              </div>

              {creativeUploadState.message ? (
                <p
                  className={`mt-4 text-sm leading-6 ${getUploadStateTextClasses(
                    creativeUploadState.status,
                  )}`}
                >
                  {creativeUploadState.message}
                </p>
              ) : null}

              {creativeUploadState.errors.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {creativeUploadState.errors.map((item, index) => (
                    <p
                      key={`${item.name}-${index}`}
                      className="text-xs leading-5 text-zinc-500"
                    >
                      {item.name}: {item.message}
                    </p>
                  ))}
                </div>
              ) : null}

              {creativeField.hasError ? (
                <p className="mt-4 text-sm leading-6 text-amber-700">
                  {creativeField.guidance}
                </p>
              ) : null}
            </div>

            {formState.creatives.length > 0 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {formState.creatives.map((creative) => (
                  <CreativePreviewCard
                    key={creative.id}
                    creative={creative}
                    onRemove={handleRemoveCreative}
                    disabled={isSubmitting || isUploadingCreatives}
                  />
                ))}
              </div>
            ) : (
              <div
                className={[
                  'mt-6 rounded-[24px] border p-6',
                  creativeField.hasError
                    ? 'border-amber-300 bg-amber-50'
                    : 'border-zinc-200/80 bg-white',
                ].join(' ')}
              >
                <p className="text-base font-medium tracking-tight text-zinc-950">
                  No creatives uploaded yet
                </p>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
                  Upload one or more images to store them through the backend
                  and preview the returned asset metadata here. The first
                  uploaded creative is used for the current real launch path in
                  this task.
                </p>
              </div>
            )}
          </LauncherSection>

          <LauncherSection
            eyebrow="Final launch review"
            title="Review the launch payload and choose the next action"
            description="This final review layer makes missing inputs obvious, keeps backend dry-run review available, and allows a confirmed real single or bulk launch based on the current ad-set selection."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Launch mode
                </p>
                <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                  {launchModeLabel}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {getLaunchModeDescription(
                    launchMode,
                    selectedAdSetCount,
                    launchWriteEnabled,
                    isLauncherReadOnly,
                    currentUserRoleLabel,
                  )}
                </p>
              </div>
            }
          >
            <div className="space-y-6">
                <LaunchValidationSummary
                  isLaunchReady={isLaunchReady}
                  isRealLaunchEligible={isRealLaunchEligible}
                  isLauncherReadOnly={isLauncherReadOnly}
                  launchWriteEnabled={launchWriteEnabled}
                  launchModeLabel={launchModeLabel}
                  currentUserRoleLabel={currentUserRoleLabel}
                  readyCount={readyCount}
                  totalCount={validationItems.length}
                validationErrors={validationErrors}
              />

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Context
                  </p>
                  <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                    {selectedBrand.name} / {selectedCampaign.name}
                  </p>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      {selectedAdSetCount} selected ad set
                      {selectedAdSetCount === 1 ? '' : 's'} in {launchModeName.toLowerCase()}.
                    </p>
                </div>

                <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Identity
                  </p>
                  <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                    {selectedFacebookPage?.name ?? 'Missing Page'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    {selectedInstagramAccount
                      ? getInstagramLabel(selectedInstagramAccount)
                      : 'Missing Instagram'}{' '}
                    /{' '}
                    {selectedLeadForm?.name ?? 'Missing lead form'}
                  </p>
                </div>

                <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Copy
                  </p>
                  <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                    {formState.adName.trim() || 'Ad name missing'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    {formState.headline.trim() || 'Headline missing'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    {formState.primaryText.trim() || 'Primary text missing'}
                  </p>
                </div>

                <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Destination and tracking
                  </p>
                  <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                    {ctaOptions.find((option) => option.value === formState.cta)
                      ?.label ?? 'CTA'}
                  </p>
                  <p className="mt-2 truncate text-sm leading-6 text-zinc-600">
                    {formState.destinationUrl.trim() || 'Destination URL missing'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    {[formState.utmSource, formState.utmMedium, formState.utmCampaign]
                      .filter(Boolean)
                      .join(' / ') || 'Tracking placeholders not set'}
                  </p>
                </div>

                <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5 lg:col-span-2">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Creatives
                  </p>
                  <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                    {formState.creatives.length} uploaded creative
                    {formState.creatives.length === 1 ? '' : 's'} prepared
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {formState.creatives.length > 0 ? (
                      formState.creatives.map((creative) => (
                        <span
                          key={creative.id}
                          className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600"
                        >
                          {creative.formatLabel} / {creative.provider} / {creative.name}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                        No creatives uploaded
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_320px]">
                <div className="rounded-[28px] border border-zinc-200/80 bg-zinc-950 p-5 text-white shadow-[0_24px_65px_-45px_rgba(15,23,42,0.6)]">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        Payload preview
                      </p>
                      <p className="mt-2 text-sm leading-6 text-zinc-300">
                        Current launcher payload used for backend dry-run review
                        and the confirmed real launch request for this mode.
                      </p>
                    </div>

                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300">
                      {`Dry run + ${launchMode === 'single' ? 'single launch' : 'bulk launch'}`}
                    </span>
                  </div>

                  <pre className="mt-5 max-h-[420px] overflow-auto rounded-[22px] border border-white/10 bg-black/20 p-4 text-[11px] leading-6 text-zinc-100">
                    {payloadPreviewText}
                  </pre>
                </div>

                <div className="space-y-4">
                  <LaunchSubmissionState
                    status={submissionState.status}
                    submissionAction={submissionState.action}
                    launchModeLabel={launchModeLabel}
                    launchWriteEnabled={launchWriteEnabled}
                    isLauncherReadOnly={isLauncherReadOnly}
                    currentUserRoleLabel={currentUserRoleLabel}
                    validationErrors={validationErrors}
                    submissionError={submissionState.error}
                    result={submissionState.result}
                    isRealLaunchEligible={isRealLaunchEligible}
                  />

                  <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5 shadow-[0_14px_34px_-28px_rgba(15,23,42,0.16)]">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Backend review
                    </p>
                    <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                      {isLauncherReadOnly
                        ? `${currentUserRoleLabel ?? 'Viewer'} access is read-only`
                        : isLaunchReady
                          ? 'Ready for backend dry-run review'
                          : 'Blocked until required fields are complete'}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      {isLauncherReadOnly
                        ? 'This signed-in role can inspect the launch payload, but the frontend now blocks dry-run review before it reaches the backend.'
                        : 'This action never creates anything in Meta. It validates the form locally, then sends the dry-run review request to the backend review endpoint.'}
                    </p>

                    {reviewDisabledReason ? (
                      <p className="mt-4 text-sm leading-6 text-amber-700">
                        {reviewDisabledReason}
                      </p>
                    ) : null}

                    <button
                      type="button"
                      onClick={handleSimulatedSubmit}
                      disabled={Boolean(reviewDisabledReason)}
                      className={[
                        'mt-5 inline-flex w-full items-center justify-center rounded-full border px-4 py-3 text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400',
                        isLauncherReadOnly
                          ? 'border-zinc-300 bg-white text-zinc-500'
                          : isLaunchReady
                          ? 'border-zinc-950 bg-zinc-950 text-white hover:bg-zinc-800'
                          : 'border-amber-500 bg-amber-500 text-white hover:bg-amber-600',
                      ].join(' ')}
                    >
                      {isLauncherReadOnly
                        ? `${currentUserRoleLabel ?? 'Viewer'} access cannot run dry-run review`
                        : isSubmitting
                        ? submissionState.action === 'review'
                          ? 'Sending backend review...'
                          : 'Backend request in progress...'
                        : isUploadingCreatives
                          ? 'Finish creative uploads first'
                        : `Run ${launchMode === 'single' ? 'single' : 'bulk'} dry-run review`}
                    </button>
                  </div>

                  <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5 shadow-[0_14px_34px_-28px_rgba(15,23,42,0.16)]">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Real Meta launch
                    </p>
                      <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                        {isLauncherReadOnly
                          ? `${currentUserRoleLabel ?? 'Viewer'} access cannot launch`
                        : !launchWriteEnabled
                        ? 'Disabled in this environment'
                        : isRealLaunchEligible
                          ? 'Ready for confirmation'
                          : `${launchModeLabel} not ready yet`}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-zinc-600">
                        {isLauncherReadOnly
                        ? 'Viewer access stays read-only in the launcher. The frontend now blocks real launch before any write request can be sent.'
                        : launchWriteEnabled
                        ? launchMode === 'single'
                          ? 'This action creates one real paused Meta ad through the backend single-launch endpoint.'
                          : `This action creates one real paused Meta ad per selected ad set through the backend bulk-launch endpoint.`
                        : 'This environment is currently dry-run only. The backend will block real Meta writes until launch writes are explicitly enabled.'}
                      </p>

                      <div className="mt-4 rounded-[20px] border border-zinc-200 bg-white px-4 py-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                          Current real-launch scope
                        </p>
                        <p className="mt-2 text-sm font-medium text-zinc-950">
                          {launchMode === 'single'
                            ? selectedSingleAdSet
                              ? `${selectedSingleAdSet.name} / ${selectedSingleAdSet.id}`
                              : 'No single ad set available'
                            : `${selectedAdSetCount} ad sets selected for bulk launch`}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-zinc-500">
                          {launchMode === 'single'
                            ? 'A successful request creates one real paused Meta ad under this selected ad set.'
                            : 'A successful request creates one real paused Meta ad under each selected ad set.'}
                        </p>
                      </div>

                    {realLaunchDisabledReason ? (
                      <p className="mt-4 text-sm leading-6 text-amber-700">
                        {realLaunchDisabledReason}
                      </p>
                    ) : null}

                    {shouldShowLaunchConfirmation ? (
                      <div className="mt-5 rounded-[24px] border border-amber-200/80 bg-amber-50 p-4 shadow-[0_16px_38px_-30px_rgba(217,119,6,0.2)]">
                        <p className="text-[11px] uppercase tracking-[0.28em] text-amber-700">
                          Confirmation required
                        </p>
                        <p className="mt-3 text-base font-semibold tracking-tight text-amber-950">
                          {launchMode === 'single'
                            ? 'Create a real paused Meta ad now'
                            : 'Create real paused Meta ads now'}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-amber-900">
                          {launchMode === 'single'
                            ? `Confirming below sends the current single-launch payload to the backend and creates a real paused Meta ad for ${selectedSingleAdSet?.name}. This does not go live immediately, but it does create a real Meta object.`
                            : `Confirming below sends the current bulk-launch payload to the backend and creates ${selectedAdSetCount} real paused Meta ads, one per selected ad set. These do not go live immediately, but they do create real Meta objects.`}
                        </p>
                        <label className={`mt-4 block ${labelClasses}`}>
                          Type {launchConfirmationText}
                          <input
                            type="text"
                            value={launchConfirmationValue}
                            onChange={(event) =>
                              setLaunchConfirmationValue(event.target.value)
                            }
                            placeholder={launchConfirmationText}
                            className={getInputClasses(
                              launchConfirmationValue.trim().length > 0 &&
                                !isLaunchConfirmationMatched,
                            )}
                          />
                        </label>
                        <p className="mt-2 text-xs leading-5 text-amber-800">
                          Real launch stays blocked until the phrase above is
                          typed exactly.
                        </p>
                        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                          <button
                            type="button"
                            onClick={handleConfirmRealLaunch}
                            disabled={
                              isSubmitting ||
                              isLauncherReadOnly ||
                              !isLaunchConfirmationMatched
                            }
                            className="inline-flex flex-1 items-center justify-center rounded-full border border-zinc-950 bg-zinc-950 px-4 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
                          >
                            {launchMode === 'single'
                              ? 'Confirm real paused launch'
                              : 'Confirm real paused bulk launch'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowLaunchConfirmation(false)}
                            disabled={isSubmitting}
                            className={secondaryButtonClasses}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleOpenRealLaunchConfirmation}
                        disabled={!isRealLaunchEligible}
                        className="mt-5 inline-flex w-full items-center justify-center rounded-full border border-zinc-950 bg-zinc-950 px-4 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400"
                      >
                        {isLauncherReadOnly
                          ? `${currentUserRoleLabel ?? 'Viewer'} access cannot launch`
                          : `Open real ${launchMode === 'single' ? 'single-launch' : 'bulk-launch'} confirmation`}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </LauncherSection>
        </div>

        <aside className="xl:sticky xl:top-28 xl:self-start">
          <div className="rounded-[30px] border border-zinc-200/80 bg-white/92 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Launch readiness
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                  Review status
                </h2>
              </div>

              <button
                type="button"
                onClick={handleReset}
                disabled={isSubmitting || isUploadingCreatives}
                className={secondaryButtonClasses}
              >
                Reset form
              </button>
            </div>

            <div className="mt-6 rounded-[24px] border border-zinc-950 bg-zinc-950 p-5 text-white">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Completion
              </p>
              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {readyCount}/{validationItems.length}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Required launch checks complete in {launchModeName.toLowerCase()}.
              </p>
            </div>

            <div className="mt-4 rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Mode
              </p>
              <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                {launchModeLabel}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {getLaunchModeDescription(
                  launchMode,
                  selectedAdSetCount,
                  launchWriteEnabled,
                  isLauncherReadOnly,
                  currentUserRoleLabel,
                )}
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {readinessItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-zinc-200/80 bg-white px-5 py-4 shadow-[0_12px_30px_-26px_rgba(15,23,42,0.16)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-zinc-950">
                      {item.label}
                    </p>
                    <span
                      className={[
                        'rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]',
                        item.ready
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-700',
                      ].join(' ')}
                    >
                      {item.ready ? 'Ready' : 'Needs input'}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-zinc-700">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    {item.helper}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Launch permission
              </p>
              <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                {isLauncherReadOnly
                  ? `${currentUserRoleLabel ?? 'Viewer'} access is read-only`
                  : launchWriteEnabled
                  ? 'Real launch available'
                  : 'Real launch disabled by kill switch'}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                {isLauncherReadOnly
                  ? 'This session can still inspect the launch payload, but dry-run review and real launch stay blocked until an admin or operator signs in.'
                  : launchWriteEnabled
                  ? 'Dry-run review remains available for any selection. Real launch now creates a paused Meta ad in single mode or one paused Meta ad per selected ad set in bulk mode.'
                  : 'Dry-run review remains available for any selection. The backend kill switch is blocking real Meta writes in this environment until LAUNCH_WRITE_ENABLED is turned on.'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default LauncherPage
