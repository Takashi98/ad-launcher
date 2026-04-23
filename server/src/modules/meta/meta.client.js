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

function buildSafeConfigSnapshot(options = {}) {
  const accessToken = String(options.accessToken ?? config.metaAccessToken).trim();
  const graphVersion = String(
    options.graphVersion ?? config.metaGraphVersion
  ).trim();
  const normalizedAdAccountId = normalizeAdAccountId(
    options.adAccountId ?? config.metaAdAccountId
  );

  return {
    accessTokenConfigured: Boolean(accessToken),
    adAccountIdConfigured: Boolean(normalizedAdAccountId),
    graphVersionConfigured: Boolean(graphVersion),
    adAccountId: normalizedAdAccountId || null,
    graphVersion: graphVersion || null
  };
}

function ensureMetaCoreConfig(options = {}) {
  const accessToken = String(options.accessToken ?? config.metaAccessToken).trim();
  const graphVersion = String(
    options.graphVersion ?? config.metaGraphVersion
  ).trim();
  const validationErrors = [];

  if (!accessToken) {
    validationErrors.push({
      field: "META_ACCESS_TOKEN",
      message: "Set META_ACCESS_TOKEN in server/.env before calling Meta endpoints."
    });
  }

  if (!graphVersion) {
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
    accessToken,
    graphVersion
  };
}

function ensureMetaAdAccountConfig(options = {}) {
  const coreConfig = ensureMetaCoreConfig(options);
  const normalizedAdAccountId = normalizeAdAccountId(
    options.adAccountId ?? config.metaAdAccountId
  );

  if (!normalizedAdAccountId) {
    throw new AppError(503, "Meta API config is incomplete.", {
      code: "META_CONFIG_MISSING",
      details: {
        fields: [
          {
            field: "META_AD_ACCOUNT_ID",
            message:
              "Set META_AD_ACCOUNT_ID or provide a brand-mapped Meta ad account before calling this Meta endpoint."
          }
        ]
      }
    });
  }

  return {
    ...coreConfig,
    adAccountId: normalizedAdAccountId
  };
}

function buildMetaErrorDetails(metaError) {
  const details = {
    message: metaError?.message,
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

function serializeMetaParamValue(value) {
  if (Array.isArray(value) || (value && typeof value === "object")) {
    return JSON.stringify(value);
  }

  return String(value);
}

async function requestMeta(path, options = {}) {
  const configValues = ensureMetaCoreConfig(options);
  const accessToken = String(options.accessToken || configValues.accessToken).trim();
  const graphVersion = String(options.graphVersion || configValues.graphVersion).trim();
  const normalizedPath = String(path || "").replace(/^\/+/, "");
  const requestUrl = new URL(
    `${META_GRAPH_BASE_URL}/${graphVersion}/${normalizedPath}`
  );
  const method = String(options.method || "GET").trim().toUpperCase();
  const params = options.params || {};
  const shouldUseRequestBody = method !== "GET";
  let body;

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    if (shouldUseRequestBody) {
      if (!body) {
        body = new URLSearchParams();
      }

      body.set(key, serializeMetaParamValue(value));
      return;
    }

    requestUrl.searchParams.set(key, serializeMetaParamValue(value));
  });

  let response;

  try {
    response = await fetch(requestUrl, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
        ...(shouldUseRequestBody
          ? {
              "Content-Type": "application/x-www-form-urlencoded"
            }
          : {})
      },
      ...(body ? { body: body.toString() } : {})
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

async function requestMetaResource(path, options = {}) {
  return requestMeta(path, {
    ...options,
    method: "GET"
  });
}

async function requestPagedCollection(path, params = {}, options = {}) {
  const items = [];
  let afterCursor;
  let pageCount = 0;

  while (pageCount < META_MAX_PAGE_COUNT) {
    const payload = await requestMetaResource(path, {
      accessToken: options.accessToken,
      graphVersion: options.graphVersion,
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

async function fetchAdAccountSummary(options = {}) {
  const { adAccountId, accessToken, graphVersion } =
    ensureMetaAdAccountConfig(options);

  return requestMetaResource(adAccountId, {
    accessToken,
    graphVersion,
    params: {
      fields: "id,name,account_status,currency,timezone_name"
    }
  });
}

async function fetchCampaigns(options = {}) {
  const { adAccountId, accessToken, graphVersion } =
    ensureMetaAdAccountConfig(options);

  return requestPagedCollection(`${adAccountId}/campaigns`, {
    fields: "id,name,status,effective_status,objective"
  }, {
    accessToken,
    graphVersion
  });
}

async function fetchCampaignInsights(options = {}) {
  const { adAccountId, accessToken, graphVersion } =
    ensureMetaAdAccountConfig(options);

  return requestPagedCollection(`${adAccountId}/insights`, {
    level: "campaign",
    time_preset: "last_3d",
    fields: "campaign_id,spend,actions"
  }, {
    accessToken,
    graphVersion
  });
}

async function fetchAdSets(campaignId, options = {}) {
  const { adAccountId, accessToken, graphVersion } =
    ensureMetaAdAccountConfig(options);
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

  return requestPagedCollection(`${adAccountId}/adsets`, params, {
    accessToken,
    graphVersion
  });
}

async function fetchPromotedPages(options = {}) {
  const { adAccountId, accessToken, graphVersion } =
    ensureMetaAdAccountConfig(options);

  return requestPagedCollection(`${adAccountId}/promote_pages`, {
    fields: "id,name,category"
  }, {
    accessToken,
    graphVersion
  });
}

async function fetchPageIdentity(pageId, options = {}) {
  const { accessToken, graphVersion } = ensureMetaCoreConfig(options);
  const normalizedPageId = String(pageId || "").trim();

  return requestMetaResource(normalizedPageId, {
    accessToken,
    graphVersion,
    params: {
      fields:
        "id,name,category,connected_instagram_account{id,username,name},instagram_business_account{id,username,name}"
    }
  });
}

async function fetchPageAccess(pageId, options = {}) {
  const { accessToken, graphVersion } = ensureMetaCoreConfig(options);
  const normalizedPageId = String(pageId || "").trim();

  return requestMetaResource(normalizedPageId, {
    accessToken,
    graphVersion,
    params: {
      fields: "id,name,access_token"
    }
  });
}

async function fetchPageLeadForms(pageId, pageAccessToken, options = {}) {
  const { graphVersion } = ensureMetaCoreConfig(options);
  const normalizedPageId = String(pageId || "").trim();

  return requestPagedCollection(
    `${normalizedPageId}/leadgen_forms`,
    {
      fields: "id,name,status"
    },
    {
      accessToken: pageAccessToken,
      graphVersion
    }
  );
}

async function createAdCreative(params, options = {}) {
  const { adAccountId, accessToken, graphVersion } =
    ensureMetaAdAccountConfig(options);

  return requestMeta(`${adAccountId}/adcreatives`, {
    method: "POST",
    accessToken,
    graphVersion,
    params
  });
}

async function createAd(params, options = {}) {
  const { adAccountId, accessToken, graphVersion } =
    ensureMetaAdAccountConfig(options);

  return requestMeta(`${adAccountId}/ads`, {
    method: "POST",
    accessToken,
    graphVersion,
    params
  });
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
  fetchPageLeadForms,
  createAdCreative,
  createAd
};
