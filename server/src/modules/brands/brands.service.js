const config = require("../../config/env");
const AppError = require("../../utils/app-error");
const { getCampaignsForBrand } = require("../campaigns/campaigns.data");
const {
  assertAdminAccess,
  assertBrandAccess,
  filterBrandsForUser
} = require("../auth/authorization.service");
const { brands: seededBrands } = require("./brands.data");
const Brand = require("./brand.model");

const BRAND_CREATE_FIELDS = new Set([
  "name",
  "description",
  "metaAdAccountId",
  "isActive"
]);
const BRAND_UPDATE_FIELDS = new Set([
  "name",
  "description",
  "metaAdAccountId",
  "isActive"
]);

function byName(left, right) {
  return left.name.localeCompare(right.name);
}

function normalizeRequiredString(value) {
  return String(value || "").trim();
}

function normalizeOptionalString(value) {
  return normalizeRequiredString(value);
}

function normalizeMetaAdAccountId(value) {
  return normalizeRequiredString(value);
}

function normalizeMetaAdAccountIdForMeta(value) {
  const normalizedValue = normalizeMetaAdAccountId(value).replace(/^act_/i, "");

  return normalizedValue ? `act_${normalizedValue}` : "";
}

function normalizeBrandId(value) {
  return normalizeRequiredString(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildValidationError(fields, message = "Brand validation failed.") {
  throw new AppError(400, message, {
    code: "VALIDATION_ERROR",
    details: {
      fields
    }
  });
}

function buildConflictError(code, message, field, fieldMessage, details = {}) {
  throw new AppError(409, message, {
    code,
    details: {
      fields: [
        {
          field,
          message: fieldMessage
        }
      ],
      ...details
    }
  });
}

function normalizeBrandDocument(brand) {
  if (!brand) {
    return null;
  }

  return {
    id: normalizeRequiredString(brand.id),
    name: normalizeRequiredString(brand.name),
    description: normalizeOptionalString(brand.description),
    metaAdAccountId: normalizeMetaAdAccountId(brand.metaAdAccountId),
    isActive: Boolean(brand.isActive),
    vertical: normalizeOptionalString(brand.vertical),
    market: normalizeOptionalString(brand.market),
    primaryObjective: normalizeOptionalString(brand.primaryObjective),
    adAccountName: normalizeOptionalString(brand.adAccountName),
    pageName: normalizeOptionalString(brand.pageName),
    instagramHandle: normalizeOptionalString(brand.instagramHandle),
    leadForms: Array.isArray(brand.leadForms)
      ? brand.leadForms.map((leadForm) => normalizeRequiredString(leadForm)).filter(Boolean)
      : [],
    createdAt: brand.createdAt || null,
    updatedAt: brand.updatedAt || null
  };
}

function buildBrandResponse(brand) {
  const campaigns = getCampaignsForBrand(brand.id);
  const activeCampaignCount = campaigns.filter(
    (campaign) => campaign.status === "active"
  ).length;
  const adAccountName =
    normalizeOptionalString(brand.adAccountName) ||
    normalizeMetaAdAccountId(brand.metaAdAccountId) ||
    "Meta ad account mapping pending";

  return {
    id: brand.id,
    name: brand.name,
    vertical: brand.vertical || "Brand mapping",
    market: brand.market || "Internal brand",
    primaryObjective: brand.primaryObjective || "Not set",
    summary:
      brand.description ||
      "Admin-managed brand record ready for campaign and asset mapping.",
    adAccount: {
      id: normalizeMetaAdAccountId(brand.metaAdAccountId),
      name: adAccountName
    },
    identity: {
      facebookPageName: brand.pageName || "Page mapping pending",
      instagramHandle: brand.instagramHandle || "Instagram mapping pending"
    },
    leadForms: Array.isArray(brand.leadForms) ? brand.leadForms : [],
    stats: {
      activeCampaignCount
    }
  };
}

function buildAdminBrandResponse(brand) {
  const normalizedBrand = normalizeBrandDocument(brand);

  return {
    id: normalizedBrand.id,
    name: normalizedBrand.name,
    description: normalizedBrand.description,
    metaAdAccountId: normalizedBrand.metaAdAccountId,
    isActive: normalizedBrand.isActive,
    createdAt: normalizedBrand.createdAt,
    updatedAt: normalizedBrand.updatedAt
  };
}

function normalizeSeedBrand(seedBrand) {
  return {
    id: seedBrand.id,
    name: seedBrand.name,
    description: seedBrand.summary || "",
    metaAdAccountId: seedBrand.adAccountId || "",
    isActive: true,
    vertical: seedBrand.vertical || "",
    market: seedBrand.market || "",
    primaryObjective: seedBrand.primaryObjective || "",
    adAccountName: seedBrand.adAccountName || "",
    pageName: seedBrand.pageName || "",
    instagramHandle: seedBrand.instagramHandle || "",
    leadForms: Array.isArray(seedBrand.leadForms) ? seedBrand.leadForms : []
  };
}

async function ensureMetaAdAccountIdAvailable(metaAdAccountId, currentBrandId = null) {
  const normalizedMetaAdAccountId = normalizeMetaAdAccountId(metaAdAccountId);

  if (!normalizedMetaAdAccountId) {
    return;
  }

  const existingBrand = await Brand.findOne({
    metaAdAccountId: normalizedMetaAdAccountId
  }).exec();

  if (existingBrand && existingBrand.id !== currentBrandId) {
    buildConflictError(
      "BRAND_META_ACCOUNT_ID_EXISTS",
      "That Meta ad account id is already mapped to another brand.",
      "metaAdAccountId",
      "Meta ad account id is already in use.",
      {
        metaAdAccountId: normalizedMetaAdAccountId,
        brandId: existingBrand.id
      }
    );
  }
}

async function ensureBrandIdAvailable(brandId) {
  const existingBrand = await Brand.findOne({
    id: brandId
  }).exec();

  if (existingBrand) {
    buildConflictError(
      "BRAND_ID_EXISTS",
      "A brand with that generated id already exists.",
      "name",
      "Choose a different brand name because this id is already in use.",
      {
        brandId
      }
    );
  }
}

function validateBrandCreate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    buildValidationError([
      {
        field: "body",
        message: "Send brand creation values in a JSON object."
      }
    ], "Brand creation validation failed.");
  }

  const providedFields = Object.keys(body);
  const unknownFields = providedFields.filter(
    (field) => !BRAND_CREATE_FIELDS.has(field)
  );

  if (unknownFields.length > 0) {
    buildValidationError(
      [
        {
          field: "body",
          message: `Unknown create fields: ${unknownFields.join(", ")}.`
        }
      ],
      "Brand creation validation failed."
    );
  }

  const validationErrors = [];
  const normalizedName = normalizeRequiredString(body.name);
  const normalizedDescription = normalizeOptionalString(body.description);
  const normalizedMetaAdAccountId = normalizeMetaAdAccountId(body.metaAdAccountId);
  const generatedId = normalizeBrandId(normalizedName);
  const updates = {};

  if (!normalizedName) {
    validationErrors.push({
      field: "name",
      message: "Name is required."
    });
  } else {
    updates.name = normalizedName;
  }

  if (!generatedId) {
    validationErrors.push({
      field: "name",
      message: "Name must contain letters or numbers to generate a brand id."
    });
  } else {
    updates.id = generatedId;
  }

  updates.description = normalizedDescription;
  updates.metaAdAccountId = normalizedMetaAdAccountId;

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
    buildValidationError(validationErrors, "Brand creation validation failed.");
  }

  return updates;
}

