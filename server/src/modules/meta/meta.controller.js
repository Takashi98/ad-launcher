const metaService = require("./meta.service");
const {
  getBrandMetaAccountContextOrThrow
} = require("../brands/brands.service");

async function getMetaRequestContext(req) {
  if (!req.query.brandId) {
    return {};
  }

  return getBrandMetaAccountContextOrThrow(req.query.brandId, {
    user: req.auth?.user
  });
}

async function getMetaStatus(req, res) {
  const metaContext = await getMetaRequestContext(req);

  res.status(200).json({
    ok: true,
    data: await metaService.getStatus({
      adAccountId: metaContext.adAccountId
    })
  });
}

async function listMetaCampaigns(req, res) {
  const metaContext = await getMetaRequestContext(req);

  res.status(200).json({
    ok: true,
    data: await metaService.listCampaigns({
      adAccountId: metaContext.adAccountId
    })
  });
}

async function listMetaAdSets(req, res) {
  const metaContext = await getMetaRequestContext(req);

  res.status(200).json({
    ok: true,
    data: await metaService.listAdSets(req.query.campaignId, {
      adAccountId: metaContext.adAccountId
    })
  });
}

module.exports = {
  getMetaStatus,
  listMetaCampaigns,
  listMetaAdSets
};
