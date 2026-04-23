const AppError = require("../../utils/app-error");
const { getCampaignsForBrand } = require("../campaigns/campaigns.data");
const { brands, getBrandById } = require("./brands.data");

function byName(left, right) {
  return left.name.localeCompare(right.name);
}

function buildBrandResponse(brand) {
  const campaigns = getCampaignsForBrand(brand.id);
  const activeCampaignCount = campaigns.filter(
    (campaign) => campaign.status === "active"
  ).length;

  return {
    id: brand.id,
    name: brand.name,
    vertical: brand.vertical,
    market: brand.market,
    primaryObjective: brand.primaryObjective,
    summary: brand.summary,
    adAccount: {
      id: brand.adAccountId,
      name: brand.adAccountName
    },
    identity: {
      facebookPageName: brand.pageName,
      instagramHandle: brand.instagramHandle
    },
    leadForms: brand.leadForms,
    stats: {
      activeCampaignCount
    }
  };
}

function listBrands() {
  const items = [...brands].sort(byName).map(buildBrandResponse);

  return {
    items,
    meta: {
      count: items.length
    }
  };
}

function getBrandOrThrow(brandId) {
  const brand = getBrandById(brandId);

  if (!brand) {
    throw new AppError(404, `Brand ${brandId} was not found.`, {
      code: "BRAND_NOT_FOUND",
      details: {
        brandId
      }
    });
  }

  return brand;
}

module.exports = {
  listBrands,
  getBrandOrThrow
};
