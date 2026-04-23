const app = require("./app");
const config = require("./config/env");

app.listen(config.port, () => {
  console.log(
    `${config.serviceName} listening on port ${config.port} in ${config.nodeEnv} mode`
  );
});