function validateBrandUpdate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    buildValidationError([
      {
        field: "body",
        message: "Send brand updates in a JSON object."
      }
    ]);
  }

  const providedFields = Object.keys(body);
  const unknownFields = providedFields.filter(
    (field) => !BRAND_UPDATE_FIELDS.has(field)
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
        message: "Provide at least one brand field to update."
      }
    ]);
  }

  const validationErrors = [];
  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, "name")) {
    const normalizedName = normalizeRequiredString(body.name);

    if (!normalizedName) {
      validationErrors.push({
        field: "name",
        message: "Name is required."
      });
    } else {
      updates.name = normalizedName;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "description")) {
    updates.description = normalizeOptionalString(body.description);
  }

  if (Object.prototype.hasOwnProperty.call(body, "metaAdAccountId")) {
    updates.metaAdAccountId = normalizeMetaAdAccountId(body.metaAdAccountId);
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

  if (validationErrors.length > 0) {
    buildValidationError(validationErrors);
  }

  return updates;
}

async function ensureInitialBrands() {
  const seededBrandDocuments = seededBrands.map(normalizeSeedBrand);
  const existingBrandIds = new Set(
    (
      await Brand.find({
        id: {
          $in: seededBrandDocuments.map((brand) => brand.id)
        }
      })
        .select({ id: 1 })
        .lean()
        .exec()
    ).map((brand) => brand.id)
  );
  const brandsToCreate = seededBrandDocuments.filter(
    (brand) => !existingBrandIds.has(brand.id)
  );

  if (brandsToCreate.length === 0) {
    return {
      action: "skipped",
      count: 0
    };
  }

  await Brand.insertMany(brandsToCreate, {
    ordered: false
  });

  return {
    action: "created",
    count: brandsToCreate.length
  };
}

