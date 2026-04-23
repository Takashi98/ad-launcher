const { Router } = require("express");

const { createLauncherReview } = require("./launcher.controller");

const router = Router();

router.post("/review", createLauncherReview);

module.exports = router;
