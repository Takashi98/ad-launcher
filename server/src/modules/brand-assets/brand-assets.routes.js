const { Router } = require("express");

const {
  listFacebookPages,
  listInstagramAccounts,
  listLeadForms
} = require("./brand-assets.controller");

const router = Router();

router.get("/pages", listFacebookPages);
router.get("/instagram-accounts", listInstagramAccounts);
router.get("/lead-forms", listLeadForms);

module.exports = router;
