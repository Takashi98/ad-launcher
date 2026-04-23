const brandAssetsService = require("./brand-assets.service");

async function listFacebookPages(req, res) {
  res.status(200).json({
    ok: true,
    data: await brandAssetsService.listFacebookPages(
      req.query.brandId,
      req.auth?.user
    )
  });
}

async function listInstagramAccounts(req, res) {
  res.status(200).json({
    ok: true,
    data: await brandAssetsService.listInstagramAccounts(
      req.query.brandId,
      req.auth?.user
    )
  });
}

async function listLeadForms(req, res) {
  res.status(200).json({
    ok: true,
    data: await brandAssetsService.listLeadForms(
      req.query.brandId,
      req.auth?.user
    )
  });
}

module.exports = {
  listFacebookPages,
  listInstagramAccounts,
  listLeadForms
};
