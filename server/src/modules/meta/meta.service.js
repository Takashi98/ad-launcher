const AppError = require("../../utils/app-error");
const metaClient = require("./meta.client");

const AD_ACCOUNT_STATUS_LABELS = {
  1: "active",
  2: "disabled",
  3: "unsettled",
  7: "pending_risk_review",
  8: "pending_settlement",
  9: "in_grace_period",
  100: "pending_closure",
  101: "closed",
  201: "any_active",
  202: "any_closed"
};
const PRIMARY_LEAD_ACTION_TYPES = [
  "lead",
  "omni_lead",
  "onsite_conversion.lead_grouped",
  "offsite_conversion.fb_pixel_lead",
  "leadgen.other",
  "onsite_web_lead",
  "qualified_lead"
];

function formatEnumLabel(value) {
  if (!value) {
    return null;
  }

  return String(value)
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function normalizeStatus(value) {
  return value ? String(value).toLowerCase() : "unknown";
}

function normalizeActiveStatus(value) {
  const normalizedValue = normalizeStatus(value);

  return normalizedValue === "unknown" ? "active" : normalizedValue;
}

function normalizeCurrencyAmount(value) {
  const parsedValue = Number.parseFloat(value);

  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function normalizeCount(value) {
  const parsedValue = Number.parseFloat(value);

  return Number.isFinite(parsedValue) ? Math.max(0, Math.round(parsedValue)) : 0;
}

function buildActionTotals(actions) {
  if (!Array.isArray(actions)) {
    return new Map();
  }

  return actions.reduce((totals, action) => {
    const actionType = String(action?.action_type || "")
      .trim()
      .toLowerCase();

    if (!actionType) {
      return totals;
    }

    const actionValue = normalizeCount(action?.value);

    if (actionValue <= 0) {
      return totals;
    }

    totals.set(actionType, (totals.get(actionType) || 0) + actionValue);

    return totals;
  }, new Map());
}

function deriveLeadCount(actions) {
  const actionTotals = buildActionTotals(actions);

  for (const actionType of PRIMARY_LEAD_ACTION_TYPES) {
    const total = actionTotals.get(actionType);

    if (total) {
      return total;
    }
  }

  const fuzzyLeadTotals = [...actionTotals.entries()]
    .filter(([actionType]) => actionType.includes("lead"))
    .map(([, total]) => total);

  return fuzzyLeadTotals.length > 0 ? Math.max(...fuzzyLeadTotals) : 0;
}

function bySelectableStatusThenName(left, right) {
  if (left.isSelectable === right.isSelectable) {
    return left.name.localeCompare(right.name);
  }

  return left.isSelectable ? -1 : 1;
}

function byStatusThenName(left, right) {
  if (left.status === right.status) {
    return left.name.localeCompare(right.name);
  }

  return left.status === "active" ? -1 : 1;
}

function buildCampaignResponse(campaign) {
  const effectiveStatus = normalizeStatus(
    campaign.effective_status || campaign.status
  );

  return {
    id: campaign.id,
    name: campaign.name,
    status: effectiveStatus,
    objective: formatEnumLabel(campaign.objective),
    objectiveCode: campaign.objective || null,
    metaStatus: {
      configured: normalizeStatus(campaign.status),
      effective: normalizeStatus(campaign.effective_status || campaign.status),
      configuredCode: campaign.status || null,
      effectiveCode: campaign.effective_status || campaign.status || null
    },
    isSelectable: effectiveStatus === "active"
  };
}

function buildAdSetResponse(adSet) {
  const effectiveStatus = normalizeStatus(adSet.effective_status || adSet.status);

  return {
    id: adSet.id,
    campaignId: adSet.campaign_id || null,
    name: adSet.name,
    status: effectiveStatus,
    optimizationGoal: formatEnumLabel(adSet.optimization_goal),
    optimizationGoalCode: adSet.optimization_goal || null,
    dailyBudget: normalizeCurrencyAmount(adSet.daily_budget),
    metaStatus: {
      configured: normalizeStatus(adSet.status),
      effective: normalizeStatus(adSet.effective_status || adSet.status),
      configuredCode: adSet.status || null,
      effectiveCode: adSet.effective_status || adSet.status || null
    },
    isSelectable: effectiveStatus === "active"
  };
}

function buildCampaignInsightResponse(campaignInsight) {
  const campaignId = String(campaignInsight?.campaign_id || "").trim();
  const spend = normalizeCurrencyAmount(campaignInsight?.spend);
  const leads = deriveLeadCount(campaignInsight?.actions);

  return {
    campaignId,
    last3Days: {
      spend,
      leads,
      cpl: leads > 0 ? Number((spend / leads).toFixed(1)) : 0
    }
  };
}

function buildPromotedPageResponse(page) {
  const status = "active";

  return {
    id: page.id,
    name: page.name || "Meta Page",
    category: page.category || null,
    status,
    isSelectable: true,
    helperText: page.category
      ? `${page.category} available from the configured Meta ad account.`
      : "Available from the configured Meta ad account."
  };
}

function getInstagramNode(pageIdentity) {
  return (
    pageIdentity?.connected_instagram_account ||
    pageIdentity?.instagram_business_account ||
    null
  );
}

function buildInstagramAccountResponse(pageIdentity) {
  const instagramAccount = getInstagramNode(pageIdentity);

  if (!instagramAccount?.id) {
    return null;
  }

  return {
    id: instagramAccount.id,
    pageId: pageIdentity.id || null,
    pageName: pageIdentity.name || null,
    name:
      instagramAccount.name ||
      (instagramAccount.username ? `@${instagramAccount.username}` : "Instagram account"),
    username: instagramAccount.username || null,
    status: "active",
    isSelectable: true,
    helperText: pageIdentity.name
      ? `Connected to ${pageIdentity.name}.`
      : "Connected Instagram account available for this Meta Page."
  };
}

function buildLeadFormResponse(leadForm, page) {
  return {
    id: leadForm.id,
    pageId: page.id || null,
    pageName: page.name || null,
    name: leadForm.name || "Meta lead form",
    status: normalizeActiveStatus(leadForm.status),
    isSelectable: normalizeActiveStatus(leadForm.status) === "active",
    helperText: page.name
      ? `Lead form available on ${page.name}.`
      : "Lead form available for the configured Meta Page."
  };
}

function mergeCampaignInsights(insights) {
  const insightsByCampaignId = new Map();

  for (const insight of insights) {
    if (!insight.campaignId) {
      continue;
    }

    const existingInsight = insightsByCampaignId.get(insight.campaignId) || {
      campaignId: insight.campaignId,
      last3Days: {
        spend: 0,
        leads: 0,
        cpl: 0
      }
    };

    const spend = existingInsight.last3Days.spend + insight.last3Days.spend;
    const leads = existingInsight.last3Days.leads + insight.last3Days.leads;

    insightsByCampaignId.set(insight.campaignId, {
      campaignId: insight.campaignId,
      last3Days: {
        spend,
        leads,
        cpl: leads > 0 ? Number((spend / leads).toFixed(1)) : 0
      }
    });
  }

  return [...insightsByCampaignId.values()];
}

async function getStatus() {
  const configSnapshot = metaClient.buildSafeConfigSnapshot();
  const adAccount = await metaClient.fetchAdAccountSummary();

  return {
    config: configSnapshot,
    connection: {
      apiReachable: true,
      adAccountAccessible: true
    },
    account: {
      id: adAccount.id || configSnapshot.adAccountId,
      name: adAccount.name || null,
      status: AD_ACCOUNT_STATUS_LABELS[adAccount.account_status] || "unknown",
      statusCode: adAccount.account_status ?? null,
      currency: adAccount.currency || null,
      timezoneName: adAccount.timezone_name || null
    }
  };
}

async function listCampaigns() {
  const campaigns = await metaClient.fetchCampaigns();
  const configSnapshot = metaClient.buildSafeConfigSnapshot();
  const items = campaigns.map(buildCampaignResponse).sort(bySelectableStatusThenName);

  return {
    items,
    meta: {
      count: items.length,
      source: "meta",
      adAccount: {
        id: configSnapshot.adAccountId
      }
    }
  };
}

async function listCampaignInsights() {
  const campaignInsights = await metaClient.fetchCampaignInsights();
  const items = mergeCampaignInsights(
    campaignInsights.map(buildCampaignInsightResponse)
  );

  return {
    items,
    meta: {
      count: items.length,
      source: "meta",
      timePreset: "last_3d"
    }
  };
}

async function listAdSets(campaignId) {
  const hasCampaignIdQuery =
    campaignId !== undefined && campaignId !== null && String(campaignId).trim() === "";

  if (hasCampaignIdQuery) {
    throw new AppError(400, "campaignId must not be empty when provided.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field: "campaignId",
            message: "Provide a non-empty campaignId query parameter or omit it."
          }
        ]
      }
    });
  }

  const normalizedCampaignId = campaignId ? String(campaignId).trim() : null;
  const adSets = await metaClient.fetchAdSets(normalizedCampaignId);
  const configSnapshot = metaClient.buildSafeConfigSnapshot();
  const items = adSets.map(buildAdSetResponse).sort(bySelectableStatusThenName);

  return {
    items,
    meta: {
      count: items.length,
      source: "meta",
      adAccount: {
        id: configSnapshot.adAccountId
      },
      filters: {
        campaignId: normalizedCampaignId
      }
    }
  };
}

