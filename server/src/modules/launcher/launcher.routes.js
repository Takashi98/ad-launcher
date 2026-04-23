const { Router } = require("express");

const {
  createLauncherReview,
  launchBulkAds,
  launchSingleAd
} = require("./launcher.controller");

const router = Router();

router.post("/review", createLauncherReview);
router.post("/launch-bulk", launchBulkAds);
router.post("/launch-single", launchSingleAd);

module.exports = router;
