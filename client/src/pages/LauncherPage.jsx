import { useState } from 'react'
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
import LauncherSection from '../components/LauncherSection.jsx'
import CreativePreviewCard from '../components/CreativePreviewCard.jsx'
import LaunchValidationSummary from '../components/LaunchValidationSummary.jsx'
import LaunchSubmissionState from '../components/LaunchSubmissionState.jsx'
import { submitLauncherReview } from '../services/mock-contract-api.js'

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

function getLaunchModeDescription(launchMode, selectedAdSetCount) {
  if (launchMode === 'single') {
    return 'One selected ad set will receive this ad setup in the simulated launch flow.'
  }

  return `${selectedAdSetCount} selected ad sets will receive the same ad setup in the simulated bulk flow.`
}

function getReadinessItem(label, value, helper, ready) {
  return {
    label,
    value,
    helper,
    ready,
  }
}

function buildSubmissionError(error, validationByField) {
  const backendValidationErrors = Array.isArray(error?.details?.fields)
    ? error.details.fields.map((item) => ({
        field: item.field,
        label: validationByField[item.field]?.label ?? item.field,
        message: item.message,
      }))
    : []

  return {
    code: error?.code ?? 'REQUEST_ERROR',
    message: error?.message ?? 'The backend launcher review request failed.',
    validationErrors: backendValidationErrors,
  }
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
  const [creativeUploadState, setCreativeUploadState] = useState({
    status: 'idle',
    message: '',
    errors: [],
  })
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [submissionState, setSubmissionState] = useState({
    status: 'idle',
    result: null,
    error: null,
  })
  const {
    brandsError,
    brandsStatus,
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
  const isUploadingCreatives = creativeUploadState.status === 'uploading'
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
    setSubmissionState({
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

    setSubmitAttempted(true)

    if (!isLaunchReady) {
      setSubmissionState({
        status: 'blocked',
        result: null,
        error: null,
      })
      return
    }

    setSubmissionState({
      status: 'submitting',
      result: null,
      error: null,
    })

    try {
      const review = await submitLauncherReview(launchPayloadPreview)

      setSubmissionState({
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
        status: 'error',
        result: null,
        error: buildSubmissionError(error, validationByField),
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
              Launch review and dry run
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              The launcher now validates required fields, distinguishes single
              and bulk launch modes, and can send the dry-run review payload to
              the backend review endpoint without touching Meta.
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
              {getLaunchModeDescription(launchMode, selectedAdSetCount)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <LauncherSection
            eyebrow="Context summary"
            title="Current launch context"
            description="The launcher is scoped to the currently selected brand, campaign, and ad sets. These values define the review payload and simulated launch mode."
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
            description="Copy is still local-only, but the launcher now validates the required ad name, primary text, and headline before any simulated submit can succeed."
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
            description="Destination and UTM values are captured locally for review. The dry-run submit validates CTA and destination URL before allowing the simulated launch."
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
                    Structured local foundation only. This will connect to real
                    launch payload rules in a later task.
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
                  metadata. Real Meta launch is still not implemented.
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
                  and preview the returned asset metadata here. Real Meta launch
                  delivery still comes in a later task.
                </p>
              </div>
            )}
          </LauncherSection>

          <LauncherSection
            eyebrow="Final launch review"
            title="Review the launch payload and simulate submission"
            description="This final review layer makes missing inputs obvious, shows the backend request contract, and sends the dry-run review payload to the backend review endpoint without any real Meta launch."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Launch mode
                </p>
                <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                  {launchModeLabel}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {getLaunchModeDescription(launchMode, selectedAdSetCount)}
                </p>
              </div>
            }
          >
            <div className="space-y-6">
              <LaunchValidationSummary
                isLaunchReady={isLaunchReady}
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
                    {selectedAdSetCount === 1 ? '' : 's'} in {launchModeLabel.toLowerCase()}.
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
                        Backend review request payload based on the current
                        launcher form state.
                      </p>
                    </div>

                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300">
                      Dry run only
                    </span>
                  </div>

                  <pre className="mt-5 max-h-[420px] overflow-auto rounded-[22px] border border-white/10 bg-black/20 p-4 text-[11px] leading-6 text-zinc-100">
                    {payloadPreviewText}
                  </pre>
                </div>

                <div className="space-y-4">
                  <LaunchSubmissionState
                    status={submissionState.status}
                    launchModeLabel={launchModeLabel}
                    validationErrors={validationErrors}
                    submissionError={submissionState.error}
                    result={submissionState.result}
                  />

                  <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5 shadow-[0_14px_34px_-28px_rgba(15,23,42,0.16)]">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Backend review
                    </p>
                    <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                      {isLaunchReady
                        ? 'Ready for backend dry-run review'
                        : 'Blocked until required fields are complete'}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      The button below never performs a real Meta launch. It
                      validates the form locally, then sends the dry-run review
                      request to the backend review endpoint.
                    </p>

                    <button
                      type="button"
                      onClick={handleSimulatedSubmit}
                      disabled={isSubmitting || isUploadingCreatives}
                      className={[
                        'mt-5 inline-flex w-full items-center justify-center rounded-full border px-4 py-3 text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400',
                        isLaunchReady
                          ? 'border-zinc-950 bg-zinc-950 text-white hover:bg-zinc-800'
                          : 'border-amber-500 bg-amber-500 text-white hover:bg-amber-600',
                      ].join(' ')}
                    >
                      {isSubmitting
                        ? 'Sending backend review...'
                        : isUploadingCreatives
                          ? 'Finish creative uploads first'
                        : `Run ${launchMode === 'single' ? 'single' : 'bulk'} dry-run review`}
                    </button>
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
                Required launch checks complete in {launchModeLabel.toLowerCase()}.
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
                {getLaunchModeDescription(launchMode, selectedAdSetCount)}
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
                Meta connection
              </p>
              <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                Real launch still disabled
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                The launcher now talks to the backend review endpoint, but
                real Meta launch execution and persistence still come in a later
                task.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default LauncherPage
