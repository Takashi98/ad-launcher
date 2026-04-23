const AppError = require("../../utils/app-error");

const USER_ROLES = Object.freeze({
  admin: "admin",
  operator: "operator",
  viewer: "viewer"
});

const LEGACY_ROLE_ALIASES = Object.freeze({
  "internal-admin": USER_ROLES.admin
});

const LAUNCH_ALLOWED_ROLES = new Set([USER_ROLES.admin, USER_ROLES.operator]);

function normalizeRequiredString(value) {
  const normalizedValue = String(value || "").trim();

  return normalizedValue || "";
}

function normalizeEmail(value) {
  return normalizeRequiredString(value).toLowerCase();
}

function normalizeRole(role) {
  const normalizedRole = normalizeRequiredString(role).toLowerCase();

  if (!normalizedRole) {
    return USER_ROLES.viewer;
  }

  return LEGACY_ROLE_ALIASES[normalizedRole] || normalizedRole;
}

function normalizeAllowedBrandIds(allowedBrandIds) {
  return [
    ...new Set(
      Array.isArray(allowedBrandIds)
        ? allowedBrandIds
            .map((brandId) => normalizeRequiredString(brandId))
            .filter(Boolean)
        : []
    )
  ];
}

function isAdminUser(user) {
  return normalizeRole(user?.role) === USER_ROLES.admin;
}

function assertAdminAccess(user) {
  if (isAdminUser(user)) {
    return;
  }

  throw new AppError(403, "You do not have permission to access admin tools.", {
    code: "ADMIN_PERMISSION_DENIED",
    details: {
      requiredRoles: [USER_ROLES.admin]
    }
  });
}

function canLaunchAds(user) {
  return LAUNCH_ALLOWED_ROLES.has(normalizeRole(user?.role));
}

function hasBrandAccess(user, brandId) {
  const normalizedBrandId = normalizeRequiredString(brandId);

  if (!normalizedBrandId) {
    return false;
  }

  if (isAdminUser(user)) {
    return true;
  }

  return normalizeAllowedBrandIds(user?.allowedBrandIds).includes(normalizedBrandId);
}

function filterBrandsForUser(user, brands) {
  if (isAdminUser(user)) {
    return [...brands];
  }

  return brands.filter((brand) => hasBrandAccess(user, brand.id));
}

function getAccessibleBrandIds(user) {
  if (isAdminUser(user)) {
    return null;
  }

  return normalizeAllowedBrandIds(user?.allowedBrandIds);
}

function assertBrandAccess(user, brandId) {
  if (hasBrandAccess(user, brandId)) {
    return;
  }

  throw new AppError(403, "You do not have access to this brand.", {
    code: "BRAND_ACCESS_DENIED",
    details: {
      brandId: normalizeRequiredString(brandId) || null
    }
  });
}

function assertLaunchPermission(user) {
  if (canLaunchAds(user)) {
    return;
  }

  throw new AppError(403, "You do not have permission to review or launch ads.", {
    code: "LAUNCH_PERMISSION_DENIED",
    details: {
      requiredRoles: [...LAUNCH_ALLOWED_ROLES]
    }
  });
}

function canAccessUnscopedHistoryRecord(user, record) {
  if (isAdminUser(user)) {
    return true;
  }

  return normalizeEmail(record?.user?.email) === normalizeEmail(user?.email);
}

module.exports = {
  USER_ROLES,
  assertAdminAccess,
  assertBrandAccess,
  assertLaunchPermission,
  canAccessUnscopedHistoryRecord,
  canLaunchAds,
  filterBrandsForUser,
  getAccessibleBrandIds,
  hasBrandAccess,
  isAdminUser,
  normalizeAllowedBrandIds,
  normalizeRole
};
