const config = require("../../config/env");
const AppError = require("../../utils/app-error");
const {
  assertLaunchPermission
} = require("../auth/authorization.service");
const {
  getBrandOrThrow,
  getBrandMetaAccountContextOrThrow
} = require("../brands/brands.service");
const { getCampaignOrThrow } = require("../campaigns/campaigns.service");
const { getAdSetOrThrow } = require("../adsets/adsets.service");
const {
  getFacebookPageOrThrow,
  getInstagramAccountOrThrow,
  getLeadFormOrThrow
} = require("../brand-assets/brand-assets.service");
const metaService = require("../meta/meta.service");
const { CTA_OPTIONS, LAUNCH_CONFIRMATION_TEXT } = require("./launcher.data");

const REVIEW_ONLY_MESSAGE =
  "Dry-run launcher review generated. Real launch logic is not implemented.";
const SINGLE_LAUNCH_SUCCESS_MESSAGE =
  "Single Meta ad created in paused status.";
const BULK_LAUNCH_SUCCESS_MESSAGE =
  "Bulk Meta ads created in paused status.";
const SINGLE_LAUNCH_STATUS = "PAUSED";
const LAUNCH_WRITE_DISABLED_MESSAGE =
  "Real Meta launch is disabled in this environment. Dry-run review is still available.";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeRequiredString(value) {
  return isNonEmptyString(value) ? value.trim() : "";
}

function normalizeOptionalString(value) {
  return isNonEmptyString(value) ? value.trim() : null;
}

function normalizeConfirmationText(value) {
  return String(value || "").trim();
}

function buildValidationError(message, fields) {
  return new AppError(400, message, {
    code: "VALIDATION_ERROR",
    details: {
      fields
    }
  });
}