async function findBrandsByIds(brandIds) {
  const normalizedBrandIds = [
    ...new Set(
      (Array.isArray(brandIds) ? brandIds : [])
        .map((brandId) => normalizeRequiredString(brandId))
        .filter(Boolean)
    )
  ];

  if (normalizedBrandIds.length === 0) {
    return [];
  }

  const brands = await Brand.find({
    id: {
      $in: normalizedBrandIds
    }
  }).exec();

  return brands.map(normalizeBrandDocument);
}

async function listBrands(authUser) {
  const brands = (await Brand.find({
    isActive: true
  })
    .sort({
      name: 1
    })
    .exec())
    .map(normalizeBrandDocument);
  const items = filterBrandsForUser(authUser, brands)
    .sort(byName)
    .map(buildBrandResponse);

  return {
    items,
    meta: {
      count: items.length
    }
  };
}

async function listBrandsForAdmin(authUser) {
  assertAdminAccess(authUser);

  const brands = await Brand.find({})
    .sort({
      name: 1
    })
    .exec();
  const items = brands.map(buildAdminBrandResponse);

  return {
    items,
    meta: {
      count: items.length
    }
  };
}

async function getBrandOrThrow(brandId, options = {}) {
  const normalizedBrandId = normalizeRequiredString(brandId);
  const brand = normalizedBrandId
    ? await Brand.findOne({
        id: normalizedBrandId
      }).exec()
    : null;

  if (!brand) {
    throw new AppError(404, `Brand ${brandId} was not found.`, {
      code: "BRAND_NOT_FOUND",
      details: {
        brandId: normalizedBrandId || brandId
      }
    });
  }

  const normalizedBrand = normalizeBrandDocument(brand);

  if (options.user) {
    assertBrandAccess(options.user, normalizedBrand.id);
  }

  return normalizedBrand;
}

async function getBrandMetaAccountContextOrThrow(brandOrId, options = {}) {
  const brand =
    typeof brandOrId === "string"
      ? await getBrandOrThrow(brandOrId, options)
      : normalizeBrandDocument(brandOrId);

  if (!brand) {
    throw new AppError(404, "Brand was not found.", {
      code: "BRAND_NOT_FOUND"
    });
  }

  if (options.user && typeof brandOrId !== "string") {
    assertBrandAccess(options.user, brand.id);
  }

  const normalizedMetaAdAccountId = normalizeMetaAdAccountIdForMeta(
    brand.metaAdAccountId
  );

  if (!normalizedMetaAdAccountId) {
    throw new AppError(
      409,
      `${brand.name} does not have a Meta ad account mapping yet.`,
      {
        code: "BRAND_META_ACCOUNT_NOT_CONFIGURED",
        details: {
          brandId: brand.id,
          fields: [
            {
              field: "metaAdAccountId",
              message:
                "Select a brand that already has a Meta ad account mapping."
            }
          ]
        }
      }
    );
  }

  if (!/^act_\d+$/.test(normalizedMetaAdAccountId)) {
    throw new AppError(
      409,
      `${brand.name} has an invalid Meta ad account mapping.`,
      {
        code: "BRAND_META_ACCOUNT_INVALID",
        details: {
          brandId: brand.id,
          metaAdAccountId: normalizedMetaAdAccountId,
          fields: [
            {
              field: "metaAdAccountId",
              message:
                "The selected brand has an invalid Meta ad account id format."
            }
          ]
        }
      }
    );
  }

  return {
    brand,
    adAccountId: normalizedMetaAdAccountId
  };
}

