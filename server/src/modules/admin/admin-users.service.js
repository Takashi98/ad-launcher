const mongoose = require("mongoose");
const AppError = require("../../utils/app-error");
const {
  USER_ROLES,
  assertAdminAccess,
  normalizeAllowedBrandIds,
  normalizeRole
} = require("../auth/authorization.service");
const { findBrandsByIds } = require("../brands/brands.service");
const User = require("../users/user.model");
const {
  hashPassword,
  normalizeEmail,
  normalizeUserDocument
} = require("../users/users.service");

const USER_CREATE_FIELDS = new Set([
  "name",
  "email",
  "password",
  "role",
  "allowedBrandIds",
  "isActive"
]);
const USER_UPDATE_FIELDS = new Set(["role", "allowedBrandIds", "isActive"]);
const VALID_ROLE_VALUES = Object.values(USER_ROLES);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeObjectId(value) {
  return String(value || "").trim();
}

function buildValidationError(fields, message = "User update validation failed.") {
  throw new AppError(400, message, {
    code: "VALIDATION_ERROR",
    details: {
      fields
    }
  });
}

function mapDuplicateEmailError(email) {
  return new AppError(409, "A user with that email already exists.", {
    code: "USER_EMAIL_EXISTS",
    details: {
      fields: [
        {
          field: "email",
          message: "Email is already in use."
        }
      ],
      email
    }
  });
}

async function validateAllowedBrandIds(allowedBrandIds, validationErrors) {
  if (!Array.isArray(allowedBrandIds)) {
    validationErrors.push({
      field: "allowedBrandIds",
      message: "allowedBrandIds must be an array."
    });

    return [];
  }

  const normalizedAllowedBrandIds = normalizeAllowedBrandIds(allowedBrandIds);
  const existingBrands = await findBrandsByIds(normalizedAllowedBrandIds);
  const existingBrandIds = new Set(existingBrands.map((brand) => brand.id));
  const unknownBrandIds = normalizedAllowedBrandIds.filter((brandId) => {
    return !existingBrandIds.has(brandId);
  });

  if (unknownBrandIds.length > 0) {
    validationErrors.push({
      field: "allowedBrandIds",
      message: `Unknown brand ids: ${unknownBrandIds.join(", ")}.`
    });
  }

  return normalizedAllowedBrandIds;
}

async function validateUserCreate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    buildValidationError([
      {
        field: "body",
        message: "Send user creation values in a JSON object."
      }
    ], "User creation validation failed.");
  }

  const providedFields = Object.keys(body);
  const unknownFields = providedFields.filter(
    (field) => !USER_CREATE_FIELDS.has(field)
  );

  if (unknownFields.length > 0) {
    buildValidationError(
      [
        {
          field: "body",
          message: `Unknown create fields: ${unknownFields.join(", ")}.`
        }
      ],
      "User creation validation failed."
    );
  }

  const validationErrors = [];
  const normalizedName = String(body.name || "").trim();
  const normalizedEmail = normalizeEmail(body.email);
  const normalizedPassword = String(body.password || "");
  const normalizedRole = normalizeRole(body.role);
  const updates = {};

  if (!normalizedName) {
    validationErrors.push({
      field: "name",
      message: "Name is required."
    });
  } else {
    updates.name = normalizedName;
  }

  if (!normalizedEmail) {
    validationErrors.push({
      field: "email",
      message: "Email is required."
    });
  } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
    validationErrors.push({
      field: "email",
      message: "Email must be a valid email address."
    });
  } else {
    updates.email = normalizedEmail;
  }

  if (!normalizedPassword.trim()) {
    validationErrors.push({
      field: "password",
      message: "Password is required."
    });
  } else if (normalizedPassword.length < 8) {
    validationErrors.push({
      field: "password",
      message: "Password must be at least 8 characters."
    });
  } else {
    updates.password = normalizedPassword;
  }

  if (!VALID_ROLE_VALUES.includes(normalizedRole)) {
    validationErrors.push({
      field: "role",
      message: `Role must be one of: ${VALID_ROLE_VALUES.join(", ")}.`
    });
  } else {
    updates.role = normalizedRole;
  }

  if (!Object.prototype.hasOwnProperty.call(body, "allowedBrandIds")) {
    validationErrors.push({
      field: "allowedBrandIds",
      message: "allowedBrandIds is required."
    });
  } else {
    updates.allowedBrandIds = await validateAllowedBrandIds(
      body.allowedBrandIds,
      validationErrors
    );
  }

  if (Object.prototype.hasOwnProperty.call(body, "isActive")) {
    if (typeof body.isActive !== "boolean") {
      validationErrors.push({
        field: "isActive",
        message: "isActive must be a boolean."
      });
    } else {
      updates.isActive = body.isActive;
    }
  } else {
    updates.isActive = true;
  }

  if (validationErrors.length > 0) {
    buildValidationError(validationErrors, "User creation validation failed.");
  }

  return updates;
}

