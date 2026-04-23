const brandsService = require("./brands.service");

async function listBrands(req, res, next) {
  try {
    const response = await brandsService.listBrands(req.auth?.user);

    res.status(200).json({
      ok: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listBrands
};
