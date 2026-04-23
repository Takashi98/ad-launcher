const { Router } = require("express");

const {
  getMetaStatus,
  listMetaCampaigns,
  listMetaAdSets
} = require("./meta.controller");

const router = Router();

router.get("/status", getMetaStatus);
router.get("/campaigns", listMetaCampaigns);
router.get("/adsets", listMetaAdSets);

module.exports = router;