async function createBrand(body, authUser) {
  assertAdminAccess(authUser);

  const brandData = validateBrandCreate(body);
  await ensureBrandIdAvailable(brandData.id);
  await ensureMetaAdAccountIdAvailable(brandData.metaAdAccountId);

  const brand = await Brand.create({
    id: brandData.id,
    name: brandData.name,
    description: brandData.description,
    metaAdAccountId: brandData.metaAdAccountId,
    isActive: brandData.isActive
  });

  return {
    brand: buildAdminBrandResponse(brand)
  };
}

async function updateBrand(brandId, body, authUser) {
  assertAdminAccess(authUser);

  const normalizedBrandId = normalizeRequiredString(brandId);

  if (!normalizedBrandId) {
    buildValidationError([
      {
        field: "id",
        message: "Brand id is required."
      }
    ]);
  }

  const updates = validateBrandUpdate(body);
  const brand = await Brand.findOne({
    id: normalizedBrandId
  }).exec();

  if (!brand) {
    throw new AppError(404, `Brand ${normalizedBrandId} was not found.`, {
      code: "BRAND_NOT_FOUND",
      details: {
        brandId: normalizedBrandId
      }
    });
  }

  if (Object.prototype.hasOwnProperty.call(updates, "metaAdAccountId")) {
    await ensureMetaAdAccountIdAvailable(updates.metaAdAccountId, brand.id);
    brand.metaAdAccountId = updates.metaAdAccountId;
  }

  if (Object.prototype.hasOwnProperty.call(updates, "name")) {
    brand.name = updates.name;
  }

  if (Object.prototype.hasOwnProperty.call(updates, "description")) {
    brand.description = updates.description;
  }

  if (Object.prototype.hasOwnProperty.call(updates, "isActive")) {
    brand.isActive = updates.isActive;
  }

  await brand.save();

  return {
    brand: buildAdminBrandResponse(brand)
  };
}

async function getMetaSourceBrandOrThrow() {
  const configuredBrandId = normalizeRequiredString(config.metaBrandId);

  if (configuredBrandId) {
    const configuredBrand = await Brand.findOne({
      id: configuredBrandId
    }).exec();

    if (!configuredBrand) {
      throw new AppError(500, "META_BRAND_ID does not match a known brand.", {
        code: "META_BRAND_CONFIG_INVALID",
        details: {
          metaBrandId: configuredBrandId
        }
      });
    }

    return normalizeBrandDocument(configuredBrand);
  }

  const matchedBrand =
    (await Brand.findOne({
      metaAdAccountId: normalizeMetaAdAccountId(config.metaAdAccountId)
    }).exec()) ||
    (await Brand.findOne({})
      .sort({
        name: 1
      })
      .exec());

  if (!matchedBrand) {
    throw new AppError(500, "No brands are available for Meta source validation.", {
      code: "META_BRAND_CONFIG_INVALID"
    });
  }

  return normalizeBrandDocument(matchedBrand);
}

module.exports = {
  createBrand,
  ensureInitialBrands,
  findBrandsByIds,
  getBrandOrThrow,
  getBrandMetaAccountContextOrThrow,
  getMetaSourceBrandOrThrow,
  listBrands,
  listBrandsForAdmin,
  normalizeBrandDocument,
  updateBrand
};
