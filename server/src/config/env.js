const path = require("path");

const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "../../.env")
});

const DEFAULT_PORT = 5000;
const DEFAULT_CLIENT_ORIGIN = "http://localhost:5173";
const SUPPORTED_DATA_SOURCES = new Set(["mock", "meta"]);
const DEFAULT_AUTH_USER_EMAIL = "admin@doneforyou.internal";
const DEFAULT_AUTH_USER_PASSWORD = "dfy-demo-password";
const DEFAULT_AUTH_USER_NAME = "DFY Internal Admin";
const DEFAULT_AUTH_USER_ROLE = "internal-admin";
const DEFAULT_AUTH_SESSION_SECRET = "dfy-meta-ads-launcher-dev-session-secret";
const DEFAULT_AUTH_SESSION_DURATION_HOURS = 12;

const parsedPort = Number.parseInt(process.env.PORT ?? "", 10);
const parsedAuthSessionDurationHours = Number.parseInt(
  process.env.AUTH_SESSION_DURATION_HOURS ?? "",
  10
);
const rawDataSource = String(process.env.DATA_SOURCE || "mock")
  .trim()
  .toLowerCase();
const dataSource = SUPPORTED_DATA_SOURCES.has(rawDataSource)
  ? rawDataSource
  : "mock";

const config = Object.freeze({
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number.isNaN(parsedPort) ? DEFAULT_PORT : parsedPort,
  clientOrigin: process.env.CLIENT_ORIGIN || DEFAULT_CLIENT_ORIGIN,
  dataSource,
  metaAccessToken: process.env.META_ACCESS_TOKEN || "",
  metaAdAccountId: process.env.META_AD_ACCOUNT_ID || "",
  metaGraphVersion: process.env.META_GRAPH_VERSION || "",
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || "",
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || "",
  authUserEmail: process.env.AUTH_USER_EMAIL || DEFAULT_AUTH_USER_EMAIL,
  authUserPassword: process.env.AUTH_USER_PASSWORD || DEFAULT_AUTH_USER_PASSWORD,
  authUserName: process.env.AUTH_USER_NAME || DEFAULT_AUTH_USER_NAME,
  authUserRole: process.env.AUTH_USER_ROLE || DEFAULT_AUTH_USER_ROLE,
  authSessionSecret:
    process.env.AUTH_SESSION_SECRET || DEFAULT_AUTH_SESSION_SECRET,
  authSessionDurationHours: Number.isNaN(parsedAuthSessionDurationHours)
    ? DEFAULT_AUTH_SESSION_DURATION_HOURS
    : parsedAuthSessionDurationHours,
  serviceName: "dfy-meta-ads-launcher-api",
  apiVersion: "v1"
});

module.exports = config;