async function validateUserUpdate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    buildValidationError([
      {
        field: "body",
        message: "Send user updates in a JSON object."
      }
    ]);
  }

  const providedFields = Object.keys(body);
  const unknownFields = providedFields.filter(
    (field) => !USER_UPDATE_FIELDS.has(field)
  );

  if (unknownFields.length > 0) {
    buildValidationError([
      {
        field: "body",
        message: `Unknown update fields: ${unknownFields.join(", ")}.`
      }
    ]);
  }

  if (providedFields.length === 0) {
    buildValidationError([
      {
        field: "body",
        message: "Provide at least one user field to update."
      }
    ]);
  }

  const validationErrors = [];
  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, "role")) {
    const normalizedRole = normalizeRole(body.role);

    if (!VALID_ROLE_VALUES.includes(normalizedRole)) {
      validationErrors.push({
        field: "role",
        message: `Role must be one of: ${VALID_ROLE_VALUES.join(", ")}.`
      });
    } else {
      updates.role = normalizedRole;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "isActive")) {
    if (typeof body.isActive !== "boolean") {
      validationErrors.push({
        field: "isActive",
        message: "isActive must be a boolean."
      });
    } else {
      updates.isActive = body.isActive;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "allowedBrandIds")) {
    updates.allowedBrandIds = await validateAllowedBrandIds(
      body.allowedBrandIds,
      validationErrors
    );
  }

  if (validationErrors.length > 0) {
    buildValidationError(validationErrors);
  }

  return updates;
}

async function createUser(body, authUser) {
  assertAdminAccess(authUser);

  const userData = await validateUserCreate(body);
  const existingUser = await User.findOne({
    email: userData.email
  }).exec();

  if (existingUser) {
    throw mapDuplicateEmailError(userData.email);
  }

  try {
    const passwordHash = await hashPassword(userData.password);
    const user = await User.create({
      name: userData.name,
      email: userData.email,
      passwordHash,
      role: userData.role,
      allowedBrandIds: userData.allowedBrandIds,
      isActive: userData.isActive
    });

    return {
      user: normalizeUserDocument(user)
    };
  } catch (error) {
    if (error?.code === 11000) {
      throw mapDuplicateEmailError(userData.email);
    }

    throw error;
  }
}

async function listUsers(authUser) {
  assertAdminAccess(authUser);

  const users = await User.find({})
    .sort({
      name: 1,
      email: 1
    })
    .exec();
  const items = users.map((user) => normalizeUserDocument(user));

  return {
    items,
    meta: {
      count: items.length
    }
  };
}

async function updateUser(userId, body, authUser) {
  assertAdminAccess(authUser);

  const normalizedUserId = normalizeObjectId(userId);

  if (!normalizedUserId) {
    buildValidationError([
      {
        field: "id",
        message: "User id is required."
      }
    ]);
  }

  if (!mongoose.Types.ObjectId.isValid(normalizedUserId)) {
    buildValidationError([
      {
        field: "id",
        message: "User id is invalid."
      }
    ]);
  }

  const updates = await validateUserUpdate(body);
  const user = await User.findById(normalizedUserId).exec();

  if (!user) {
    throw new AppError(404, "User was not found.", {
      code: "USER_NOT_FOUND",
      details: {
        userId: normalizedUserId
      }
    });
  }

  if (Object.prototype.hasOwnProperty.call(updates, "role")) {
    user.role = updates.role;
  }

  if (Object.prototype.hasOwnProperty.call(updates, "allowedBrandIds")) {
    user.allowedBrandIds = updates.allowedBrandIds;
  }

  if (Object.prototype.hasOwnProperty.call(updates, "isActive")) {
    user.isActive = updates.isActive;
  }

  await user.save();

  return {
    user: normalizeUserDocument(user)
  };
}

module.exports = {
  createUser,
  listUsers,
  updateUser
};