async function listPromotedPages() {
  const promotedPages = await metaClient.fetchPromotedPages();
  const configSnapshot = metaClient.buildSafeConfigSnapshot();
  const items = promotedPages
    .map(buildPromotedPageResponse)
    .sort(bySelectableStatusThenName);

  return {
    items,
    meta: {
      count: items.length,
      source: "meta",
      adAccount: {
        id: configSnapshot.adAccountId
      }
    }
  };
}

async function listInstagramAccounts() {
  const promotedPages = await metaClient.fetchPromotedPages();
  const configSnapshot = metaClient.buildSafeConfigSnapshot();
  const settledPageDetails = await Promise.allSettled(
    promotedPages.map((page) => metaClient.fetchPageIdentity(page.id))
  );
  const errors = [];
  const instagramAccountsById = new Map();

  settledPageDetails.forEach((result) => {
    if (result.status === "rejected") {
      errors.push(result.reason);
      return;
    }

    const instagramAccount = buildInstagramAccountResponse(result.value);

    if (instagramAccount?.id && !instagramAccountsById.has(instagramAccount.id)) {
      instagramAccountsById.set(instagramAccount.id, instagramAccount);
    }
  });

  const items = [...instagramAccountsById.values()].sort(bySelectableStatusThenName);

  if (items.length === 0 && errors.length > 0) {
    throw errors[0];
  }

  return {
    items,
    meta: {
      count: items.length,
      source: "meta",
      adAccount: {
        id: configSnapshot.adAccountId
      }
    }
  };
}

