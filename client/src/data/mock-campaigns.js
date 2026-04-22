export const mockCampaigns = [
  {
    id: 'northstar-evergreen-consults',
    brandId: 'northstar-health',
    name: 'Evergreen Consult Requests',
    status: 'active',
    objectiveLabel: 'Lead generation',
    adAccountLabel: 'Northstar Health Lead Gen',
    last3Days: {
      spend: 1840,
      leads: 32,
      cpl: 57.5,
    },
    description:
      'Primary evergreen campaign driving consult request volume from cold audiences.',
  },
  {
    id: 'northstar-retargeting-follow-up',
    brandId: 'northstar-health',
    name: 'Retargeting Follow-Up',
    status: 'active',
    objectiveLabel: 'Conversion leads',
    adAccountLabel: 'Northstar Health Lead Gen',
    last3Days: {
      spend: 1260,
      leads: 24,
      cpl: 52.5,
    },
    description:
      'Warm-audience campaign focused on recapturing abandoned consult and quiz traffic.',
  },
  {
    id: 'northstar-newsletter-boost',
    brandId: 'northstar-health',
    name: 'Newsletter Lead Booster',
    status: 'inactive',
    objectiveLabel: 'List growth',
    adAccountLabel: 'Northstar Health Lead Gen',
    last3Days: {
      spend: 340,
      leads: 5,
      cpl: 68,
    },
    description:
      'Secondary nurture campaign kept offline while the core consult flow takes priority.',
  },
  {
    id: 'northstar-quiz-leads',
    brandId: 'northstar-health',
    name: 'High Intent Quiz Leads',
    status: 'active',
    objectiveLabel: 'Lead qualification',
    adAccountLabel: 'Northstar Health Lead Gen',
    last3Days: {
      spend: 980,
      leads: 18,
      cpl: 54.4,
    },
    description:
      'Qualification-first campaign built to improve downstream consult quality from paid traffic.',
  },
  {
    id: 'haven-smiles-makeover',
    brandId: 'haven-smiles',
    name: 'Smile Makeover Leads',
    status: 'active',
    objectiveLabel: 'Booked consults',
    adAccountLabel: 'Haven Smiles Main',
    last3Days: {
      spend: 1425,
      leads: 19,
      cpl: 75,
    },
    description:
      'Core offer campaign driving high-intent makeover consultations for premium treatments.',
  },
  {
    id: 'haven-smiles-implants',
    brandId: 'haven-smiles',
    name: 'Implant Consult Pipeline',
    status: 'active',
    objectiveLabel: 'Qualified leads',
    adAccountLabel: 'Haven Smiles Main',
    last3Days: {
      spend: 1190,
      leads: 14,
      cpl: 85,
    },
    description:
      'Procedure-specific campaign targeting implant prospects with consult-focused messaging.',
  },
  {
    id: 'haven-smiles-new-patient-retargeting',
    brandId: 'haven-smiles',
    name: 'New Patient Retargeting',
    status: 'inactive',
    objectiveLabel: 'Appointment reactivation',
    adAccountLabel: 'Haven Smiles Main',
    last3Days: {
      spend: 285,
      leads: 4,
      cpl: 71.3,
    },
    description:
      'Retargeting layer currently paused while the clinic concentrates budget on consult offers.',
  },
  {
    id: 'riverstone-personal-injury',
    brandId: 'riverstone-legal',
    name: 'Personal Injury Intake',
    status: 'active',
    objectiveLabel: 'Case intake',
    adAccountLabel: 'Riverstone Legal Intake',
    last3Days: {
      spend: 1680,
      leads: 21,
      cpl: 80,
    },
    description:
      'Primary intake campaign built around immediate case review requests for high-value matters.',
  },
  {
    id: 'riverstone-fast-callback',
    brandId: 'riverstone-legal',
    name: 'Fast Callback Follow-Up',
    status: 'inactive',
    objectiveLabel: 'Lead response',
    adAccountLabel: 'Riverstone Legal Intake',
    last3Days: {
      spend: 410,
      leads: 5,
      cpl: 82,
    },
    description:
      'Follow-up campaign paused while the team tightens post-submit response operations.',
  },
  {
    id: 'riverstone-workers-comp',
    brandId: 'riverstone-legal',
    name: 'Workers Comp Prospects',
    status: 'active',
    objectiveLabel: 'Qualified case leads',
    adAccountLabel: 'Riverstone Legal Intake',
    last3Days: {
      spend: 970,
      leads: 13,
      cpl: 74.6,
    },
    description:
      'Brand-safe intake campaign targeting lower-funnel workers compensation prospects.',
  },
  {
    id: 'luma-vip-offer',
    brandId: 'luma-aesthetics',
    name: 'VIP Offer Prospecting',
    status: 'active',
    objectiveLabel: 'Consult bookings',
    adAccountLabel: 'Luma Aesthetics Growth',
    last3Days: {
      spend: 1910,
      leads: 28,
      cpl: 68.2,
    },
    description:
      'Primary cold-audience prospecting campaign for premium consultation and offer demand.',
  },
  {
    id: 'luma-consult-retargeting',
    brandId: 'luma-aesthetics',
    name: 'Consult Retargeting',
    status: 'active',
    objectiveLabel: 'Booking recovery',
    adAccountLabel: 'Luma Aesthetics Growth',
    last3Days: {
      spend: 1340,
      leads: 22,
      cpl: 60.9,
    },
    description:
      'Warm retargeting campaign recovering viewers and site traffic that did not book on first touch.',
  },
  {
    id: 'luma-treatment-planner',
    brandId: 'luma-aesthetics',
    name: 'Treatment Planner Leads',
    status: 'active',
    objectiveLabel: 'Lead qualification',
    adAccountLabel: 'Luma Aesthetics Growth',
    last3Days: {
      spend: 1125,
      leads: 17,
      cpl: 66.2,
    },
    description:
      'Qualification-led campaign helping the clinic prioritize high-fit treatment planning leads.',
  },
  {
    id: 'luma-seasonal-reactivation',
    brandId: 'luma-aesthetics',
    name: 'Seasonal Promo Reactivation',
    status: 'inactive',
    objectiveLabel: 'Offer reactivation',
    adAccountLabel: 'Luma Aesthetics Growth',
    last3Days: {
      spend: 320,
      leads: 4,
      cpl: 80,
    },
    description:
      'Seasonal reactivation campaign kept inactive until the next promotional window opens.',
  },
]

