const { Router } = require("express");

const { listAdSets } = require("./adsets.controller");

const router = Router();

router.get("/", listAdSets);

module.exports = router;
