const AppError = require("../../utils/app-error");
const { getBrandOrThrow } = require("../brands/brands.service");
const {
  getCampaignRecordById,
  listCampaignRecordsForBrand
} = require("./campaigns.providers");

function sortCampaigns(left, right) {
  if (left.status === right.status) {
    return left.name.localeCompare(right.name);
  }

  return left.status === "active" ? -1 : 1;
}

function buildCampaignResponse(campaign) {
  return {
    id: campaign.id,
    brandId: campaign.brandId,
    name: campaign.name,
    status: campaign.status,
    objective: campaign.objectiveLabel,
    adAccount: {
      name: campaign.adAccountLabel
    },
    last3Days: campaign.last3Days,
    description: campaign.description,
    isSelectable: campaign.status === "active"
  };
}

function buildSummary(campaigns) {
  const totalSpend = campaigns.reduce(
    (runningTotal, campaign) => runningTotal + campaign.last3Days.spend,
    0
  );
  const totalLeads = campaigns.reduce(
    (runningTotal, campaign) => runningTotal + campaign.last3Days.leads,
    0
  );

  return {
    campaignCount: campaigns.length,
    activeCampaignCount: campaigns.filter((campaign) => campaign.status === "active")
      .length,
    inactiveCampaignCount: campaigns.filter(
      (campaign) => campaign.status !== "active"
    ).length,
    last3Days: {
      spend: totalSpend,
      leads: totalLeads,
      cpl: totalLeads > 0 ? Number((totalSpend / totalLeads).toFixed(1)) : 0
    }
  };
}

async function listCampaigns(brandId, authUser) {
  if (!brandId || !brandId.trim()) {
    throw new AppError(400, "brandId is required.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field: "brandId",
            message: "Provide a brandId query parameter."
          }
        ]
      }
    });
  }

  const normalizedBrandId = brandId.trim();
  const brand = await getBrandOrThrow(normalizedBrandId, {
    user: authUser
  });
  const campaigns = (await listCampaignRecordsForBrand(brand)).sort(sortCampaigns);

  return {
    items: campaigns.map(buildCampaignResponse),
    meta: {
      count: campaigns.length,
      brand: {
        id: brand.id,
        name: brand.name
      },
      summary: buildSummary(campaigns)
    }
  };
}

async function getCampaignOrThrow(campaignId, options = {}) {
  const normalizedCampaignId = String(campaignId || "").trim();
  const brand = options.brandId
    ? await getBrandOrThrow(options.brandId.trim())
    : null;
  const campaign = await getCampaignRecordById(normalizedCampaignId, {
    brand
  });

  if (!campaign) {
    throw new AppError(404, `Campaign ${normalizedCampaignId} was not found.`, {
      code: "CAMPAIGN_NOT_FOUND",
      details: {
        campaignId: normalizedCampaignId
      }
    });
  }

  return campaign;
}

module.exports = {
  listCampaigns,
  getCampaignOrThrow
};
