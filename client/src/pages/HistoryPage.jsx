import { useBrandContext } from '../app/brand-context.jsx'
import BrandRequiredState from '../components/BrandRequiredState.jsx'
import PagePlaceholder from '../components/PagePlaceholder.jsx'

function HistoryPage() {
  const { selectedBrand } = useBrandContext()

  if (!selectedBrand) {
    return (
      <BrandRequiredState
        pageLabel="History"
        description="Choose a brand first before reviewing launch history. Logs and operator traceability need to resolve against the correct brand context."
        items={[
          {
            eyebrow: 'Safety',
            title: 'Correct audit context',
            description:
              'History should be filtered through the chosen brand so operators do not confuse launch results across accounts.',
          },
          {
            eyebrow: 'Future data',
            title: 'Brand-aware launch logs',
            description:
              'This route will later surface launch results, statuses, and timestamps tied to the selected brand.',
          },
          {
            eyebrow: 'Next step',
            title: 'Select brand in Brands',
            description:
              'Pick the working brand first, then return here to review the correct audit trail when history is added.',
          },
        ]}
      />
    )
  }

  const metrics = [
    {
      label: 'Brand context',
      value: selectedBrand.name,
      caption: 'Future logs on this route will be scoped to the selected brand only.',
    },
    {
      label: 'Ad account',
      value: selectedBrand.adAccountName,
      caption: selectedBrand.adAccountId,
    },
    {
      label: 'Operational scope',
      value: `${selectedBrand.activeCampaigns} campaign contexts`,
      caption:
        'Current count based on the backend-connected brand context until real history is connected.',
    },
  ]

  const panels = [
    {
      eyebrow: 'Selected brand',
      title: 'History will resolve to this working context',
      description: `When launch logs are introduced, this page will answer what happened for ${selectedBrand.name} without crossing into other brands.`,
    },
    {
      eyebrow: 'Planned use',
      title: 'Result and error review',
      description:
        'Operators will eventually review success, failure, and partial result details without returning to external systems.',
    },
    {
      eyebrow: 'Future support',
      title: 'Audit-friendly activity trail',
      description:
        'The page will help answer what launched, who triggered it, and what happened afterward in a single consistent view.',
    },
    {
      eyebrow: 'Current foundation',
      title: 'Brand-dependent placeholder',
      description:
        'Task 002 ensures this route stays locked behind a selected brand before any logging features are added.',
    },
  ]

  const nextItems = [
    `launch log table for ${selectedBrand.name}`,
    'error visibility for failed or partial launches',
    'operator traceability and audit-friendly details',
  ]

  return (
    <PagePlaceholder
      eyebrow={`${selectedBrand.name} context`}
      title="History"
      description={`The history area now depends on the selected brand context. When launch logs are added, this route will surface outcomes for ${selectedBrand.name} in the correct account context.`}
      metrics={metrics}
      panels={panels}
      nextItems={nextItems}
    />
  )
}

export default HistoryPage
