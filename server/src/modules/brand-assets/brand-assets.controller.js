const brandAssetsService = require("./brand-assets.service");

async function listFacebookPages(req, res) {
  res.status(200).json({
    ok: true,
    data: await brandAssetsService.listFacebookPages(req.query.brandId)
  });
}

async function listInstagramAccounts(req, res) {
  res.status(200).json({
    ok: true,
    data: await brandAssetsService.listInstagramAccounts(req.query.brandId)
  });
}

async function listLeadForms(req, res) {
  res.status(200).json({
    ok: true,
    data: await brandAssetsService.listLeadForms(req.query.brandId)
  });
}

module.exports = {
  listFacebookPages,
  listInstagramAccounts,
  listLeadForms
};
