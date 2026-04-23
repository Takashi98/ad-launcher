const adSetsService = require("./adsets.service");

async function listAdSets(req, res) {
  res.status(200).json({
    ok: true,
    data: await adSetsService.listAdSets({
      brandId: req.query.brandId,
      campaignId: req.query.campaignId
    }, req.auth?.user)
  });
}

module.exports = {
  listAdSets
};
