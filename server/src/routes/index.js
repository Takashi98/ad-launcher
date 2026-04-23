const { Router } = require("express");

const v1Router = require("./v1");
const { getHealth } = require("../modules/health/health.controller");

const router = Router();

router.get("/health", getHealth);
router.use("/v1", v1Router);

module.exports = router;
