const authService = require("./auth.service");

async function requireAuth(req, res, next) {
  try {
    const session = authService.verifySessionToken(
      authService.extractBearerToken(req.headers.authorization)
    );

    req.auth = session;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requireAuth
};
