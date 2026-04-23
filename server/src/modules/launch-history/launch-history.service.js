const config = require("../../config/env");
const AppError = require("../../utils/app-error");
const {
  assertBrandAccess,
  canAccessUnscopedHistoryRecord,
  getAccessibleBrandIds,
  isAdminUser
} = require("../auth/authorization.service");
const { buildUserResponse } = require("../auth/auth.service");
const {
  getRecordById,
  insertRecord,
  listRecords
} = require("./launch-history.data");

const SUPPORTED_HISTORY_TYPES = new Set([
  "dry_run",
  "single_launch",
  "bulk_launch"
]);
const SUPPORTED_HISTORY_STATUSES = new Set(["success", "failed", "blocked"]);
const BLOCKED_LAUNCH_ERROR_CODES = new Set([
  "LAUNCH_WRITE_DISABLED",
  "VALIDATION_ERROR"
]);

function normalizeRequiredString(value) {
  const normalizedValue = String(value || "").trim();

  return normalizedValue || null;
}

function normalizeStringList(values) {
  return Array.isArray(values)
    ? values.map((value) => normalizeRequiredString(value)).filter(Boolean)
    : [];
}

function normalizeNumber(value) {
  return Number.isFinite(value) ? value : null;
}

function summarizeUser(user) {
  return user ? buildUserResponse(user) : null;
}

function summarizeCreatives(creatives) {
  return Array.isArray(creatives)
    ? creatives.map((creative) => ({
        id: normalizeRequiredString(creative?.id),
        name: normalizeRequiredString(creative?.name),
        provider: normalizeRequiredString(creative?.provider),
        format: normalizeRequiredString(creative?.format),
        width: normalizeNumber(creative?.width),
        height: normalizeNumber(creative?.height),
        bytes: normalizeNumber(creative?.bytes)
      }))
    : [];
}

function summarizeIdentity(identity) {
  return {
    facebookPageId: normalizeRequiredString(identity?.facebookPageId),
    instagramAccountId: normalizeRequiredString(identity?.instagramAccountId),
    leadFormId: normalizeRequiredString(identity?.leadFormId)
  };
}

function summarizeRequestBody(body) {
  return {
    brandId: normalizeRequiredString(body?.brandId),
    campaignId: normalizeRequiredString(body?.campaignId),
    adSetIds: normalizeStringList(body?.adSetIds),
    adName: normalizeRequiredString(body?.copy?.adName),
    identity: summarizeIdentity(body?.identity),
    creatives: summarizeCreatives(body?.creatives)
  };
}

function summarizeValidationFields(fields) {
  return Array.isArray(fields)
    ? fields.map((field) => ({
        field: normalizeRequiredString(field?.field),
        message: normalizeRequiredString(field?.message)
      }))
    : [];
}

function summarizeError(error) {
  if (!error) {
    return null;
  }

  const validationFields = summarizeValidationFields(error.details?.fields);

  return {
    code: normalizeRequiredString(error.code) || "REQUEST_ERROR",
    message: normalizeRequiredString(error.message) || "Request failed.",
    step: normalizeRequiredString(error.details?.step),
    fields: validationFields.length > 0 ? validationFields : undefined
  };
}

function determineHistoryMode(type, requestSummary, result) {
  if (type === "single_launch") {
    return "single";
  }

  if (type === "bulk_launch") {
    return "bulk";
  }

  if (result?.mode) {
    return result.mode;
  }

  if (requestSummary.adSetIds.length > 1) {
    return "bulk";
  }

  if (requestSummary.adSetIds.length === 1) {
    return "single";
  }

  return null;
}

function determineAttemptStatus(type, error) {
  if (!error) {
    return "success";
  }

  if (
    (type === "single_launch" || type === "bulk_launch") &&
    BLOCKED_LAUNCH_ERROR_CODES.has(error.code)
  ) {
    return "blocked";
  }

  return "failed";
}

function buildSuccessMetadata(type, result) {
  if (!result) {
    return {
      message: null,
      meta: {
        adCreativeId: null,
        adId: null
      },
      summary: null
    };
  }

  if (type === "dry_run") {
    return {
      message: normalizeRequiredString(result.message),
      meta: {
        adCreativeId: null,
        adId: null
      },
      summary: result.summary || null
    };
  }

  if (type === "bulk_launch") {
    return {
      message: normalizeRequiredString(result.message),
      meta: {
        adCreativeId: null,
        adId: null
      },
      summary: result.summary || null
    };
  }

  return {
    message: normalizeRequiredString(result.message),
    meta: {
      adCreativeId: normalizeRequiredString(result.adCreativeId),
      adId: normalizeRequiredString(result.adId)
    },
    summary: null
  };
}

function buildContextSummary(result) {
  if (!result?.context) {
    return {
      brandName: null,
      campaignName: null
    };
  }

  return {
    brandName: normalizeRequiredString(result.context.brand?.name),
    campaignName: normalizeRequiredString(result.context.campaign?.name)
  };
}

