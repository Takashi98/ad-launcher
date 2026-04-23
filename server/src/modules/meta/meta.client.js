const config = require("../../config/env");
const AppError = require("../../utils/app-error");

const META_GRAPH_BASE_URL = "https://graph.facebook.com";
const META_PAGE_LIMIT = 100;
const META_MAX_PAGE_COUNT = 25;
const TOKEN_ERROR_CODES = new Set([102, 190]);
const PERMISSION_ERROR_CODES = new Set([10, 200, 2635, 294, 298]);

function normalizeAdAccountId(adAccountId) {
  const trimmedAdAccountId = String(adAccountId || "").trim();

  if (!trimmedAdAccountId) {
    return "";
  }

  const normalizedAccountId = trimmedAdAccountId.replace(/^act_/, "");

  return `act_${normalizedAccountId}`;
}

function buildSafeConfigSnapshot() {
  const normalizedAdAccountId = normalizeAdAccountId(config.metaAdAccountId);

  return {
    accessTokenConfigured: Boolean(config.metaAccessToken.trim()),
    adAccountIdConfigured: Boolean(normalizedAdAccountId),
    graphVersionConfigured: Boolean(config.metaGraphVersion.trim()),
    adAccountId: normalizedAdAccountId || null,
    graphVersion: config.metaGraphVersion.trim() || null
  };
}

function ensureMetaConfig() {
  const safeConfig = buildSafeConfigSnapshot();
  const validationErrors = [];

  if (!safeConfig.accessTokenConfigured) {
    validationErrors.push({
      field: "META_ACCESS_TOKEN",
      message: "Set META_ACCESS_TOKEN in server/.env before calling Meta endpoints."
    });
  }

  if (!safeConfig.adAccountIdConfigured) {
    validationErrors.push({
      field: "META_AD_ACCOUNT_ID",
      message: "Set META_AD_ACCOUNT_ID in server/.env before calling Meta endpoints."
    });
  }

  if (!safeConfig.graphVersionConfigured) {
    validationErrors.push({
      field: "META_GRAPH_VERSION",
      message: "Set META_GRAPH_VERSION in server/.env before calling Meta endpoints."
    });
  }

  if (validationErrors.length > 0) {
    throw new AppError(503, "Meta API config is incomplete.", {
      code: "META_CONFIG_MISSING",
      details: {
        fields: validationErrors
      }
    });
  }

  return {
    accessToken: config.metaAccessToken.trim(),
    adAccountId: safeConfig.adAccountId,
    graphVersion: safeConfig.graphVersion
  };
}

function buildMetaErrorDetails(metaError) {
  const details = {
    type: metaError?.type,
    code: metaError?.code,
    subcode: metaError?.error_subcode,
    fbTraceId: metaError?.fbtrace_id
  };

  return Object.fromEntries(
    Object.entries(details).filter(([, value]) => value !== undefined && value !== null)
  );
}

function isTokenError(metaError) {
  const normalizedMessage = String(metaError?.message || "").toLowerCase();

  return (
    TOKEN_ERROR_CODES.has(metaError?.code) ||
    normalizedMessage.includes("access token") ||
    normalizedMessage.includes("session has expired")
  );
}

function isPermissionError(metaError) {
  const normalizedMessage = String(metaError?.message || "").toLowerCase();

  return (
    PERMISSION_ERROR_CODES.has(metaError?.code) ||
    normalizedMessage.includes("permission") ||
    normalizedMessage.includes("not authorized") ||
    normalizedMessage.includes("not have permission") ||
    normalizedMessage.includes("insufficient permission") ||
    normalizedMessage.includes("ads_management")
  );
}

function mapMetaApiError(metaError, responseStatus) {
  if (isTokenError(metaError)) {
    throw new AppError(401, "Meta access token is invalid or expired.", {
      code: "META_INVALID_TOKEN",
      details: {
        meta: buildMetaErrorDetails(metaError)
      }
    });
  }

  if (isPermissionError(metaError)) {
    throw new AppError(
      403,
      "Meta rejected access to the configured ad account or requested resource.",
      {
        code: "META_PERMISSION_DENIED",
        details: {
          meta: buildMetaErrorDetails(metaError)
        }
      }
    );
  }

  const statusCode =
    responseStatus >= 400 && responseStatus < 500 ? responseStatus : 502;
  const message =
    statusCode === 404
      ? "Meta resource was not found."
      : "Meta request failed.";

  throw new AppError(statusCode, message, {
    code: "META_REQUEST_FAILED",
    details: {
      meta: buildMetaErrorDetails(metaError)
    }
  });
}

