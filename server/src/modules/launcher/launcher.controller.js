const launcherService = require("./launcher.service");
const launchHistoryService = require("../launch-history/launch-history.service");

async function createLauncherReview(req, res) {
  try {
    const data = await launcherService.createLauncherReview(
      req.body,
      req.auth?.user
    );

    await launchHistoryService.recordDryRunAttempt({
      user: req.auth?.user,
      requestBody: req.body,
      result: data.review
    });

    res.status(200).json({
      ok: true,
      data
    });
  } catch (error) {
    await launchHistoryService.recordDryRunAttempt({
      user: req.auth?.user,
      requestBody: req.body,
      error
    });

    throw error;
  }
}

async function launchSingleAd(req, res) {
  try {
    const data = await launcherService.launchSingleAd(
      req.body,
      req.auth?.user
    );

    await launchHistoryService.recordSingleLaunchAttempt({
      user: req.auth?.user,
      requestBody: req.body,
      result: data
    });

    res.status(201).json({
      ok: true,
      data
    });
  } catch (error) {
    await launchHistoryService.recordSingleLaunchAttempt({
      user: req.auth?.user,
      requestBody: req.body,
      error
    });

    throw error;
  }
}

async function launchBulkAds(req, res) {
  try {
    const data = await launcherService.launchBulkAds(
      req.body,
      req.auth?.user
    );

    await launchHistoryService.recordBulkLaunchAttempt({
      user: req.auth?.user,
      requestBody: req.body,
      result: data
    });

    res.status(201).json({
      ok: true,
      data
    });
  } catch (error) {
    await launchHistoryService.recordBulkLaunchAttempt({
      user: req.auth?.user,
      requestBody: req.body,
      error
    });

    throw error;
  }
}

module.exports = {
  createLauncherReview,
  launchBulkAds,
  launchSingleAd
};
