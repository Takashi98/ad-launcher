const { Router } = require("express");

const adSetsRouter = require("../../modules/adsets/adsets.routes");
const assetsRouter = require("../../modules/assets/assets.routes");
const authRouter = require("../../modules/auth/auth.routes");
const brandAssetsRouter = require("../../modules/brand-assets/brand-assets.routes");
const brandsRouter = require("../../modules/brands/brands.routes");
const campaignsRouter = require("../../modules/campaigns/campaigns.routes");
const healthRouter = require("../../modules/health/health.routes");
const launcherRouter = require("../../modules/launcher/launcher.routes");
const metaRouter = require("../../modules/meta/meta.routes");
const { requireAuth } = require("../../modules/auth/auth.middleware");

const router = Router();

router.use("/auth", authRouter);
router.use("/health", healthRouter);
router.use(requireAuth);
router.use("/brands", brandsRouter);
router.use("/brand-assets", brandAssetsRouter);
router.use("/campaigns", campaignsRouter);
router.use("/adsets", adSetsRouter);
router.use("/assets", assetsRouter);
router.use("/launcher", launcherRouter);
router.use("/meta", metaRouter);

module.exports = router;
