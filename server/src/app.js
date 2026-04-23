const cors = require("cors");
const express = require("express");

const config = require("./config/env");
const errorHandler = require("./middleware/error-handler");
const notFoundHandler = require("./middleware/not-found");
const apiRouter = require("./routes");

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    origin: config.clientOrigin
  })
);
app.use(express.json());

app.use("/api", apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
