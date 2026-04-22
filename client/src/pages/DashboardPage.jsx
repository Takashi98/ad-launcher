import PagePlaceholder from '../components/PagePlaceholder.jsx'

const metrics = [
  {
    label: 'Screen role',
    value: 'Operations overview',
    caption: 'This page will become the high-signal entry point for campaign health and launch readiness.',
  },
  {
    label: 'Data status',
    value: 'No live data yet',
    caption: 'Task 001 only establishes the routed shell and visual system for future product work.',
  },
  {
    label: 'Operator outcome',
    value: 'Faster orientation',
    caption: 'Operators should be able to understand account status before opening brands or launch flows.',
  },
]

const panels = [
  {
    eyebrow: 'Coming here',
    title: 'Campaign health snapshot',
    description:
      'Recent spend, delivery, and performance indicators will sit here so the team can quickly spot active opportunities or issues.',
  },
  {
    eyebrow: 'Planned use',
    title: 'Launch activity overview',
    description:
      'Recent launch attempts, success counts, and operational alerts will eventually help the team track what changed most recently.',
  },
  {
    eyebrow: 'Future support',
    title: 'Brand context handoff',
    description:
      'This area will help operators move from a top-level view into brand-specific campaigns and launcher workflows without confusion.',
  },
  {
    eyebrow: 'Current foundation',
    title: 'Visual system locked in',
    description:
      'The spacing, card language, borders, and navigation behavior here define the base UI pattern for the rest of the app.',
  },
]

const nextItems = [
  'brand-aware campaign and performance summaries',
  'recent launch activity and error visibility',
  'clear handoff into brand selection and launcher workflows',
]

function DashboardPage() {
  return (
    <PagePlaceholder
      eyebrow="Overview"
      title="Dashboard"
      description="The dashboard will become the operational overview for internal users. It is reserved for cross-brand visibility, recent performance signals, and launch awareness once live data is connected."
      metrics={metrics}
      panels={panels}
      nextItems={nextItems}
    />
  )
}

export default DashboardPage
