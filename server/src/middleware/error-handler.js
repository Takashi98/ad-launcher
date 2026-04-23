const config = require("../config/env");

function errorHandler(error, req, res, next) {
  const isMulterError = error?.name === "MulterError";
  const normalizedStatusCode = isMulterError ? 400 : undefined;
  const statusCode = error.statusCode || error.status || 500;
  const resolvedStatusCode = normalizedStatusCode || statusCode;
  const isServerError = resolvedStatusCode >= 500;
  const multerErrorCode = isMulterError
    ? error.code === "LIMIT_FILE_SIZE"
      ? "ASSET_UPLOAD_FILE_TOO_LARGE"
      : error.code === "LIMIT_FILE_COUNT"
        ? "ASSET_UPLOAD_TOO_MANY_FILES"
        : "ASSET_UPLOAD_INVALID_REQUEST"
    : null;
  const errorCode =
    multerErrorCode ||
    error.code ||
    (resolvedStatusCode === 400 && error.type === "entity.parse.failed"
      ? "INVALID_JSON"
      : isServerError
        ? "INTERNAL_SERVER_ERROR"
        : "REQUEST_ERROR");
  const message =
    isServerError && config.nodeEnv === "production"
      ? "Internal server error."
      : error.message || "Internal server error.";

  const response = {
    ok: false,
    error: {
      code: errorCode,
      message
    }
  };

  if (error.details) {
    response.error.details = error.details;
  }

  if (config.nodeEnv !== "production" && error.stack) {
    response.error.stack = error.stack;
  }

  res.status(resolvedStatusCode).json(response);
}

module.exports = errorHandler;
