const { Router } = require("express");

const { listCampaigns } = require("./campaigns.controller");

const router = Router();

router.get("/", listCampaigns);

module.exports = router;
