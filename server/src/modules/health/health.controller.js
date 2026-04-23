const healthService = require("./health.service");

function getHealth(req, res) {
  res.status(200).json({
    ok: true,
    data: healthService.getHealthSnapshot()
  });
}

module.exports = {
  getHealth
};
