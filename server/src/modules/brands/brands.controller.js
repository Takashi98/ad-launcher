const brandsService = require("./brands.service");

function listBrands(req, res) {
  res.status(200).json({
    ok: true,
    data: brandsService.listBrands()
  });
}

module.exports = {
  listBrands
};
