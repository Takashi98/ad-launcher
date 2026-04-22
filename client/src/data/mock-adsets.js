export const mockAdSets = [
  {
    id: 'ns-evergreen-broad-mobile',
    brandId: 'northstar-health',
    campaignId: 'northstar-evergreen-consults',
    name: 'Broad Mobile Prospecting',
    status: 'active',
    audienceLabel: 'Broad 25-54',
    optimizationLabel: 'Highest volume leads',
    placementsLabel: 'Feeds + Reels',
    dailyBudget: 220,
    description:
      'Primary cold audience ad set focused on broad reach and mobile-first lead capture.',
  },
  {
    id: 'ns-evergreen-lookalike',
    brandId: 'northstar-health',
    campaignId: 'northstar-evergreen-consults',
    name: 'Lookalike Lead Intent',
    status: 'active',
    audienceLabel: 'Lead lookalike',
    optimizationLabel: 'Qualified consult leads',
    placementsLabel: 'Advantage+ placements',
    dailyBudget: 180,
    description:
      'Lookalike audience layer built from recent consult submitters and high-intent quiz completions.',
  },
  {
    id: 'ns-evergreen-interest-stack',
    brandId: 'northstar-health',
    campaignId: 'northstar-evergreen-consults',
    name: 'Health Interest Stack',
    status: 'inactive',
    audienceLabel: 'Layered interests',
    optimizationLabel: 'Exploratory lead quality',
    placementsLabel: 'Feeds only',
    dailyBudget: 90,
    description:
      'Paused interest stack reserved for additional testing when the evergreen offer needs more scale.',
  },
  {
    id: 'ns-retargeting-site-visitors',
    brandId: 'northstar-health',
    campaignId: 'northstar-retargeting-follow-up',
    name: 'Site Visitors 30 Days',
    status: 'active',
    audienceLabel: 'Warm website visitors',
    optimizationLabel: 'Recovered consult leads',
    placementsLabel: 'Feeds + Stories',
    dailyBudget: 140,
    description:
      'Warm audience retargeting focused on visitors who did not complete the lead form on first touch.',
  },
  {
    id: 'ns-retargeting-video-viewers',
    brandId: 'northstar-health',
    campaignId: 'northstar-retargeting-follow-up',
    name: 'Video Viewers Retargeting',
    status: 'active',
    audienceLabel: '50% video viewers',
    optimizationLabel: 'Warm lead recovery',
    placementsLabel: 'Reels + Stories',
    dailyBudget: 115,
    description:
      'Retargeting layer built for warm audiences already engaged with educational and consult-focused video creative.',
  },
  {
    id: 'ns-quiz-broad',
    brandId: 'northstar-health',
    campaignId: 'northstar-quiz-leads',
    name: 'Quiz Broad Audience',
    status: 'active',
    audienceLabel: 'Broad quiz intent',
    optimizationLabel: 'High intent lead qualification',
    placementsLabel: 'Advantage+ placements',
    dailyBudget: 160,
    description:
      'Lead qualification ad set driving quiz completions from broad prospecting audiences.',
  },
  {
    id: 'ns-quiz-lookalike',
    brandId: 'northstar-health',
    campaignId: 'northstar-quiz-leads',
    name: 'Quiz Lookalike Refinement',
    status: 'active',
    audienceLabel: 'Quiz completion lookalike',
    optimizationLabel: 'Lead quality testing',
    placementsLabel: 'Feeds + Reels',
    dailyBudget: 130,
    description:
      'Lookalike-based quiz traffic intended to improve downstream consult quality for the Northstar pipeline.',
  },
  {
    id: 'haven-makeover-broad',
    brandId: 'haven-smiles',
    campaignId: 'haven-smiles-makeover',
    name: 'Smile Makeover Broad',
    status: 'active',
    audienceLabel: 'Broad local adults',
    optimizationLabel: 'Consult bookings',
    placementsLabel: 'Feeds + Stories',
    dailyBudget: 240,
    description:
      'Core local prospecting ad set for cosmetic treatment consultations with broad targeting.',
  },
  {
    id: 'haven-makeover-interest',
    brandId: 'haven-smiles',
    campaignId: 'haven-smiles-makeover',
    name: 'Cosmetic Interest Layer',
    status: 'active',
    audienceLabel: 'Cosmetic treatment interests',
    optimizationLabel: 'Booked consult intent',
    placementsLabel: 'Feeds only',
    dailyBudget: 170,
    description:
      'Interest-based audience layer designed to support cosmetic makeover consult volume.',
  },
  {
    id: 'haven-makeover-past-engagers',
    brandId: 'haven-smiles',
    campaignId: 'haven-smiles-makeover',
    name: 'Past Engagers Retargeting',
    status: 'inactive',
    audienceLabel: 'Past page engagers',
    optimizationLabel: 'Reactivated consult intent',
    placementsLabel: 'Stories + Reels',
    dailyBudget: 80,
    description:
      'Paused retargeting audience reserved for promotional pushes around premium makeover offers.',
  },
  {
    id: 'haven-implants-local',
    brandId: 'haven-smiles',
    campaignId: 'haven-smiles-implants',
    name: 'Implant Local Radius',
    status: 'active',
    audienceLabel: 'Local service radius',
    optimizationLabel: 'Qualified consult leads',
    placementsLabel: 'Feeds + Marketplace',
    dailyBudget: 210,
    description:
      'Geography-led implant prospecting ad set with tighter local targeting for qualified consult volume.',
  },
  {
    id: 'haven-implants-retargeting',
    brandId: 'haven-smiles',
    campaignId: 'haven-smiles-implants',
    name: 'Implant Warm Follow-Up',
    status: 'active',
    audienceLabel: 'Warm implant visitors',
    optimizationLabel: 'Recovered consults',
    placementsLabel: 'Feeds + Stories',
    dailyBudget: 135,
    description:
      'Warm implant audience set used to recover high-value prospects who visited without submitting.',
  },
  {
    id: 'riverstone-pi-broad',
    brandId: 'riverstone-legal',
    campaignId: 'riverstone-personal-injury',
    name: 'Personal Injury Broad Intake',
    status: 'active',
    audienceLabel: 'Broad legal intent',
    optimizationLabel: 'Case intake volume',
    placementsLabel: 'Feeds + Stories',
    dailyBudget: 260,
    description:
      'Primary intake audience designed to maximize case review volume within the Riverstone market.',
  },
  {
    id: 'riverstone-pi-lookalike',
    brandId: 'riverstone-legal',
    campaignId: 'riverstone-personal-injury',
    name: 'Qualified Case Lookalike',
    status: 'active',
    audienceLabel: 'Qualified case lookalike',
    optimizationLabel: 'Higher quality intake',
    placementsLabel: 'Advantage+ placements',
    dailyBudget: 190,
    description:
      'Lookalike ad set tuned toward higher-intent case submissions for personal injury campaigns.',
  },
  {
    id: 'riverstone-workers-radius',
    brandId: 'riverstone-legal',
    campaignId: 'riverstone-workers-comp',
    name: 'Workers Comp Local Radius',
    status: 'active',
    audienceLabel: 'Local radius',
    optimizationLabel: 'Qualified case leads',
    placementsLabel: 'Feeds + Reels',
    dailyBudget: 175,
    description:
      'Local prospecting ad set targeting workers compensation prospects within the core service area.',
  },
  {
    id: 'riverstone-workers-engagers',
    brandId: 'riverstone-legal',
    campaignId: 'riverstone-workers-comp',
    name: 'Workers Comp Warm Engagers',
    status: 'active',
    audienceLabel: 'Warm legal engagers',
    optimizationLabel: 'Recovered case intent',
    placementsLabel: 'Feeds only',
    dailyBudget: 120,
    description:
      'Warm-audience follow-up for previous legal-content engagers with workers comp interest.',
  },
  {
    id: 'luma-vip-broad',
    brandId: 'luma-aesthetics',
    campaignId: 'luma-vip-offer',
    name: 'VIP Offer Broad Prospecting',
    status: 'active',
    audienceLabel: 'Broad women 25-54',
    optimizationLabel: 'Consult bookings',
    placementsLabel: 'Advantage+ placements',
    dailyBudget: 280,
    description:
      'Primary prospecting set for Luma VIP consultations with broad targeting and premium creative rotation.',
  },
  {
    id: 'luma-vip-lookalike',
    brandId: 'luma-aesthetics',
    campaignId: 'luma-vip-offer',
    name: 'VIP Offer Lookalike',
    status: 'active',
    audienceLabel: 'Booked consult lookalike',
    optimizationLabel: 'Higher intent bookings',
    placementsLabel: 'Feeds + Reels',
    dailyBudget: 210,
    description:
      'Lookalike-led ad set designed to improve booking efficiency for the VIP offer campaign.',
  },
  {
    id: 'luma-vip-warm',
    brandId: 'luma-aesthetics',
    campaignId: 'luma-vip-offer',
    name: 'VIP Warm Recovery',
    status: 'inactive',
    audienceLabel: 'Warm offer visitors',
    optimizationLabel: 'Recovered consults',
    placementsLabel: 'Stories + Reels',
    dailyBudget: 95,
    description:
      'Paused recovery layer reserved for future offer pushes and retargeting expansions.',
  },
  {
    id: 'luma-retargeting-site',
    brandId: 'luma-aesthetics',
    campaignId: 'luma-consult-retargeting',
    name: 'Consult Site Visitors',
    status: 'active',
    audienceLabel: 'Warm website visitors',
    optimizationLabel: 'Recovered bookings',
    placementsLabel: 'Feeds + Stories',
    dailyBudget: 150,
    description:
      'Warm retargeting ad set focused on recovering consultation traffic that did not convert initially.',
  },
  {
    id: 'luma-retargeting-ig-engagers',
    brandId: 'luma-aesthetics',
    campaignId: 'luma-consult-retargeting',
    name: 'Instagram Engagers Follow-Up',
    status: 'active',
    audienceLabel: 'IG engagers',
    optimizationLabel: 'Booking recovery',
    placementsLabel: 'Reels + Stories',
    dailyBudget: 125,
    description:
      'Instagram-engager retargeting layer built to turn social engagement into consultation demand.',
  },
  {
    id: 'luma-planner-broad',
    brandId: 'luma-aesthetics',
    campaignId: 'luma-treatment-planner',
    name: 'Treatment Planner Broad',
    status: 'active',
    audienceLabel: 'Broad treatment intent',
    optimizationLabel: 'Planner leads',
    placementsLabel: 'Feeds + Reels',
    dailyBudget: 165,
    description:
      'Lead qualification ad set for treatment planner submissions with broad audience expansion.',
  },
  {
    id: 'luma-planner-high-intent',
    brandId: 'luma-aesthetics',
    campaignId: 'luma-treatment-planner',
    name: 'High Intent Planner Layer',
    status: 'active',
    audienceLabel: 'High intent engagers',
    optimizationLabel: 'Qualified planner leads',
    placementsLabel: 'Feeds only',
    dailyBudget: 140,
    description:
      'Higher-intent layer for the treatment planner flow with tighter audience qualification.',
  },
]

export function getAdSetById(adSetId) {
  return mockAdSets.find((adSet) => adSet.id === adSetId) ?? null
}

export function isAdSetSelectable(adSet) {
  return adSet?.status === 'active'
}

export function getAdSetsForCampaign(brandId, campaignId) {
  return mockAdSets
    .filter(
      (adSet) => adSet.brandId === brandId && adSet.campaignId === campaignId,
    )
    .sort((left, right) => {
      if (left.status === right.status) {
        return left.name.localeCompare(right.name)
      }

      return left.status === 'active' ? -1 : 1
    })
}
