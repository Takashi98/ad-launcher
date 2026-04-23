const crypto = require("crypto");
const { promisify } = require("util");
const mongoose = require("mongoose");

const config = require("../../config/env");
const {
  USER_ROLES,
  normalizeAllowedBrandIds,
  normalizeRole
} = require("../auth/authorization.service");
const User = require("./user.model");

const scryptAsync = promisify(crypto.scrypt);
const PASSWORD_HASH_PREFIX = "scrypt";
const PASSWORD_HASH_KEY_LENGTH = 64;

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeUserDocument(user, options = {}) {
  if (!user) {
    return null;
  }

  const normalizedUser = {
    id: String(user._id || user.id || ""),
    name: String(user.name || "").trim(),
    email: normalizeEmail(user.email),
    role: normalizeRole(user.role),
    isActive: Boolean(user.isActive),
    allowedBrandIds: normalizeAllowedBrandIds(user.allowedBrandIds),
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null
  };

  if (options.includePasswordHash) {
    normalizedUser.passwordHash = String(user.passwordHash || "");
  }

  return normalizedUser;
}

async function hashPassword(password) {
  const normalizedPassword = String(password || "");
  const salt = crypto.randomBytes(16).toString("base64url");
  const derivedKey = await scryptAsync(
    normalizedPassword,
    salt,
    PASSWORD_HASH_KEY_LENGTH
  );

  return `${PASSWORD_HASH_PREFIX}$${salt}$${Buffer.from(derivedKey).toString("base64url")}`;
}

async function verifyPassword(password, passwordHash) {
  const [prefix, salt, encodedHash] = String(passwordHash || "").split("$");

  if (
    prefix !== PASSWORD_HASH_PREFIX ||
    !salt ||
    !encodedHash ||
    !String(password || "")
  ) {
    return false;
  }

  const expectedHashBuffer = Buffer.from(encodedHash, "base64url");
  const derivedKey = await scryptAsync(
    String(password || ""),
    salt,
    expectedHashBuffer.length
  );
  const derivedKeyBuffer = Buffer.from(derivedKey);

  return (
    derivedKeyBuffer.length === expectedHashBuffer.length &&
    crypto.timingSafeEqual(derivedKeyBuffer, expectedHashBuffer)
  );
}

function getBootstrapAdminConfig() {
  return {
    email: normalizeEmail(config.authUserEmail),
    password: String(config.authUserPassword || ""),
    name: String(config.authUserName || "DFY Internal Admin").trim(),
    role:
      normalizeRole(config.authUserRole) === USER_ROLES.admin
        ? USER_ROLES.admin
        : USER_ROLES.admin
  };
}

async function findUserByEmail(email, options = {}) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    return null;
  }

  const user = await User.findOne({
    email: normalizedEmail
  }).exec();

  return normalizeUserDocument(user, options);
}

async function findUserById(userId, options = {}) {
  const normalizedUserId = String(userId || "").trim();

  if (!normalizedUserId || !mongoose.Types.ObjectId.isValid(normalizedUserId)) {
    return null;
  }

  const user = await User.findById(normalizedUserId).exec();

  return normalizeUserDocument(user, options);
}

async function ensureInitialAdminUser() {
  const adminConfig = getBootstrapAdminConfig();
  const existingAdmin = await User.findOne({
    role: {
      $in: [USER_ROLES.admin, "internal-admin"]
    }
  }).exec();

  if (existingAdmin) {
    if (normalizeRole(existingAdmin.role) !== existingAdmin.role) {
      existingAdmin.role = normalizeRole(existingAdmin.role);
      await existingAdmin.save();

      return {
        action: "updated",
        user: normalizeUserDocument(existingAdmin)
      };
    }

    return {
      action: "skipped",
      user: normalizeUserDocument(existingAdmin)
    };
  }

  const passwordHash = await hashPassword(adminConfig.password);
  const existingBootstrapUser = await User.findOne({
    email: adminConfig.email
  }).exec();

  if (existingBootstrapUser) {
    existingBootstrapUser.name = adminConfig.name;
    existingBootstrapUser.role = adminConfig.role;
    existingBootstrapUser.isActive = true;
    existingBootstrapUser.passwordHash = passwordHash;
    existingBootstrapUser.allowedBrandIds = normalizeAllowedBrandIds(
      existingBootstrapUser.allowedBrandIds
    );
    await existingBootstrapUser.save();

    return {
      action: "updated",
      user: normalizeUserDocument(existingBootstrapUser)
    };
  }

  const user = await User.create({
    name: adminConfig.name,
    email: adminConfig.email,
    passwordHash,
    role: adminConfig.role,
    isActive: true,
    allowedBrandIds: []
  });

  return {
    action: "created",
    user: normalizeUserDocument(user)
  };
}

module.exports = {
  ensureInitialAdminUser,
  findUserByEmail,
  findUserById,
  getBootstrapAdminConfig,
  hashPassword,
  normalizeEmail,
  normalizeUserDocument,
  verifyPassword
};
