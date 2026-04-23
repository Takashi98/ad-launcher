const metaService = require("./meta.service");

async function getMetaStatus(req, res) {
  res.status(200).json({
    ok: true,
    data: await metaService.getStatus()
  });
}

async function listMetaCampaigns(req, res) {
  res.status(200).json({
    ok: true,
    data: await metaService.listCampaigns()
  });
}

async function listMetaAdSets(req, res) {
  res.status(200).json({
    ok: true,
    data: await metaService.listAdSets(req.query.campaignId)
  });
}

module.exports = {
  getMetaStatus,
  listMetaCampaigns,
  listMetaAdSets
};
