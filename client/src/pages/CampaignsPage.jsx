import { Link } from 'react-router-dom'
import { useBrandContext } from '../app/brand-context.jsx'
import { useCampaignContext } from '../app/campaign-context.jsx'
import { useAdSetContext } from '../app/adset-context.jsx'
import BrandRequiredState from '../components/BrandRequiredState.jsx'
import CampaignCard from '../components/CampaignCard.jsx'
import PerformanceSummaryCard from '../components/PerformanceSummaryCard.jsx'
import AdSetCard from '../components/AdSetCard.jsx'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const cplFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
})

const numberFormatter = new Intl.NumberFormat('en-US')

function CampaignsPage() {
  const { selectedBrand } = useBrandContext()
  const {
    brandCampaigns,
    brandPerformanceSummary,
    selectedCampaign,
    selectCampaign,
    clearSelectedCampaign,
  } = useCampaignContext()
  const {
    campaignAdSets,
    selectedAdSets,
    selectedAdSetCount,
    toggleAdSetSelection,
    clearSelectedAdSets,
  } = useAdSetContext()

  if (!selectedBrand) {
    return (
      <BrandRequiredState
        pageLabel="Campaigns"
        description="Choose a brand first before reviewing active campaigns or recent performance. This keeps campaign discovery tied to the correct ad account context."
        items={[
          {
            eyebrow: 'Safety',
            title: 'Correct account first',
            description:
              'Campaign review should start from a known brand and ad account so later launch actions stay aligned.',
          },
          {
            eyebrow: 'Future data',
            title: 'Campaign and ad-set flow',
            description:
              'This page now becomes the frontend browser for both brand campaigns and the ad sets inside the selected campaign.',
          },
          {
            eyebrow: 'Next step',
            title: 'Choose brand in Brands',
            description:
              'Use the Brands page to establish context, then return here to inspect brand-specific campaigns and ad sets.',
          },
        ]}
      />
    )
  }

  const performanceCards = [
    {
      label: 'Last 3 days spend',
      value: currencyFormatter.format(brandPerformanceSummary.last3Days.spend),
      caption: `Aggregate spend across ${brandPerformanceSummary.campaignCount} mock campaigns for ${selectedBrand.name}.`,
      inverted: true,
    },
    {
      label: 'Last 3 days leads',
      value: numberFormatter.format(brandPerformanceSummary.last3Days.leads),
      caption:
        'Combined lead volume from the brand campaign set over the last 3 days.',
    },
    {
      label: 'Blended CPL',
      value: cplFormatter.format(brandPerformanceSummary.last3Days.cpl),
      caption:
        'Total spend divided by total leads across the selected brand campaign list.',
    },
    {
      label: 'Active campaigns',
      value: numberFormatter.format(brandPerformanceSummary.activeCampaignCount),
      caption: `${brandPerformanceSummary.inactiveCampaignCount} inactive campaigns remain visible for context.`,
    },
  ]

  const selectedAdSetBudget = selectedAdSets.reduce(
    (runningTotal, adSet) => runningTotal + adSet.dailyBudget,
    0,
  )

  return (
    <section className="flex flex-col gap-6">
      <div className="overflow-hidden rounded-[30px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
              {selectedBrand.name} campaign context
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Campaigns
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
              This page shows the selected brand&apos;s campaigns and, once a
              campaign is chosen, the ad sets available inside that campaign.
              The next launcher step now depends on brand, campaign, and one or
              more selected ad sets.
            </p>
          </div>

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
              Current campaign
            </p>
            <p className="mt-3 text-lg font-medium tracking-tight">
              {selectedCampaign ? selectedCampaign.name : 'No campaign selected'}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
              {selectedCampaign
                ? `${selectedAdSetCount} ad sets selected for this campaign.`
                : 'Select one active campaign from the list below to unlock ad-set selection.'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {performanceCards.map((card) => (
            <PerformanceSummaryCard
              key={card.label}
              label={card.label}
              value={card.value}
              caption={card.caption}
              inverted={card.inverted}
            />
          ))}
        </div>
      </div>

      {brandCampaigns.length === 0 ? (
        <div className="rounded-[30px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)] sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
            No campaigns mapped
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
            No campaigns are available for {selectedBrand.name} yet
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600">
            This brand has no mock campaigns in the current frontend dataset, so
            there is nothing to select yet. You can switch brands now or add
            more mock campaigns in a future task.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/brands"
              className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
            >
              Change brand
            </Link>
            <button
              type="button"
              onClick={clearSelectedCampaign}
              className="inline-flex rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950"
            >
              Clear campaign selection
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
            <div className="grid gap-4">
              {brandCampaigns.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  isSelected={selectedCampaign?.id === campaign.id}
                  onSelect={selectCampaign}
                />
              ))}
            </div>

            <aside className="rounded-[28px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]">
              <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                Selected campaign
              </p>

              {selectedCampaign ? (
                <>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                    {selectedCampaign.name}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-zinc-600">
                    {selectedCampaign.description}
                  </p>

                  <div className="mt-6 space-y-3">
                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        Objective and status
                      </p>
                      <p className="mt-2 text-sm font-medium text-zinc-950">
                        {selectedCampaign.objectiveLabel}
                      </p>
                      <p className="mt-1 text-sm text-zinc-600">
                        {selectedCampaign.status}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        Ad account
                      </p>
                      <p className="mt-2 text-sm font-medium text-zinc-950">
                        {selectedCampaign.adAccountLabel}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                    <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        Spend
                      </p>
                      <p className="mt-2 text-sm font-medium text-zinc-950">
                        {currencyFormatter.format(
                          selectedCampaign.last3Days.spend,
                        )}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">Last 3 days</p>
                    </div>
                    <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        Leads
                      </p>
                      <p className="mt-2 text-sm font-medium text-zinc-950">
                        {numberFormatter.format(
                          selectedCampaign.last3Days.leads,
                        )}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">Last 3 days</p>
                    </div>
                    <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        CPL
                      </p>
                      <p className="mt-2 text-sm font-medium text-zinc-950">
                        {cplFormatter.format(selectedCampaign.last3Days.cpl)}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">Last 3 days</p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {selectedAdSetCount > 0 ? (
                      <Link
                        to="/launcher"
                        className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
                      >
                        Open launcher
                      </Link>
                    ) : (
                      <span className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-600">
                        Select ad sets below
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={clearSelectedCampaign}
                      className="inline-flex rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950"
                    >
                      Clear campaign
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                    No campaign selected yet
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-zinc-600">
                    Pick one active campaign from the list to lock Launcher to a
                    specific campaign context. The selection is stored locally
                    per brand and will restore on refresh when still valid.
                  </p>

                  <div className="mt-6 space-y-3">
                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        Brand-safe storage
                      </p>
                      <p className="mt-2 text-sm leading-6 text-zinc-600">
                        Each brand keeps its own stored campaign selection so
                        switching brands does not carry the wrong campaign into
                        the next workflow.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                      <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                        Ad-set dependency
                      </p>
                      <p className="mt-2 text-sm leading-6 text-zinc-600">
                        Once a campaign is chosen, this page unlocks multi-select
                        ad-set selection for the next launcher step.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </aside>
          </div>

          {selectedCampaign ? (
            <div
              id="ad-set-selection"
              className="rounded-[30px] border border-zinc-200/80 bg-white/88 p-6 shadow-[0_32px_80px_-52px_rgba(15,23,42,0.35)] sm:p-8"
            >
              <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                <div className="max-w-3xl">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">
                    {selectedCampaign.name} ad-set context
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
                    Ad Sets
                  </h2>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 sm:text-base">
                    Choose one or more ad sets inside the selected campaign. The
                    selection is stored per brand and campaign, so it restores on
                    refresh only when the current context is still valid.
                  </p>
                </div>

                <div className="rounded-[28px] border border-zinc-200 bg-zinc-950 px-5 py-4 text-zinc-100 shadow-[0_26px_60px_-44px_rgba(15,23,42,0.7)]">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    Current ad-set selection
                  </p>
                  <p className="mt-3 text-lg font-medium tracking-tight">
                    {selectedAdSetCount > 0
                      ? `${selectedAdSetCount} ad sets selected`
                      : 'No ad sets selected'}
                  </p>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
                    {selectedAdSetCount > 0
                      ? 'Launcher can now move to the next placeholder step.'
                      : 'Pick one or more active ad sets below to continue.'}
                  </p>
                </div>
              </div>

              {campaignAdSets.length === 0 ? (
                <div className="mt-8 rounded-[28px] border border-zinc-200/80 bg-zinc-50 p-6">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                    No ad sets mapped
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                    No ad sets are available for {selectedCampaign.name}
                  </h3>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600">
                    This campaign has no mock ad sets in the current frontend
                    dataset. Select another campaign or extend the dataset in a
                    later task.
                  </p>
                </div>
              ) : (
                <div className="mt-8 grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
                  <div className="grid gap-4">
                    {campaignAdSets.map((adSet) => (
                      <AdSetCard
                        key={adSet.id}
                        adSet={adSet}
                        isSelected={selectedAdSets.some(
                          (selectedAdSet) => selectedAdSet.id === adSet.id,
                        )}
                        onToggle={toggleAdSetSelection}
                      />
                    ))}
                  </div>

                  <aside className="rounded-[28px] border border-zinc-200/80 bg-white p-6 shadow-[0_20px_55px_-42px_rgba(15,23,42,0.35)]">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                      Selected ad sets
                    </p>

                    {selectedAdSetCount > 0 ? (
                      <>
                        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                          {selectedAdSetCount} ad sets ready
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-zinc-600">
                          The next launcher step will carry these ad sets forward
                          into ad asset and copy setup.
                        </p>

                        <div className="mt-6 space-y-3">
                          {selectedAdSets.map((adSet) => (
                            <div
                              key={adSet.id}
                              className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3"
                            >
                              <p className="text-sm font-medium text-zinc-950">
                                {adSet.name}
                              </p>
                              <p className="mt-1 text-sm text-zinc-600">
                                {adSet.optimizationLabel}
                              </p>
                              <p className="mt-1 text-xs text-zinc-500">
                                {currencyFormatter.format(adSet.dailyBudget)} daily budget
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                          <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3">
                            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                              Combined daily budget
                            </p>
                            <p className="mt-2 text-sm font-medium text-zinc-950">
                              {currencyFormatter.format(selectedAdSetBudget)}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-3">
                            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                              Stored selection
                            </p>
                            <p className="mt-2 text-sm font-medium text-zinc-950">
                              Brand-safe and campaign-safe
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2">
                          <Link
                            to="/launcher"
                            className="inline-flex rounded-full border border-zinc-950 bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-zinc-800"
                          >
                            Open launcher
                          </Link>
                          <button
                            type="button"
                            onClick={clearSelectedAdSets}
                            className="inline-flex rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors duration-200 hover:border-zinc-300 hover:text-zinc-950"
                          >
                            Clear ad sets
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-950">
                          No ad sets selected yet
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-zinc-600">
                          Pick one or more active ad sets from the list to
                          continue. Inactive ad sets remain visible for context,
                          but they cannot be selected.
                        </p>

                        <div className="mt-6 space-y-3">
                          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                              Multi-select
                            </p>
                            <p className="mt-2 text-sm leading-6 text-zinc-600">
                              You can select one or more ad sets for later single
                              or bulk ad setup flows.
                            </p>
                          </div>

                          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 px-4 py-3">
                            <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">
                              Current persistence
                            </p>
                            <p className="mt-2 text-sm leading-6 text-zinc-600">
                              This selection is stored locally by both brand and
                              campaign, so it only restores when the current
                              context still matches.
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </aside>
                </div>
              )}
            </div>
          ) : null}
        </>
      )}
    </section>
  )
}

export default CampaignsPage
