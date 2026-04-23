const crypto = require("crypto");

const config = require("../../config/env");
const AppError = require("../../utils/app-error");

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function getInternalUserConfig() {
  return {
    email: normalizeEmail(config.authUserEmail),
    password: String(config.authUserPassword || ""),
    name: String(config.authUserName || "DFY Internal Admin").trim(),
    role: String(config.authUserRole || "internal-admin").trim()
  };
}

function getSessionSecret() {
  return String(config.authSessionSecret || "").trim();
}

function getSessionDurationMs() {
  const durationHours = Number(config.authSessionDurationHours);

  return Math.max(1, Number.isFinite(durationHours) ? durationHours : 12) * 60 * 60 * 1000;
}

function buildUserResponse(userConfig) {
  return {
    email: userConfig.email,
    name: userConfig.name,
    role: userConfig.role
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

function buildAuthResponse({ token, expiresAt, user }) {
  return {
    user: buildUserResponse(user),
    session: buildSessionResponse({
      token,
      expiresAt
    })
  };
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

function verifySessionToken(token) {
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

  const internalUser = getInternalUserConfig();

  if (normalizeEmail(payload.email) !== internalUser.email) {
    throw new AppError(401, "Session token is invalid.", {
      code: "AUTH_INVALID_SESSION"
    });
  }

  return {
    token: normalizedToken,
    expiresAt: payload.exp,
    user: internalUser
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
  const internalUser = getInternalUserConfig();

  if (
    credentials.email !== internalUser.email ||
    credentials.password !== internalUser.password
  ) {
    throw new AppError(401, "Email or password is incorrect.", {
      code: "AUTH_INVALID_CREDENTIALS"
    });
  }

  const session = createSessionToken(internalUser);

  return buildAuthResponse({
    token: session.token,
    expiresAt: session.expiresAt,
    user: internalUser
  });
}

async function getCurrentSession(authorizationHeader) {
  const session = verifySessionToken(extractBearerToken(authorizationHeader));

  return buildAuthResponse(session);
}

async function logout(authorizationHeader) {
  const session = verifySessionToken(extractBearerToken(authorizationHeader));

  return {
    loggedOut: true,
    user: buildUserResponse(session.user)
  };
}

module.exports = {
  buildUserResponse,
  extractBearerToken,
  getCurrentSession,
  login,
  logout,
  verifySessionToken
};
