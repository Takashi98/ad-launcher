const campaignsService = require("./campaigns.service");

async function listCampaigns(req, res) {
  res.status(200).json({
    ok: true,
    data: await campaignsService.listCampaigns(req.query.brandId)
  });
}

module.exports = {
  listCampaigns
};