async function listLeadForms() {
  const promotedPages = await metaClient.fetchPromotedPages();
  const configSnapshot = metaClient.buildSafeConfigSnapshot();
  const settledLeadForms = await Promise.allSettled(
    promotedPages.map(async (page) => {
      const pageAccess = await metaClient.fetchPageAccess(page.id);
      const forms = await metaClient.fetchPageLeadForms(
        page.id,
        pageAccess.access_token
      );

      return forms.map((form) =>
        buildLeadFormResponse(form, {
          id: page.id,
          name: page.name || pageAccess.name || "Meta Page"
        })
      );
    })
  );
  const errors = [];
  const leadFormsById = new Map();

  settledLeadForms.forEach((result) => {
    if (result.status === "rejected") {
      errors.push(result.reason);
      return;
    }

    result.value.forEach((leadForm) => {
      if (!leadFormsById.has(leadForm.id)) {
        leadFormsById.set(leadForm.id, leadForm);
      }
    });
  });

  const items = [...leadFormsById.values()].sort(byStatusThenName);

  if (items.length === 0 && errors.length > 0) {
    throw errors[0];
  }

  return {
    items,
    meta: {
      count: items.length,
      source: "meta",
      adAccount: {
        id: configSnapshot.adAccountId
      }
    }
  };
}

module.exports = {
  getStatus,
  listCampaigns,
  listCampaignInsights,
  listAdSets,
  listPromotedPages,
  listInstagramAccounts,
  listLeadForms
};
