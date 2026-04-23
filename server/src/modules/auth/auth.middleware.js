const authService = require("./auth.service");
const { assertAdminAccess } = require("./authorization.service");

async function requireAuth(req, res, next) {
  try {
    const session = await authService.verifySessionToken(
      authService.extractBearerToken(req.headers.authorization)
    );

    req.auth = session;
    next();
  } catch (error) {
    next(error);
  }
}

async function requireAdmin(req, res, next) {
  try {
    if (!req.auth?.user) {
      const session = await authService.verifySessionToken(
        authService.extractBearerToken(req.headers.authorization)
      );

      req.auth = session;
    }

    assertAdminAccess(req.auth.user);
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requireAuth,
  requireAdmin
};
