const { Router } = require("express");

const { listBrands } = require("./brands.controller");

const router = Router();

router.get("/", listBrands);

module.exports = router;
