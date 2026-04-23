const config = require("../../config/env");

function getHealthSnapshot() {
  return {
    service: config.serviceName,
    version: config.apiVersion,
    environment: config.nodeEnv,
    status: "ok",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    clientOrigin: config.clientOrigin,
    integrations: {
      metaAccessTokenConfigured: Boolean(config.metaAccessToken),
      metaAdAccountIdConfigured: Boolean(config.metaAdAccountId)
    }
  };
}

module.exports = {
  getHealthSnapshot
};
