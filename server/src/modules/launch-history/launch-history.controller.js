const launchHistoryService = require("./launch-history.service");

async function listLaunchHistory(req, res) {
  res.status(200).json({
    ok: true,
    data: await launchHistoryService.listLaunchHistory(req.query, req.auth?.user)
  });
}

async function getLaunchHistoryRecord(req, res) {
  res.status(200).json({
    ok: true,
    data: await launchHistoryService.getLaunchHistoryRecord(
      req.params.id,
      req.auth?.user
    )
  });
}

module.exports = {
  getLaunchHistoryRecord,
  listLaunchHistory
};
