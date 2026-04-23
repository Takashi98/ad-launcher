const config = require("../../config/env");
const metaService = require("../meta/meta.service");
const {
  getBrandMetaAccountContextOrThrow
} = require("../brands/brands.service");
const { getCampaignById, getCampaignsForBrand } = require("./campaigns.data");

const EMPTY_LAST_3_DAYS = Object.freeze({
  spend: 0,
  leads: 0,
  cpl: 0
});

function buildMetaCampaignDescription() {
  return "Live Meta campaign synced from the brand-mapped ad account with last-3-days insights when available.";
}

function normalizeLast3Days(last3Days) {
  return {
    spend: Number.isFinite(last3Days?.spend) ? last3Days.spend : 0,
    leads: Number.isFinite(last3Days?.leads) ? last3Days.leads : 0,
    cpl: Number.isFinite(last3Days?.cpl) ? last3Days.cpl : 0
  };
}

function normalizeMetaCampaign(metaCampaign, brand, campaignInsights) {
  return {
    id: metaCampaign.id,
    brandId: brand?.id ?? null,
    name: metaCampaign.name,
    status: metaCampaign.status,
    objectiveLabel: metaCampaign.objective || "Meta campaign",
    adAccountLabel: brand?.adAccountName || "Configured Meta ad account",
    last3Days: normalizeLast3Days(campaignInsights || EMPTY_LAST_3_DAYS),
    description: buildMetaCampaignDescription()
  };
}

async function listMetaCampaignRecords(brand) {
  const metaContext = await getBrandMetaAccountContextOrThrow(brand);
  const [metaCampaigns, metaInsights] = await Promise.all([
    metaService.listCampaigns({
      adAccountId: metaContext.adAccountId
    }),
    metaService.listCampaignInsights({
      adAccountId: metaContext.adAccountId
    })
  ]);
  const insightsByCampaignId = new Map(
    metaInsights.items.map((campaignInsight) => [
      campaignInsight.campaignId,
      campaignInsight.last3Days
    ])
  );

  return metaCampaigns.items.map((campaign) =>
    normalizeMetaCampaign(
      campaign,
      metaContext.brand,
      insightsByCampaignId.get(campaign.id)
    )
  );
}

async function listCampaignRecordsForBrand(brand) {
  if (config.dataSource === "meta") {
    return listMetaCampaignRecords(brand);
  }

  return getCampaignsForBrand(brand.id);
}

async function getCampaignRecordById(campaignId, options = {}) {
  const normalizedCampaignId = String(campaignId || "").trim();

  if (!normalizedCampaignId) {
    return null;
  }

  if (config.dataSource === "meta") {
    const metaCampaigns = await listMetaCampaignRecords(options.brand);

    return (
      metaCampaigns.find((campaign) => campaign.id === normalizedCampaignId) ??
      null
    );
  }

  return getCampaignById(normalizedCampaignId);
}

module.exports = {
  listCampaignRecordsForBrand,
  getCampaignRecordById
};
