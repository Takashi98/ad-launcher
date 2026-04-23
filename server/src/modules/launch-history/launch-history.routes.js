const { Router } = require("express");

const {
  getLaunchHistoryRecord,
  listLaunchHistory
} = require("./launch-history.controller");

const router = Router();

router.get("/", listLaunchHistory);
router.get("/:id", getLaunchHistoryRecord);

module.exports = router;
