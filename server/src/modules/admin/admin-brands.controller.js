const brandsService = require("../brands/brands.service");

async function listBrands(req, res, next) {
  try {
    const response = await brandsService.listBrandsForAdmin(req.auth.user);

    res.status(200).json({
      ok: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
}

async function createBrand(req, res, next) {
  try {
    const response = await brandsService.createBrand(req.body, req.auth.user);

    res.status(201).json({
      ok: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
}

async function updateBrand(req, res, next) {
  try {
    const response = await brandsService.updateBrand(
      req.params.id,
      req.body,
      req.auth.user
    );

    res.status(200).json({
      ok: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listBrands,
  createBrand,
  updateBrand
};