function summarizeLaunchResults(results) {
  return Array.isArray(results)
    ? results.map((result) => ({
        adSetId: normalizeRequiredString(result?.adSetId),
        adSetName: normalizeRequiredString(result?.adSetName),
        adCreativeId: normalizeRequiredString(result?.adCreativeId),
        adId: normalizeRequiredString(result?.adId),
        adName: normalizeRequiredString(result?.adName),
        status: normalizeRequiredString(result?.status)
      }))
    : [];
}

function buildHistoryRecord({ type, user, requestBody, result, error }) {
  const requestSummary = summarizeRequestBody(requestBody);
  const status = determineAttemptStatus(type, error);
  const successMetadata = buildSuccessMetadata(type, result);
  const contextSummary = buildContextSummary(result);

  return {
    type,
    mode: determineHistoryMode(type, requestSummary, result),
    status,
    user: summarizeUser(user),
    brandId: requestSummary.brandId,
    brandName: contextSummary.brandName,
    campaignId: requestSummary.campaignId,
    campaignName: contextSummary.campaignName,
    adSetIds: requestSummary.adSetIds,
    adName: requestSummary.adName,
    identity: requestSummary.identity,
    creatives: requestSummary.creatives,
    results: summarizeLaunchResults(result?.results || error?.details?.results),
    launchWriteEnabled: config.launchWriteEnabled,
    meta: successMetadata.meta,
    error: summarizeError(error),
    message: successMetadata.message,
    summary: successMetadata.summary
  };
}

async function recordDryRunAttempt({ user, requestBody, result, error }) {
  return insertRecord(
    buildHistoryRecord({
      type: "dry_run",
      user,
      requestBody,
      result,
      error
    })
  );
}

async function recordSingleLaunchAttempt({ user, requestBody, result, error }) {
  return insertRecord(
    buildHistoryRecord({
      type: "single_launch",
      user,
      requestBody,
      result,
      error
    })
  );
}

async function recordBulkLaunchAttempt({ user, requestBody, result, error }) {
  return insertRecord(
    buildHistoryRecord({
      type: "bulk_launch",
      user,
      requestBody,
      result,
      error
    })
  );
}

function validateOptionalFilter(value, field, supportedValues) {
  if (value === undefined) {
    return null;
  }

  const normalizedValue = normalizeRequiredString(value);

  if (!normalizedValue) {
    throw new AppError(400, "Launch history query validation failed.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field,
            message: `${field} must not be empty when provided.`
          }
        ]
      }
    });
  }

  if (supportedValues && !supportedValues.has(normalizedValue)) {
    throw new AppError(400, "Launch history query validation failed.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field,
            message: `${field} must be one of: ${[...supportedValues].join(", ")}.`
          }
        ]
      }
    });
  }

  return normalizedValue;
}

function buildFilters(query = {}) {
  return {
    type: validateOptionalFilter(query.type, "type", SUPPORTED_HISTORY_TYPES),
    status: validateOptionalFilter(
      query.status,
      "status",
      SUPPORTED_HISTORY_STATUSES
    ),
    brandId: validateOptionalFilter(query.brandId, "brandId")
  };
}

async function listLaunchHistory(query, authUser) {
  const filters = buildFilters(query);

  if (filters.brandId) {
    assertBrandAccess(authUser, filters.brandId);
  } else {
    const accessibleBrandIds = getAccessibleBrandIds(authUser);

    if (Array.isArray(accessibleBrandIds)) {
      filters.brandIds = accessibleBrandIds;
    }
  }

  const items = await listRecords(filters);

  return {
    items,
    meta: {
      count: items.length,
      filters
    }
  };
}

async function getLaunchHistoryRecord(recordId, authUser) {
  const normalizedRecordId = normalizeRequiredString(recordId);

  if (!normalizedRecordId) {
    throw new AppError(400, "Launch history id is required.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field: "id",
            message: "Provide a non-empty launch history id."
          }
        ]
      }
    });
  }

  const record = await getRecordById(normalizedRecordId);

  if (!record) {
    throw new AppError(404, "Launch history record was not found.", {
      code: "LAUNCH_HISTORY_NOT_FOUND"
    });
  }

  if (record.brandId) {
    assertBrandAccess(authUser, record.brandId);
  } else if (!isAdminUser(authUser) && !canAccessUnscopedHistoryRecord(authUser, record)) {
    throw new AppError(403, "You do not have access to this launch history record.", {
      code: "BRAND_ACCESS_DENIED"
    });
  }

  return {
    record
  };
}

module.exports = {
  getLaunchHistoryRecord,
  listLaunchHistory,
  recordBulkLaunchAttempt,
  recordDryRunAttempt,
  recordSingleLaunchAttempt
};