async function parseJsonSafely(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function requestMetaResource(path, options = {}) {
  const configValues = ensureMetaConfig();
  const accessToken = String(options.accessToken || configValues.accessToken).trim();
  const graphVersion = String(options.graphVersion || configValues.graphVersion).trim();
  const normalizedPath = String(path || "").replace(/^\/+/, "");
  const requestUrl = new URL(
    `${META_GRAPH_BASE_URL}/${graphVersion}/${normalizedPath}`
  );
  const params = options.params || {};

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    requestUrl.searchParams.set(key, String(value));
  });

  let response;

  try {
    response = await fetch(requestUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`
      }
    });
  } catch {
    throw new AppError(502, "Unable to reach the Meta Graph API.", {
      code: "META_NETWORK_ERROR"
    });
  }

  const payload = await parseJsonSafely(response);

  if (payload?.error) {
    mapMetaApiError(payload.error, response.status);
  }

  if (!response.ok) {
    throw new AppError(502, "Meta returned an unexpected response.", {
      code: "META_RESPONSE_INVALID"
    });
  }

  return payload;
}

async function requestPagedCollection(path, params = {}, options = {}) {
  const items = [];
  let afterCursor;
  let pageCount = 0;

  while (pageCount < META_MAX_PAGE_COUNT) {
    const payload = await requestMetaResource(path, {
      accessToken: options.accessToken,
      params: {
        ...params,
        limit: params.limit || META_PAGE_LIMIT,
        after: afterCursor
      }
    });

    if (!Array.isArray(payload?.data)) {
      throw new AppError(502, "Meta returned an invalid collection payload.", {
        code: "META_RESPONSE_INVALID"
      });
    }

    items.push(...payload.data);

    afterCursor = payload.paging?.cursors?.after;
    pageCount += 1;

    if (!afterCursor) {
      return items;
    }
  }

  throw new AppError(502, "Meta response exceeded the safe pagination limit.", {
    code: "META_PAGINATION_LIMIT_EXCEEDED"
  });
}

async function fetchAdAccountSummary() {
  const { adAccountId } = ensureMetaConfig();

  return requestMetaResource(adAccountId, {
    params: {
      fields: "id,name,account_status,currency,timezone_name"
    }
  });
}

async function fetchCampaigns() {
  const { adAccountId } = ensureMetaConfig();

  return requestPagedCollection(`${adAccountId}/campaigns`, {
    fields: "id,name,status,effective_status,objective"
  });
}

async function fetchCampaignInsights() {
  const { adAccountId } = ensureMetaConfig();

  return requestPagedCollection(`${adAccountId}/insights`, {
    level: "campaign",
    time_preset: "last_3d",
    fields: "campaign_id,spend,actions"
  });
}

async function fetchAdSets(campaignId) {
  const { adAccountId } = ensureMetaConfig();
  const normalizedCampaignId = campaignId ? String(campaignId).trim() : "";
  const params = {
    fields:
      "id,name,status,effective_status,optimization_goal,campaign_id,daily_budget"
  };

  if (normalizedCampaignId) {
    params.filtering = JSON.stringify([
      {
        field: "campaign.id",
        operator: "EQUAL",
        value: normalizedCampaignId
      }
    ]);
  }

  return requestPagedCollection(`${adAccountId}/adsets`, params);
}

async function fetchPromotedPages() {
  const { adAccountId } = ensureMetaConfig();

  return requestPagedCollection(`${adAccountId}/promote_pages`, {
    fields: "id,name,category"
  });
}

async function fetchPageIdentity(pageId) {
  const normalizedPageId = String(pageId || "").trim();

  return requestMetaResource(normalizedPageId, {
    params: {
      fields:
        "id,name,category,connected_instagram_account{id,username,name},instagram_business_account{id,username,name}"
    }
  });
}

async function fetchPageAccess(pageId) {
  const normalizedPageId = String(pageId || "").trim();

  return requestMetaResource(normalizedPageId, {
    params: {
      fields: "id,name,access_token"
    }
  });
}

async function fetchPageLeadForms(pageId, pageAccessToken) {
  const normalizedPageId = String(pageId || "").trim();

  return requestPagedCollection(
    `${normalizedPageId}/leadgen_forms`,
    {
      fields: "id,name,status"
    },
    {
      accessToken: pageAccessToken
    }
  );
}

module.exports = {
  buildSafeConfigSnapshot,
  fetchAdAccountSummary,
  fetchCampaigns,
  fetchCampaignInsights,
  fetchAdSets,
  fetchPromotedPages,
  fetchPageIdentity,
  fetchPageAccess,
  fetchPageLeadForms
};
