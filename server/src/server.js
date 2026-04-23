const app = require("./app");
const config = require("./config/env");
const { connectToMongo } = require("./db/mongoose");
const { ensureInitialBrands } = require("./modules/brands/brands.service");
const { ensureInitialAdminUser } = require("./modules/users/users.service");

async function startServer() {
  try {
    await connectToMongo();
    const seededBrandsResult = await ensureInitialBrands();
    const bootstrapResult = await ensureInitialAdminUser();

    if (seededBrandsResult.action !== "skipped") {
      console.log(
        `Mongo brand bootstrap ${seededBrandsResult.action} ${seededBrandsResult.count} brand records`
      );
    }

    if (bootstrapResult.action !== "skipped") {
      console.log(
        `Mongo auth bootstrap ${bootstrapResult.action} initial admin user ${bootstrapResult.user.email}`
      );
    }

    app.listen(config.port, () => {
      console.log(
        `${config.serviceName} listening on port ${config.port} in ${config.nodeEnv} mode`
      );
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB before server startup.");
    console.error(error);
    process.exit(1);
  }
}

startServer();
