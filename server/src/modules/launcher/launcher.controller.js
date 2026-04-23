const launcherService = require("./launcher.service");

async function createLauncherReview(req, res) {
  res.status(200).json({
    ok: true,
    data: await launcherService.createLauncherReview(req.body)
  });
}

module.exports = {
  createLauncherReview
};
