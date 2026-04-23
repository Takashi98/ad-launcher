const assetsService = require("./assets.service");

async function uploadAssets(req, res) {
  res.status(200).json({
    ok: true,
    data: await assetsService.uploadCreativeAssets(req.files)
  });
}

async function deleteUploadedAsset(req, res) {
  res.status(200).json({
    ok: true,
    data: await assetsService.deleteCreativeAsset(req.params.assetId)
  });
}

module.exports = {
  uploadAssets,
  deleteUploadedAsset
};
