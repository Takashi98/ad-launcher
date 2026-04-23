const AppError = require("../../utils/app-error");
const { getBrandOrThrow } = require("../brands/brands.service");
const { getCampaignOrThrow } = require("../campaigns/campaigns.service");
const {
  getAdSetRecordById,
  listAdSetRecordsForCampaign
} = require("./adsets.providers");

function sortAdSets(left, right) {
  if (left.status === right.status) {
    return left.name.localeCompare(right.name);
  }

  return left.status === "active" ? -1 : 1;
}

function buildAdSetResponse(adSet) {
  return {
    id: adSet.id,
    brandId: adSet.brandId,
    campaignId: adSet.campaignId,
    name: adSet.name,
    status: adSet.status,
    audience: adSet.audienceLabel,
    optimization: adSet.optimizationLabel,
    placements: adSet.placementsLabel,
    dailyBudget: adSet.dailyBudget,
    description: adSet.description,
    isSelectable: adSet.status === "active"
  };
}

async function listAdSets({ brandId, campaignId }, authUser) {
  const validationErrors = [];

  if (!brandId || !brandId.trim()) {
    validationErrors.push({
      field: "brandId",
      message: "Provide a brandId query parameter."
    });
  }

  if (!campaignId || !campaignId.trim()) {
    validationErrors.push({
      field: "campaignId",
      message: "Provide a campaignId query parameter."
    });
  }

  if (validationErrors.length > 0) {
    throw new AppError(400, "brandId and campaignId are required.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: validationErrors
      }
    });
  }

  const normalizedBrandId = brandId.trim();
  const normalizedCampaignId = campaignId.trim();
  const brand = await getBrandOrThrow(normalizedBrandId, {
    user: authUser
  });
  const campaign = await getCampaignOrThrow(normalizedCampaignId, {
    brandId: normalizedBrandId
  });

  if (campaign.brandId !== normalizedBrandId) {
    throw new AppError(
      400,
      "campaignId does not belong to the provided brandId.",
      {
        code: "VALIDATION_ERROR",
        details: {
          fields: [
            {
              field: "campaignId",
              message: "Choose a campaign that belongs to the selected brand."
            }
          ]
        }
      }
    );
  }

  const adSets = (
    await listAdSetRecordsForCampaign({
      brand,
      campaignId: normalizedCampaignId
    })
  ).sort(sortAdSets);

  return {
    items: adSets.map(buildAdSetResponse),
    meta: {
      count: adSets.length,
      brand: {
        id: brand.id,
        name: brand.name
      },
      campaign: {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status
      },
      summary: {
        activeAdSetCount: adSets.filter((adSet) => adSet.status === "active").length,
        inactiveAdSetCount: adSets.filter((adSet) => adSet.status !== "active")
          .length
      }
    }
  };
}

async function getAdSetOrThrow(adSetId, options = {}) {
  const normalizedAdSetId = String(adSetId || "").trim();
  const brand = options.brandId
    ? await getBrandOrThrow(options.brandId.trim())
    : null;
  const adSet = await getAdSetRecordById(normalizedAdSetId, {
    brand,
    campaignId: options.campaignId
  });

  if (!adSet) {
    throw new AppError(404, `Ad set ${normalizedAdSetId} was not found.`, {
      code: "AD_SET_NOT_FOUND",
      details: {
        adSetId: normalizedAdSetId
      }
    });
  }

  return adSet;
}

module.exports = {
  listAdSets,
  getAdSetOrThrow
};
