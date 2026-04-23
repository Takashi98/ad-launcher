const AppError = require("../utils/app-error");

function notFoundHandler(req, res, next) {
  next(
    new AppError(404, `Route ${req.method} ${req.originalUrl} was not found`, {
      code: "NOT_FOUND",
      details: {
        method: req.method,
        path: req.originalUrl
      }
    })
  );
}

module.exports = notFoundHandler;
