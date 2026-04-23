const config = require("../../config/env");
const metaService = require("../meta/meta.service");
const { getAdSetById, getAdSetsForCampaign } = require("./adsets.data");

function normalizeDailyBudget(value) {
  const parsedValue = Number.parseFloat(value);

  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function buildMetaAdSetDescription() {
  return "Live Meta ad set synced from the configured ad account. Detailed targeting and placements are not loaded yet.";
}

function normalizeMetaAdSet(metaAdSet, brand, fallbackCampaignId) {
  return {
    id: metaAdSet.id,
    brandId: brand?.id ?? null,
    campaignId: metaAdSet.campaignId || fallbackCampaignId || null,
    name: metaAdSet.name,
    status: metaAdSet.status,
    audienceLabel: "Meta audience not loaded",
    optimizationLabel: metaAdSet.optimizationGoal || "Meta optimization not loaded",
    placementsLabel: "Meta placements not loaded",
    dailyBudget: normalizeDailyBudget(metaAdSet.dailyBudget),
    description: buildMetaAdSetDescription()
  };
}

async function listAdSetRecordsForCampaign({ brand, campaignId }) {
  if (config.dataSource === "meta") {
    const metaAdSets = await metaService.listAdSets(campaignId);

    return metaAdSets.items.map((adSet) =>
      normalizeMetaAdSet(adSet, brand, campaignId)
    );
  }

  return getAdSetsForCampaign(brand.id, campaignId);
}

async function getAdSetRecordById(adSetId, options = {}) {
  const normalizedAdSetId = String(adSetId || "").trim();

  if (!normalizedAdSetId) {
    return null;
  }

  if (config.dataSource === "meta") {
    if (options.brand && options.campaignId) {
      const campaignAdSets = await listAdSetRecordsForCampaign({
        brand: options.brand,
        campaignId: options.campaignId
      });

      return (
        campaignAdSets.find((adSet) => adSet.id === normalizedAdSetId) ?? null
      );
    }

    const metaAdSets = await metaService.listAdSets(options.campaignId);
    const adSet = metaAdSets.items.find((item) => item.id === normalizedAdSetId);

    return adSet
      ? normalizeMetaAdSet(adSet, options.brand, options.campaignId)
      : null;
  }

  return getAdSetById(normalizedAdSetId);
}

module.exports = {
  listAdSetRecordsForCampaign,
  getAdSetRecordById
};
