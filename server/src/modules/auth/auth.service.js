const crypto = require("crypto");

const config = require("../../config/env");
const AppError = require("../../utils/app-error");
const { LAUNCH_CONFIRMATION_TEXT } = require("../launcher/launcher.data");
const {
  findUserByEmail,
  findUserById,
  normalizeEmail,
  verifyPassword
} = require("../users/users.service");

const revokedSessionTokens = new Map();

function getSessionSecret() {
  return String(config.authSessionSecret || "").trim();
}

function getSessionDurationMs() {
  const durationHours = Number(config.authSessionDurationHours);

  return Math.max(1, Number.isFinite(durationHours) ? durationHours : 12) * 60 * 60 * 1000;
}

function buildUserResponse(userConfig) {
  return {
    email: normalizeEmail(userConfig?.email),
    name: String(userConfig?.name || "").trim(),
    role: String(userConfig?.role || "").trim()
  };
}

function encodePayload(payload) {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function decodePayload(value) {
  return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
}

function signPayload(encodedPayload) {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

function verifySignature(encodedPayload, signature) {
  const expectedSignature = signPayload(encodedPayload);
  const signatureBuffer = Buffer.from(String(signature || ""));
  const expectedBuffer = Buffer.from(expectedSignature);

  return (
    signatureBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
  );
}

function buildSessionResponse({ token, expiresAt }) {
  return {
    token,
    expiresAt
  };
}

function buildAppCapabilities() {
  return {
    launchWriteEnabled: config.launchWriteEnabled,
    launchConfirmationText: LAUNCH_CONFIRMATION_TEXT
  };
}

function buildAuthResponse({ token, expiresAt, user }) {
  return {
    user: buildUserResponse(user),
    session: buildSessionResponse({
      token,
      expiresAt
    }),
    capabilities: buildAppCapabilities()
  };
}

function purgeExpiredRevokedTokens() {
  const now = Date.now();

  revokedSessionTokens.forEach((expiresAt, token) => {
    if (!expiresAt || expiresAt <= now) {
      revokedSessionTokens.delete(token);
    }
  });
}

function revokeSessionToken(token, expiresAt) {
  if (!token) {
    return;
  }

  purgeExpiredRevokedTokens();
  revokedSessionTokens.set(token, expiresAt || Date.now());
}

function assertSessionTokenNotRevoked(token) {
  purgeExpiredRevokedTokens();

  if (revokedSessionTokens.has(token)) {
    throw new AppError(401, "Session token has been logged out.", {
      code: "AUTH_SESSION_REVOKED"
    });
  }
}

function extractBearerToken(authorizationHeader) {
  const [scheme, token] = String(authorizationHeader || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return "";
  }

  return token.trim();
}

function createSessionToken(userConfig) {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + getSessionDurationMs();
  const encodedPayload = encodePayload({
    userId: String(userConfig.id || ""),
    email: userConfig.email,
    name: userConfig.name,
    role: userConfig.role,
    iat: issuedAt,
    exp: expiresAt
  });
  const signature = signPayload(encodedPayload);

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt
  };
}

async function resolveSessionUser(payload) {
  const sessionUser =
    (payload?.userId && (await findUserById(payload.userId))) ||
    (payload?.email && (await findUserByEmail(payload.email)));

  if (!sessionUser) {
    throw new AppError(401, "Session token is invalid.", {
      code: "AUTH_INVALID_SESSION"
    });
  }

  if (!sessionUser.isActive) {
    throw new AppError(403, "User account is inactive.", {
      code: "AUTH_ACCOUNT_INACTIVE"
    });
  }

  return sessionUser;
}

async function verifySessionToken(token) {
  const normalizedToken = String(token || "").trim();

  if (!normalizedToken) {
    throw new AppError(401, "Authentication is required.", {
      code: "AUTH_REQUIRED"
    });
  }

  const [encodedPayload, signature] = normalizedToken.split(".");

  if (!encodedPayload || !signature || !verifySignature(encodedPayload, signature)) {
    throw new AppError(401, "Session token is invalid.", {
      code: "AUTH_INVALID_SESSION"
    });
  }

  let payload;

  try {
    payload = decodePayload(encodedPayload);
  } catch {
    throw new AppError(401, "Session token is invalid.", {
      code: "AUTH_INVALID_SESSION"
    });
  }

  if (!payload?.exp || payload.exp <= Date.now()) {
    throw new AppError(401, "Session token has expired.", {
      code: "AUTH_SESSION_EXPIRED"
    });
  }

  assertSessionTokenNotRevoked(normalizedToken);
  const user = await resolveSessionUser(payload);

  return {
    token: normalizedToken,
    expiresAt: payload.exp,
    user
  };
}

function validateLoginRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Request body must be a JSON object.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field: "body",
            message: "Send email and password in a JSON object."
          }
        ]
      }
    });
  }

  const email = normalizeEmail(body.email);
  const password = String(body.password || "").trim();
  const validationErrors = [];

  if (!email) {
    validationErrors.push({
      field: "email",
      message: "Email is required."
    });
  }

  if (!password) {
    validationErrors.push({
      field: "password",
      message: "Password is required."
    });
  }

  if (validationErrors.length > 0) {
    throw new AppError(400, "Login validation failed.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: validationErrors
      }
    });
  }

  return {
    email,
    password
  };
}

async function login(body) {
  const credentials = validateLoginRequest(body);
  const user = await findUserByEmail(credentials.email, {
    includePasswordHash: true
  });

  if (!user) {
    throw new AppError(401, "Email or password is incorrect.", {
      code: "AUTH_INVALID_CREDENTIALS"
    });
  }

  if (!user.isActive) {
    throw new AppError(403, "User account is inactive.", {
      code: "AUTH_ACCOUNT_INACTIVE"
    });
  }

  const passwordMatches = await verifyPassword(
    credentials.password,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new AppError(401, "Email or password is incorrect.", {
      code: "AUTH_INVALID_CREDENTIALS"
    });
  }

  const session = createSessionToken(user);

  return buildAuthResponse({
    token: session.token,
    expiresAt: session.expiresAt,
    user
  });
}

async function getCurrentSession(authorizationHeader) {
  const session = await verifySessionToken(
    extractBearerToken(authorizationHeader)
  );

  return buildAuthResponse(session);
}

async function logout(authorizationHeader) {
  const session = await verifySessionToken(
    extractBearerToken(authorizationHeader)
  );

  revokeSessionToken(session.token, session.expiresAt);

  return {
    loggedOut: true,
    user: buildUserResponse(session.user),
    capabilities: buildAppCapabilities()
  };
}

module.exports = {
  buildUserResponse,
  extractBearerToken,
  getCurrentSession,
  login,
  logout,
  revokeSessionToken,
  verifySessionToken
};