function validateDestinationUrl(urlValue) {
  try {
    const parsedUrl = new URL(urlValue);

    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

function validateAssetUrl(urlValue) {
  try {
    const parsedUrl = new URL(urlValue);

    return parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

function assertValidBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw buildValidationError("Launcher payload must be a JSON object.", [
      {
        field: "body",
        message: "Provide a JSON object body for the launcher request."
      }
    ]);
  }
}

function normalizeCreatives(creatives, fieldErrors) {
  const creativeItems = Array.isArray(creatives) ? creatives : [];

  if (creativeItems.length === 0) {
    fieldErrors.push({
      field: "creatives",
      message: "Upload at least one creative asset before continuing."
    });

    return [];
  }

  return creativeItems.map((creative, index) => {
    const normalizedCreative = {
      id: normalizeRequiredString(creative?.id),
      name: normalizeOptionalString(creative?.name),
      format: normalizeOptionalString(creative?.format),
      fileSize: normalizeOptionalString(creative?.fileSize),
      secureUrl: normalizeRequiredString(creative?.secureUrl),
      provider: normalizeRequiredString(creative?.provider),
      width:
        Number.isFinite(creative?.width) && creative.width > 0
          ? creative.width
          : null,
      height:
        Number.isFinite(creative?.height) && creative.height > 0
          ? creative.height
          : null,
      bytes:
        Number.isFinite(creative?.bytes) && creative.bytes >= 0
          ? creative.bytes
          : null
    };

    if (!normalizedCreative.id) {
      fieldErrors.push({
        field: `creatives[${index}].id`,
        message: "Each uploaded creative must include an asset id."
      });
    }

    if (!normalizedCreative.provider) {
      fieldErrors.push({
        field: `creatives[${index}].provider`,
        message: "Each uploaded creative must include its storage provider."
      });
    }

    if (!normalizedCreative.secureUrl) {
      fieldErrors.push({
        field: `creatives[${index}].secureUrl`,
        message: "Each uploaded creative must include a usable secureUrl."
      });
    } else if (!validateAssetUrl(normalizedCreative.secureUrl)) {
      fieldErrors.push({
        field: `creatives[${index}].secureUrl`,
        message: "Creative secureUrl must be a valid https URL."
      });
    }

    return normalizedCreative;
  });
}

function normalizeLauncherPayload(body, options = {}) {
  const mode = options.mode || "review";
  const fieldErrors = [];
  const normalizedBrandId = normalizeRequiredString(body.brandId);
  const normalizedCampaignId = normalizeRequiredString(body.campaignId);
  const adSetIds = Array.isArray(body.adSetIds)
    ? body.adSetIds
        .map((adSetId) => normalizeOptionalString(adSetId))
        .filter(Boolean)
    : [];
  const normalizedIdentity = {
    facebookPageId: normalizeRequiredString(body.identity?.facebookPageId),
    instagramAccountId: normalizeRequiredString(body.identity?.instagramAccountId),
    leadFormId: normalizeOptionalString(body.identity?.leadFormId)
  };
  const normalizedCopy = {
    adName: normalizeRequiredString(body.copy?.adName),
    primaryText: normalizeRequiredString(body.copy?.primaryText),
    headline: normalizeRequiredString(body.copy?.headline),
    description: normalizeOptionalString(body.copy?.description)
  };
  const normalizedDestination = {
    cta: normalizeRequiredString(body.destination?.cta),
    url: normalizeRequiredString(body.destination?.url)
  };
  const normalizedTracking = {
    utmSource: normalizeOptionalString(body.tracking?.utmSource),
    utmMedium: normalizeOptionalString(body.tracking?.utmMedium),
    utmCampaign: normalizeOptionalString(body.tracking?.utmCampaign),
    utmContent: normalizeOptionalString(body.tracking?.utmContent)
  };
  const normalizedCreatives = normalizeCreatives(body.creatives, fieldErrors);

  if (!normalizedBrandId) {
    fieldErrors.push({
      field: "brandId",
      message: "Provide the selected brandId."
    });
  }

  if (!normalizedCampaignId) {
    fieldErrors.push({
      field: "campaignId",
      message: "Provide the selected campaignId."
    });
  }

  if (mode === "launch-single") {
    if (adSetIds.length !== 1) {
      fieldErrors.push({
        field: "adSetIds",
        message: "Select exactly one ad set for launch-single."
      });
    }
  } else if (mode === "launch-bulk") {
    if (adSetIds.length < 2) {
      fieldErrors.push({
        field: "adSetIds",
        message: "Select two or more ad sets for launch-bulk."
      });
    }
  } else if (adSetIds.length === 0) {
    fieldErrors.push({
      field: "adSetIds",
      message: "Select one or more ad sets before running launcher review."
    });
  }

  if (!normalizedIdentity.facebookPageId) {
    fieldErrors.push({
      field: "identity.facebookPageId",
      message: "Select the Facebook Page for this launch."
    });
  }

  if (!normalizedIdentity.instagramAccountId) {
    fieldErrors.push({
      field: "identity.instagramAccountId",
      message: "Select the Instagram account for this launch."
    });
  }

  if (mode === "review" && !normalizedIdentity.leadFormId) {
    fieldErrors.push({
      field: "identity.leadFormId",
      message: "Select the lead form before running launcher review."
    });
  }

  if (!normalizedCopy.adName) {
    fieldErrors.push({
      field: "copy.adName",
      message: "Provide the internal ad name."
    });
  }

  if (!normalizedCopy.primaryText) {
    fieldErrors.push({
      field: "copy.primaryText",
      message: "Provide the ad primary text."
    });
  }

  if (!normalizedCopy.headline) {
    fieldErrors.push({
      field: "copy.headline",
      message: "Provide the ad headline."
    });
  }

  if (!normalizedDestination.cta) {
    fieldErrors.push({
      field: "destination.cta",
      message: "Choose a CTA before continuing."
    });
  } else if (!CTA_OPTIONS.has(normalizedDestination.cta)) {
    fieldErrors.push({
      field: "destination.cta",
      message: "Choose a supported CTA option."
    });
  }

  if (!normalizedDestination.url) {
    fieldErrors.push({
      field: "destination.url",
      message: "Provide the destination URL."
    });
  } else if (!validateDestinationUrl(normalizedDestination.url)) {
    fieldErrors.push({
      field: "destination.url",
      message: "Destination URL must be a valid http or https URL."
    });
  }

  if (fieldErrors.length > 0) {
    throw buildValidationError("Launcher payload validation failed.", fieldErrors);
  }

  return {
    brandId: normalizedBrandId,
    campaignId: normalizedCampaignId,
    adSetIds,
    identity: normalizedIdentity,
    copy: normalizedCopy,
    destination: normalizedDestination,
    tracking: normalizedTracking,
    creatives: normalizedCreatives
  };
}

function isLeadGenerationObjective(campaign) {
  const objectiveLabel = String(campaign?.objectiveLabel || "").toLowerCase();

  return objectiveLabel.includes("lead");
}

async function resolveRecordForField(loader, value, field, message, fieldErrors) {
  try {
    return await loader(value);
  } catch (error) {
    if (error instanceof AppError && /_NOT_FOUND$/.test(error.code || "")) {
      fieldErrors.push({
        field,
        message
      });

      return null;
    }

    throw error;
  }
}

async function resolveLauncherContext(payload, options = {}) {
  const mode = options.mode || "review";
  const brand = await getBrandOrThrow(payload.brandId, {
    user: options.authUser
  });

  const fieldErrors = [];
  const campaign = await resolveRecordForField(
    (campaignId) =>
      getCampaignOrThrow(campaignId, {
        brandId: brand.id
      }),
    payload.campaignId,
    "campaignId",
    "Choose a campaign that belongs to the selected brand.",
    fieldErrors
  );
  const adSets = [];

  for (let index = 0; index < payload.adSetIds.length; index += 1) {
    const adSet = await resolveRecordForField(
      (adSetId) =>
        getAdSetOrThrow(adSetId, {
          brandId: brand.id,
          campaignId: payload.campaignId
        }),
      payload.adSetIds[index],
      `adSetIds[${index}]`,
      "Choose an ad set that belongs to the selected campaign.",
      fieldErrors
    );

    if (adSet) {
      adSets.push(adSet);
    }
  }

  const facebookPage = await resolveRecordForField(
    (pageId) =>
      getFacebookPageOrThrow(pageId, {
        brandId: brand.id
      }),
    payload.identity.facebookPageId,
    "identity.facebookPageId",
    "Choose a Facebook Page that belongs to the selected brand.",
    fieldErrors
  );
  const instagramAccount = await resolveRecordForField(
    (accountId) =>
      getInstagramAccountOrThrow(accountId, {
        brandId: brand.id
      }),
    payload.identity.instagramAccountId,
    "identity.instagramAccountId",
    "Choose an Instagram account that belongs to the selected brand.",
    fieldErrors
  );
  const requiresLeadForm = mode === "review" || isLeadGenerationObjective(campaign);
  let leadForm = null;

  if (payload.identity.leadFormId) {
    leadForm = await resolveRecordForField(
      (leadFormId) =>
        getLeadFormOrThrow(leadFormId, {
          brandId: brand.id
        }),
      payload.identity.leadFormId,
      "identity.leadFormId",
      "Choose a lead form that belongs to the selected brand.",
      fieldErrors
    );
  } else if (requiresLeadForm) {
    fieldErrors.push({
      field: "identity.leadFormId",
      message: "Select a lead form for lead-generation launches."
    });
  }

  if (campaign && campaign.brandId !== brand.id) {
    fieldErrors.push({
      field: "campaignId",
      message: "Choose a campaign that belongs to the selected brand."
    });
  }

  adSets.forEach((adSet, index) => {
    if (adSet.brandId !== brand.id) {
      fieldErrors.push({
        field: `adSetIds[${index}]`,
        message: "Choose an ad set that belongs to the selected brand."
      });
    }

    if (campaign && adSet.campaignId !== campaign.id) {
      fieldErrors.push({
        field: `adSetIds[${index}]`,
        message: "Choose an ad set that belongs to the selected campaign."
      });
    }
  });

  if (facebookPage && facebookPage.brandId !== brand.id) {
    fieldErrors.push({
      field: "identity.facebookPageId",
      message: "Choose a Facebook Page that belongs to the selected brand."
    });
  }

  if (instagramAccount) {
    if (instagramAccount.brandId !== brand.id) {
      fieldErrors.push({
        field: "identity.instagramAccountId",
        message: "Choose an Instagram account that belongs to the selected brand."
      });
    }

    if (facebookPage && instagramAccount.pageId && instagramAccount.pageId !== facebookPage.id) {
      fieldErrors.push({
        field: "identity.instagramAccountId",
        message:
          "Choose an Instagram account connected to the selected Facebook Page."
      });
    }
  }

  if (leadForm) {
    if (leadForm.brandId !== brand.id) {
      fieldErrors.push({
        field: "identity.leadFormId",
        message: "Choose a lead form that belongs to the selected brand."
      });
    }

    if (facebookPage && leadForm.pageId && leadForm.pageId !== facebookPage.id) {
      fieldErrors.push({
        field: "identity.leadFormId",
        message: "Choose a lead form attached to the selected Facebook Page."
      });
    }
  }

  if (fieldErrors.length > 0) {
    throw buildValidationError("Launcher context validation failed.", fieldErrors);
  }

  return {
    brand,
    campaign,
    adSets,
    facebookPage,
    instagramAccount,
    leadForm,
    requiresLeadForm
  };
}

function buildTrackingUrlTags(tracking) {
  const urlTags = new URLSearchParams();

  if (tracking.utmSource) {
    urlTags.set("utm_source", tracking.utmSource);
  }

  if (tracking.utmMedium) {
    urlTags.set("utm_medium", tracking.utmMedium);
  }

  if (tracking.utmCampaign) {
    urlTags.set("utm_campaign", tracking.utmCampaign);
  }

  if (tracking.utmContent) {
    urlTags.set("utm_content", tracking.utmContent);
  }

  return urlTags.toString() || null;
}

function buildMetaCallToAction(payload, context) {
  const callToAction = {
    type: payload.destination.cta
  };

  if (context.requiresLeadForm && context.leadForm) {
    callToAction.value = {
      lead_gen_form_id: context.leadForm.id,
      ...(payload.copy.headline
        ? {
            link_title: payload.copy.headline
          }
        : {})
    };
  }

  return callToAction;
}

function buildMetaCreativeParams(payload, context, options = {}) {
  const primaryCreative = payload.creatives[0];
  const linkData = {
    link: payload.destination.url,
    message: payload.copy.primaryText,
    name: payload.copy.headline,
    picture: primaryCreative.secureUrl,
    call_to_action: buildMetaCallToAction(payload, context)
  };
  const urlTags = buildTrackingUrlTags(payload.tracking);

  if (payload.copy.description) {
    linkData.description = payload.copy.description;
  }

  if (urlTags) {
    linkData.url_tags = urlTags;
  }

  return {
    name: options.creativeName || `${payload.copy.adName} / Creative`,
    object_story_spec: {
      page_id: context.facebookPage.id,
      instagram_actor_id: context.instagramAccount.id,
      link_data: linkData
    }
  };
}

function buildMetaAdParams(payload, adSet, adCreative, options = {}) {
  return {
    name: options.adName || payload.copy.adName,
    adset_id: adSet.id,
    creative: {
      creative_id: adCreative.id
    },
    status: SINGLE_LAUNCH_STATUS
  };
}

function attachMetaLaunchStep(step, error, extraDetails = {}) {
  if (!(error instanceof AppError)) {
    throw error;
  }

  if (!String(error.code || "").startsWith("META_")) {
    throw error;
  }

  throw new AppError(error.statusCode, error.message, {
    code: error.code,
    details: {
      ...(error.details || {}),
      ...extraDetails,
      step
    }
  });
}

function buildSingleLaunchMessage(payload) {
  if (payload.creatives.length > 1) {
    return `${SINGLE_LAUNCH_SUCCESS_MESSAGE} The first uploaded creative was used for this single launch.`;
  }

  return SINGLE_LAUNCH_SUCCESS_MESSAGE;
}

function buildBulkLaunchMessage(payload) {
  if (payload.creatives.length > 1) {
    return `${BULK_LAUNCH_SUCCESS_MESSAGE} The first uploaded creative was used for each selected ad set.`;
  }

  return BULK_LAUNCH_SUCCESS_MESSAGE;
}

function buildBulkLaunchSummary(payload, adSetCount, resultCount) {
  return {
    adSetCount,
    creativeCount: payload.creatives.length,
    resultCount
  };
}

function buildMetaWriteErrorDetails(adSet, results) {
  return {
    adSetId: adSet.id,
    adSetName: adSet.name,
    results
  };
}

function buildBulkResultItem(adSet, adCreative, ad, adName) {
  return {
    adSetId: adSet.id,
    adSetName: adSet.name,
    adCreativeId: adCreative.id,
    adId: ad.id,
    adName: ad.name || adName,
    status: normalizeLaunchStatus(ad.status)
  };
}

function buildAdNameForAdSet(payload, adSet, options = {}) {
  if (options.mode === "bulk") {
    return `${payload.copy.adName} / ${adSet.name}`;
  }

  return payload.copy.adName;
}

function buildCreativeNameForAdSet(payload, adSet, adName) {
  if (adSet?.name) {
    return `${adName} / Creative`;
  }

  return `${payload.copy.adName} / Creative`;
}

function normalizeLaunchStatus(status) {
  return normalizeRequiredString(status || SINGLE_LAUNCH_STATUS).toLowerCase();
}

function assertLaunchWritesEnabled() {
  if (config.launchWriteEnabled) {
    return;
  }

  throw new AppError(409, LAUNCH_WRITE_DISABLED_MESSAGE, {
    code: "LAUNCH_WRITE_DISABLED",
    details: {
      launchWriteEnabled: false
    }
  });
}

function assertLaunchConfirmationText(body) {
  const confirmationText = normalizeConfirmationText(body?.confirmationText);

  if (confirmationText === LAUNCH_CONFIRMATION_TEXT) {
    return;
  }

  throw buildValidationError("Launcher payload validation failed.", [
    {
      field: "confirmationText",
      message: `Type ${LAUNCH_CONFIRMATION_TEXT} exactly before continuing with real launch.`
    }
  ]);
}

async function resolveMetaWriteOptions(brand, authUser) {
  if (config.dataSource !== "meta") {
    return null;
  }

  const metaAccountContext = await getBrandMetaAccountContextOrThrow(brand, {
    user: authUser
  });

  return {
    adAccountId: metaAccountContext.adAccountId
  };
}

async function launchMetaAdForAdSet({
  payload,
  context,
  adSet,
  metaWriteOptions,
  mode = "single",
  results = []
}) {
  const adName = buildAdNameForAdSet(payload, adSet, {
    mode
  });
  const creativeName = buildCreativeNameForAdSet(payload, adSet, adName);
  let adCreative;
  let ad;

  try {
    adCreative = await metaService.createAdCreative(
      buildMetaCreativeParams(payload, context, {
        creativeName
      }),
      metaWriteOptions
    );
  } catch (error) {
    attachMetaLaunchStep(
      "adCreative",
      error,
      buildMetaWriteErrorDetails(adSet, results)
    );
  }

  try {
    ad = await metaService.createAd(
      buildMetaAdParams(payload, adSet, adCreative, {
        adName
      }),
      metaWriteOptions
    );
  } catch (error) {
    attachMetaLaunchStep(
      "ad",
      error,
      buildMetaWriteErrorDetails(adSet, results)
    );
  }

  return buildBulkResultItem(adSet, adCreative, ad, adName);
}

async function createLauncherReview(body, authUser) {
  assertValidBody(body);
  assertLaunchPermission(authUser);

  const payload = normalizeLauncherPayload(body, {
    mode: "review"
  });
  const context = await resolveLauncherContext(payload, {
    mode: "review",
    authUser
  });

  return {
    review: {
      mode: payload.adSetIds.length === 1 ? "single" : "bulk",
      reviewOnly: true,
      message: REVIEW_ONLY_MESSAGE,
      summary: {
        adSetCount: context.adSets.length,
        creativeCount: payload.creatives.length
      },
      context: {
        brand: {
          id: context.brand.id,
          name: context.brand.name
        },
        campaign: {
          id: context.campaign.id,
          name: context.campaign.name,
          status: context.campaign.status
        },
        adSets: context.adSets.map((adSet) => ({
          id: adSet.id,
          name: adSet.name,
          status: adSet.status
        }))
      },
      identity: {
        facebookPage: {
          id: context.facebookPage.id,
          name: context.facebookPage.name
        },
        instagramAccount: {
          id: context.instagramAccount.id,
          name: context.instagramAccount.name,
          username: context.instagramAccount.username || null
        },
        leadForm: context.leadForm
          ? {
              id: context.leadForm.id,
              name: context.leadForm.name
            }
          : null
      },
      copy: payload.copy,
      destination: payload.destination,
      tracking: payload.tracking,
      creatives: payload.creatives
    }
  };
}

async function launchSingleAd(body, authUser) {
  assertValidBody(body);
  assertLaunchPermission(authUser);
  assertLaunchWritesEnabled();
  assertLaunchConfirmationText(body);

  const payload = normalizeLauncherPayload(body, {
    mode: "launch-single"
  });
  const context = await resolveLauncherContext(payload, {
    mode: "launch-single",
    authUser
  });
  const metaWriteOptions = await resolveMetaWriteOptions(context.brand, authUser);
  const result = await launchMetaAdForAdSet({
    payload,
    context,
    adSet: context.adSets[0],
    metaWriteOptions,
    mode: "single"
  });

  return {
    mode: "single",
    launchType: "meta-single-ad",
    brandId: context.brand.id,
    campaignId: context.campaign.id,
    adSetId: result.adSetId,
    adCreativeId: result.adCreativeId,
    adId: result.adId,
    adName: result.adName,
    status: result.status,
    message: buildSingleLaunchMessage(payload)
  };
}

async function launchBulkAds(body, authUser) {
  assertValidBody(body);
  assertLaunchPermission(authUser);
  assertLaunchWritesEnabled();
  assertLaunchConfirmationText(body);

  const payload = normalizeLauncherPayload(body, {
    mode: "launch-bulk"
  });
  const context = await resolveLauncherContext(payload, {
    mode: "launch-bulk",
    authUser
  });
  const metaWriteOptions = await resolveMetaWriteOptions(context.brand, authUser);
  const results = [];

  for (const adSet of context.adSets) {
    const result = await launchMetaAdForAdSet({
      payload,
      context,
      adSet,
      metaWriteOptions,
      mode: "bulk",
      results
    });

    results.push(result);
  }

  return {
    mode: "bulk",
    launchType: "meta-bulk-ads",
    brandId: context.brand.id,
    campaignId: context.campaign.id,
    adSetIds: context.adSets.map((adSet) => adSet.id),
    results,
    summary: buildBulkLaunchSummary(payload, context.adSets.length, results.length),
    message: buildBulkLaunchMessage(payload)
  };
}

module.exports = {
  createLauncherReview,
  launchBulkAds,
  launchSingleAd
};