export function getCampaignById(campaignId) {
  return mockCampaigns.find((campaign) => campaign.id === campaignId) ?? null
}

export function isCampaignSelectable(campaign) {
  return campaign?.status === 'active'
}

export function getCampaignsForBrand(brandId) {
  return mockCampaigns
    .filter((campaign) => campaign.brandId === brandId)
    .sort((left, right) => {
      if (left.status === right.status) {
        return left.name.localeCompare(right.name)
      }

      return left.status === 'active' ? -1 : 1
    })
}

export function getBrandPerformanceSummary(brandId) {
  const campaigns = getCampaignsForBrand(brandId)
  const totalSpend = campaigns.reduce(
    (runningTotal, campaign) => runningTotal + campaign.last3Days.spend,
    0,
  )
  const totalLeads = campaigns.reduce(
    (runningTotal, campaign) => runningTotal + campaign.last3Days.leads,
    0,
  )

  return {
    campaignCount: campaigns.length,
    activeCampaignCount: campaigns.filter(isCampaignSelectable).length,
    inactiveCampaignCount: campaigns.filter(
      (campaign) => !isCampaignSelectable(campaign),
    ).length,
    last3Days: {
      spend: totalSpend,
      leads: totalLeads,
      cpl: totalLeads > 0 ? totalSpend / totalLeads : 0,
    },
  }
}
