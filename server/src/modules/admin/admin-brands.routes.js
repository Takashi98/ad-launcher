const { Router } = require("express");

const {
  listBrands,
  createBrand,
  updateBrand
} = require("./admin-brands.controller");
const { requireAdmin } = require("../auth/auth.middleware");

const router = Router();

router.use(requireAdmin);
router.get("/brands", listBrands);
router.post("/brands", createBrand);
router.patch("/brands/:id", updateBrand);

module.exports = router;
