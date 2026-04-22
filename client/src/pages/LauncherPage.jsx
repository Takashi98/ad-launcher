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

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const inputClasses =
  'mt-2 w-full rounded-[22px] border border-zinc-200/80 bg-white px-4 py-3 text-sm text-zinc-950 outline-none transition-colors duration-200 placeholder:text-zinc-400 focus:border-zinc-950'

const textareaClasses = `${inputClasses} min-h-[140px] resize-y`

function getSelectedItem(items, itemId) {
  return items.find((item) => item.id === itemId) ?? null
}

function getReviewItem(label, value, helper, complete) {
  return {
    label,
    value,
    helper,
    complete,
  }
}

function LauncherPage() {
  const [uploadMessage, setUploadMessage] = useState('')
  const { selectedBrand } = useBrandContext()
  const { selectedCampaign } = useCampaignContext()
  const { selectedAdSets, selectedAdSetCount } = useAdSetContext()
  const {
    facebookPages,
    instagramAccounts,
    leadForms,
    formState,
    updateField,
    addCreatives,
    removeCreative,
    resetForm,
  } = useLauncherFormContext()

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

  const selectedFacebookPage = getSelectedItem(
    facebookPages,
    formState.facebookPageId,
  )
  const selectedInstagramAccount = getSelectedItem(
    instagramAccounts,
    formState.instagramAccountId,
  )
  const selectedLeadForm = getSelectedItem(leadForms, formState.leadFormId)
  const combinedDailyBudget = selectedAdSets.reduce(
    (runningTotal, adSet) => runningTotal + adSet.dailyBudget,
    0,
  )
  const adSetSummary = selectedAdSets.slice(0, 3).map((adSet) => adSet.name)
  const hasMoreAdSets = selectedAdSets.length > adSetSummary.length

  const identityComplete = Boolean(
    formState.facebookPageId &&
      formState.instagramAccountId &&
      formState.leadFormId,
  )
  const copyComplete = Boolean(
    formState.adName.trim() &&
      formState.primaryText.trim() &&
      formState.headline.trim(),
  )
  const destinationComplete = Boolean(
    formState.cta && formState.destinationUrl.trim(),
  )
  const creativeComplete = formState.creatives.length > 0

  const reviewItems = [
    getReviewItem(
      'Identity',
      selectedFacebookPage && selectedInstagramAccount && selectedLeadForm
        ? `${selectedFacebookPage.name} / ${selectedInstagramAccount.name} / ${selectedLeadForm.name}`
        : 'Choose a Page, Instagram account, and lead form',
      'Brand-mapped identity assets only',
      identityComplete,
    ),
    getReviewItem(
      'Copy',
      formState.adName.trim()
        ? `${formState.adName.trim()} / ${formState.headline.trim() || 'Headline missing'}`
        : 'Add ad name and copy fields',
      `${formState.primaryText.trim().length} chars in primary text`,
      copyComplete,
    ),
    getReviewItem(
      'CTA and destination',
      formState.destinationUrl.trim()
        ? `${ctaOptions.find((option) => option.value === formState.cta)?.label ?? 'CTA'} / ${formState.destinationUrl.trim()}`
        : 'Add CTA and destination URL',
      'Tracking stays local until launch logic exists',
      destinationComplete,
    ),
    getReviewItem(
      'Creatives',
      creativeComplete
        ? `${formState.creatives.length} local image previews ready`
        : 'Upload one or more local images',
      creativeComplete
        ? formState.creatives.map((creative) => creative.formatLabel).join(', ')
        : 'Square (1:1) and portrait (4:5) labels appear automatically when detected',
      creativeComplete,
    ),
  ]

  async function handleCreativeInputChange(event) {
    const { files } = event.target

    if (!files || files.length === 0) {
      return
    }

    const { addedCount, skippedCount } = await addCreatives(files)

    if (addedCount > 0 && skippedCount === 0) {
      setUploadMessage(
        `${addedCount} local image${addedCount === 1 ? '' : 's'} added to this launcher setup.`,
      )
    } else if (addedCount > 0 && skippedCount > 0) {
      setUploadMessage(
        `${addedCount} image${addedCount === 1 ? '' : 's'} added. ${skippedCount} unsupported file${skippedCount === 1 ? ' was' : 's were'} ignored.`,
      )
    } else {
      setUploadMessage('Only local image files are supported in this task.')
    }

    event.target.value = ''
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
              Launcher setup
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              This is the first real launcher form foundation. Operators can now
              choose identity assets, prepare copy, add CTA and destination
              details, upload local image creatives, and review the setup before
              actual launch logic exists.
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Launch status
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              Launch logic not implemented
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              This task only builds the frontend setup experience. Actual Meta
              launch behavior, validation, and API handling come in later tasks.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <LauncherSection
            eyebrow="Context summary"
            title="Current launch context"
            description="The launcher is scoped to the currently selected brand, campaign, and ad sets. These values define the asset choices and review summary below."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Current scope
                </p>
                <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                  {selectedAdSetCount} ad sets selected
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {currencyFormatter.format(combinedDailyBudget)} combined daily
                  budget across the selected ad sets.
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
                  {hasMoreAdSets ? ` +${selectedAdSets.length - adSetSummary.length} more` : ''}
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
            description="Identity assets stay brand-mapped for safety. This form only exposes mock assets already attached to the selected brand."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Asset availability
                </p>
                <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                  {facebookPages.length} Pages / {instagramAccounts.length} IG /
                  {' '}
                  {leadForms.length} forms
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  The launcher will stay strict about identity matching when
                  actual launch logic is added.
                </p>
              </div>
            }
          >
            <div className="grid gap-5 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="facebookPageId"
                  className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                >
                  Facebook Page
                </label>
                <select
                  id="facebookPageId"
                  value={formState.facebookPageId}
                  onChange={(event) =>
                    updateField('facebookPageId', event.target.value)
                  }
                  className={inputClasses}
                >
                  <option value="">Select a Page</option>
                  {facebookPages.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.name} ({page.status})
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  {selectedFacebookPage?.helperText ??
                    'Choose the Page that should own the ad identity.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="instagramAccountId"
                  className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                >
                  Instagram account
                </label>
                <select
                  id="instagramAccountId"
                  value={formState.instagramAccountId}
                  onChange={(event) =>
                    updateField('instagramAccountId', event.target.value)
                  }
                  className={inputClasses}
                >
                  <option value="">Select an Instagram account</option>
                  {instagramAccounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name} ({account.status})
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  {selectedInstagramAccount?.helperText ??
                    'Choose the Instagram account paired with this brand.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="leadFormId"
                  className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                >
                  Lead form
                </label>
                <select
                  id="leadFormId"
                  value={formState.leadFormId}
                  onChange={(event) =>
                    updateField('leadFormId', event.target.value)
                  }
                  className={inputClasses}
                >
                  <option value="">Select a lead form</option>
                  {leadForms.map((leadForm) => (
                    <option key={leadForm.id} value={leadForm.id}>
                      {leadForm.name} ({leadForm.status})
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  {selectedLeadForm?.helperText ??
                    'Choose the form that matches the campaign intent.'}
                </p>
              </div>
            </div>
          </LauncherSection>

          <LauncherSection
            eyebrow="Copy setup"
            title="Prepare the ad copy foundation"
            description="Keep the copy entry simple for operators. This task only captures local form state and review output."
          >
            <div className="grid gap-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <label
                    htmlFor="adName"
                    className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                  >
                    Ad name
                  </label>
                  <input
                    id="adName"
                    type="text"
                    value={formState.adName}
                    onChange={(event) => updateField('adName', event.target.value)}
                    className={inputClasses}
                    placeholder="Campaign variation / offer / placement"
                  />
                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    Internal operators will use this for launch clarity later.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="headline"
                    className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                  >
                    Headline
                  </label>
                  <input
                    id="headline"
                    type="text"
                    value={formState.headline}
                    onChange={(event) =>
                      updateField('headline', event.target.value)
                    }
                    className={inputClasses}
                    placeholder="Short offer-led headline"
                  />
                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    {formState.headline.trim().length} characters
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="primaryText"
                  className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                >
                  Primary text
                </label>
                <textarea
                  id="primaryText"
                  value={formState.primaryText}
                  onChange={(event) =>
                    updateField('primaryText', event.target.value)
                  }
                  className={textareaClasses}
                  placeholder="Write the body copy the operator wants to pair with the current selected ad sets."
                />
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  {formState.primaryText.trim().length} characters
                </p>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                >
                  Description (optional)
                </label>
                <textarea
                  id="description"
                  value={formState.description}
                  onChange={(event) =>
                    updateField('description', event.target.value)
                  }
                  className={`${inputClasses} min-h-[110px] resize-y`}
                  placeholder="Optional supporting description or extra context for the ad variation."
                />
              </div>
            </div>
          </LauncherSection>

          <LauncherSection
            eyebrow="CTA and destination"
            title="Configure CTA and placeholder tracking"
            description="Destination and UTM values are captured locally for review. No backend validation or launch integration is included in this task."
          >
            <div className="grid gap-5 lg:grid-cols-2">
              <div>
                <label
                  htmlFor="cta"
                  className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                >
                  CTA
                </label>
                <select
                  id="cta"
                  value={formState.cta}
                  onChange={(event) => updateField('cta', event.target.value)}
                  className={inputClasses}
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
                  className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                >
                  Destination URL
                </label>
                <input
                  id="destinationUrl"
                  type="url"
                  value={formState.destinationUrl}
                  onChange={(event) =>
                    updateField('destinationUrl', event.target.value)
                  }
                  className={inputClasses}
                  placeholder="https://brand.com/landing-page"
                />
                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Use the final page or funnel destination that should receive
                  traffic from this ad.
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
                    className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                  >
                    UTM source
                  </label>
                  <input
                    id="utmSource"
                    type="text"
                    value={formState.utmSource}
                    onChange={(event) =>
                      updateField('utmSource', event.target.value)
                    }
                    className={inputClasses}
                    placeholder="facebook"
                  />
                </div>

                <div>
                  <label
                    htmlFor="utmMedium"
                    className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                  >
                    UTM medium
                  </label>
                  <input
                    id="utmMedium"
                    type="text"
                    value={formState.utmMedium}
                    onChange={(event) =>
                      updateField('utmMedium', event.target.value)
                    }
                    className={inputClasses}
                    placeholder="paid-social"
                  />
                </div>

                <div>
                  <label
                    htmlFor="utmCampaign"
                    className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                  >
                    UTM campaign
                  </label>
                  <input
                    id="utmCampaign"
                    type="text"
                    value={formState.utmCampaign}
                    onChange={(event) =>
                      updateField('utmCampaign', event.target.value)
                    }
                    className={inputClasses}
                    placeholder="campaign-name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="utmContent"
                    className="text-[11px] uppercase tracking-[0.28em] text-zinc-500"
                  >
                    UTM content
                  </label>
                  <input
                    id="utmContent"
                    type="text"
                    value={formState.utmContent}
                    onChange={(event) =>
                      updateField('utmContent', event.target.value)
                    }
                    className={inputClasses}
                    placeholder="creative-variant"
                  />
                </div>
              </div>
            </div>
          </LauncherSection>

          <LauncherSection
            eyebrow="Creative setup"
            title="Upload local image creatives with preview"
            description="This task supports local image upload only. Images stay in the browser, previews are local, and no files are sent anywhere."
            aside={
              <div className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 p-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Local only
                </p>
                <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-950">
                  No server upload yet
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  Uploaded creatives remain local to the browser session for
                  preview and review only.
                </p>
              </div>
            }
          >
            <div className="rounded-[24px] border border-dashed border-zinc-300 bg-zinc-50/80 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-medium tracking-tight text-zinc-950">
                    Add local images
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">
                    Multiple images are supported. Format labels such as square
                    (1:1) and portrait (4:5) are inferred from the uploaded
                    image dimensions when possible.
                  </p>
                </div>

                <label className="inline-flex cursor-pointer rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800">
                  Upload images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleCreativeInputChange}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                  Local preview only
                </span>
                <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                  Image files only
                </span>
                <span className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600">
                  Multiple creatives supported
                </span>
              </div>

              {uploadMessage ? (
                <p className="mt-4 text-sm leading-6 text-zinc-600">
                  {uploadMessage}
                </p>
              ) : null}
            </div>

            {formState.creatives.length > 0 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {formState.creatives.map((creative) => (
                  <CreativePreviewCard
                    key={creative.id}
                    creative={creative}
                    onRemove={removeCreative}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-[24px] border border-zinc-200/80 bg-white p-6">
                <p className="text-base font-medium tracking-tight text-zinc-950">
                  No creatives uploaded yet
                </p>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
                  Add one or more local images to preview them here. This task
                  stops at local creative handling and review, not actual asset
                  storage or launch delivery.
                </p>
              </div>
            )}
          </LauncherSection>
        </div>

        <aside className="xl:sticky xl:top-28 xl:self-start">
          <div className="rounded-[30px] border border-zinc-200/80 bg-white/92 p-6 shadow-[0_24px_65px_-45px_rgba(15,23,42,0.35)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                  Review block
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                  Setup review
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetForm()
                  setUploadMessage('')
                }}
                className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950"
              >
                Reset form
              </button>
            </div>

            <div className="mt-6 rounded-[24px] border border-zinc-950 bg-zinc-950 p-5 text-white">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Completion
              </p>
              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {reviewItems.filter((item) => item.complete).length}/
                {reviewItems.length}
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                This reflects form readiness only. Actual launch execution is
                still disabled.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {reviewItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-zinc-200/80 bg-zinc-50 px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-zinc-950">
                      {item.label}
                    </p>
                    <span
                      className={[
                        'rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em]',
                        item.complete
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-700',
                      ].join(' ')}
                    >
                      {item.complete ? 'Ready' : 'Needs input'}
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
                Local summary
              </p>
              <div className="mt-4 space-y-3 text-sm leading-6 text-zinc-600">
                <p>
                  <span className="font-medium text-zinc-950">Ad name:</span>{' '}
                  {formState.adName.trim() || 'Not added'}
                </p>
                <p>
                  <span className="font-medium text-zinc-950">CTA:</span>{' '}
                  {ctaOptions.find((option) => option.value === formState.cta)
                    ?.label ?? 'Not set'}
                </p>
                <p>
                  <span className="font-medium text-zinc-950">Destination:</span>{' '}
                  {formState.destinationUrl.trim() || 'Not added'}
                </p>
                <p>
                  <span className="font-medium text-zinc-950">UTM:</span>{' '}
                  {[formState.utmSource, formState.utmMedium, formState.utmCampaign]
                    .filter(Boolean)
                    .join(' / ') || 'Placeholder values not set'}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-[24px] border border-zinc-200 bg-white p-5">
              <p className="text-base font-medium tracking-tight text-zinc-950">
                Launch action placeholder
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Actual ad launch logic, Meta payload generation, validation, and
                backend handling are intentionally out of scope for this task.
              </p>
              <button
                type="button"
                disabled
                className="mt-5 inline-flex w-full cursor-not-allowed items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-400"
              >
                Launch disabled in Task 005
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default LauncherPage
