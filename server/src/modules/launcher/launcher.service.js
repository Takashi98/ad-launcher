const AppError = require("../../utils/app-error");
const { getAdSetOrThrow } = require("../adsets/adsets.service");
const {
  getFacebookPageOrThrow,
  getInstagramAccountOrThrow,
  getLeadFormOrThrow
} = require("../brand-assets/brand-assets.service");
const { getBrandOrThrow } = require("../brands/brands.service");
const { getCampaignOrThrow } = require("../campaigns/campaigns.service");
const { CTA_OPTIONS } = require("./launcher.data");

const REVIEW_ONLY_MESSAGE =
  "Dry-run launcher review generated. Real launch logic is not implemented.";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeRequiredString(value) {
  return isNonEmptyString(value) ? value.trim() : "";
}

function normalizeOptionalString(value) {
  return isNonEmptyString(value) ? value.trim() : null;
}

function buildValidationError(field, message) {
  return {
    field,
    message
  };
}

function validateDestinationUrl(urlValue) {
  try {
    const parsedUrl = new URL(urlValue);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

function assertValidBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Request body must be a JSON object.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [buildValidationError("body", "Send a JSON object request body.")]
      }
    });
  }
}

function validateReviewPayload(body) {
  assertValidBody(body);

  const validationErrors = [];
  const brandId = normalizeRequiredString(body.brandId);
  const campaignId = normalizeRequiredString(body.campaignId);
  const identity = body.identity ?? {};
  const copy = body.copy ?? {};
  const destination = body.destination ?? {};
  const tracking = body.tracking ?? {};
  const creativeItems = Array.isArray(body.creatives) ? body.creatives : [];
  const adSetIds = Array.isArray(body.adSetIds)
    ? [...new Set(body.adSetIds.filter(isNonEmptyString).map((id) => id.trim()))]
    : [];

  if (!brandId) {
    validationErrors.push(
      buildValidationError("brandId", "brandId is required for launcher review.")
    );
  }

  if (!campaignId) {
    validationErrors.push(
      buildValidationError(
        "campaignId",
        "campaignId is required for launcher review."
      )
    );
  }

  if (adSetIds.length === 0) {
    validationErrors.push(
      buildValidationError("adSetIds", "Select one or more ad set ids.")
    );
  }

  if (!normalizeRequiredString(identity.facebookPageId)) {
    validationErrors.push(
      buildValidationError(
        "identity.facebookPageId",
        "facebookPageId is required."
      )
    );
  }

  if (!normalizeRequiredString(identity.instagramAccountId)) {
    validationErrors.push(
      buildValidationError(
        "identity.instagramAccountId",
        "instagramAccountId is required."
      )
    );
  }

  if (!normalizeRequiredString(identity.leadFormId)) {
    validationErrors.push(
      buildValidationError("identity.leadFormId", "leadFormId is required.")
    );
  }

  if (!normalizeRequiredString(copy.adName)) {
    validationErrors.push(
      buildValidationError("copy.adName", "adName is required.")
    );
  }

  if (!normalizeRequiredString(copy.primaryText)) {
    validationErrors.push(
      buildValidationError("copy.primaryText", "primaryText is required.")
    );
  }

  if (!normalizeRequiredString(copy.headline)) {
    validationErrors.push(
      buildValidationError("copy.headline", "headline is required.")
    );
  }

  if (!normalizeRequiredString(destination.cta)) {
    validationErrors.push(
      buildValidationError("destination.cta", "cta is required.")
    );
  }

  if (!normalizeRequiredString(destination.url)) {
    validationErrors.push(
      buildValidationError("destination.url", "destination url is required.")
    );
  }

  if (!Array.isArray(body.creatives)) {
    validationErrors.push(
      buildValidationError(
        "creatives",
        "creatives must be an array of uploaded creative metadata."
      )
    );
  } else if (creativeItems.length === 0) {
    validationErrors.push(
      buildValidationError(
        "creatives",
        "Add at least one uploaded creative metadata item."
      )
    );
  }

  const normalizedCreatives = creativeItems
    .map((creative, index) => {
      const name = normalizeRequiredString(creative?.name);

      if (!name) {
        validationErrors.push(
          buildValidationError(
            `creatives[${index}].name`,
            "Each creative must include a name."
          )
        );
      }

      return {
        id: normalizeOptionalString(creative?.id),
        name,
        format: normalizeOptionalString(
          creative?.format || creative?.formatLabel
        ),
        fileSize: normalizeOptionalString(creative?.fileSize),
        secureUrl: normalizeOptionalString(creative?.secureUrl),
        provider: normalizeOptionalString(creative?.provider),
        width:
          Number.isFinite(Number(creative?.width)) && Number(creative?.width) > 0
            ? Number(creative.width)
            : null,
        height:
          Number.isFinite(Number(creative?.height)) && Number(creative?.height) > 0
            ? Number(creative.height)
            : null,
        bytes:
          Number.isFinite(Number(creative?.bytes)) && Number(creative?.bytes) > 0
            ? Number(creative.bytes)
            : null
      };
    })
    .filter((creative) => creative.name);

  const normalizedPayload = {
    brandId,
    campaignId,
    adSetIds,
    identity: {
      facebookPageId: normalizeRequiredString(identity.facebookPageId),
      instagramAccountId: normalizeRequiredString(identity.instagramAccountId),
      leadFormId: normalizeRequiredString(identity.leadFormId)
    },
    copy: {
      adName: normalizeRequiredString(copy.adName),
      primaryText: normalizeRequiredString(copy.primaryText),
      headline: normalizeRequiredString(copy.headline),
      description: normalizeOptionalString(copy.description)
    },
    destination: {
      cta: normalizeRequiredString(destination.cta),
      url: normalizeRequiredString(destination.url)
    },
    tracking: {
      utmSource: normalizeOptionalString(tracking.utmSource),
      utmMedium: normalizeOptionalString(tracking.utmMedium),
      utmCampaign: normalizeOptionalString(tracking.utmCampaign),
      utmContent: normalizeOptionalString(tracking.utmContent)
    },
    creatives: normalizedCreatives
  };

  if (
    normalizedPayload.destination.url &&
    !validateDestinationUrl(normalizedPayload.destination.url)
  ) {
    validationErrors.push(
      buildValidationError(
        "destination.url",
        "Use a full http or https destination URL."
      )
    );
  }

  if (
    normalizedPayload.destination.cta &&
    !CTA_OPTIONS.has(normalizedPayload.destination.cta)
  ) {
    validationErrors.push(
      buildValidationError(
        "destination.cta",
        "Choose a supported CTA value."
      )
    );
  }

  if (validationErrors.length > 0) {
    throw new AppError(400, "Launcher review validation failed.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: validationErrors
      }
    });
  }

  return normalizedPayload;
}

async function createLauncherReview(body) {
  const payload = validateReviewPayload(body);
  const brand = getBrandOrThrow(payload.brandId);
  const campaign = await getCampaignOrThrow(payload.campaignId, {
    brandId: brand.id
  });

  const validationErrors = [];

  if (campaign.brandId !== brand.id) {
    validationErrors.push(
      buildValidationError(
        "campaignId",
        "Choose a campaign that belongs to the selected brand."
      )
    );
  }

  const adSets = await Promise.all(
    payload.adSetIds.map((adSetId) =>
      getAdSetOrThrow(adSetId, {
        brandId: brand.id,
        campaignId: campaign.id
      })
    )
  );
  const invalidAdSetIds = adSets
    .filter(
      (adSet) =>
        adSet.brandId !== brand.id || adSet.campaignId !== campaign.id
    )
    .map((adSet) => adSet.id);

  if (invalidAdSetIds.length > 0) {
    validationErrors.push(
      buildValidationError(
        "adSetIds",
        `Selected ad sets must belong to ${brand.name} / ${campaign.name}: ${invalidAdSetIds.join(
          ", "
        )}.`
      )
    );
  }

  const [facebookPage, instagramAccount, leadForm] = await Promise.all([
    getFacebookPageOrThrow(payload.identity.facebookPageId, {
      brandId: brand.id
    }),
    getInstagramAccountOrThrow(payload.identity.instagramAccountId, {
      brandId: brand.id
    }),
    getLeadFormOrThrow(payload.identity.leadFormId, {
      brandId: brand.id
    })
  ]);

  if (facebookPage.brandId !== brand.id) {
    validationErrors.push(
      buildValidationError(
        "identity.facebookPageId",
        "Choose a Facebook Page that belongs to the selected brand."
      )
    );
  }

  if (instagramAccount.brandId !== brand.id) {
    validationErrors.push(
      buildValidationError(
        "identity.instagramAccountId",
        "Choose an Instagram account that belongs to the selected brand."
      )
    );
  }

  if (leadForm.brandId !== brand.id) {
    validationErrors.push(
      buildValidationError(
        "identity.leadFormId",
        "Choose a lead form that belongs to the selected brand."
      )
    );
  }

  if (validationErrors.length > 0) {
    throw new AppError(400, "Launcher review validation failed.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: validationErrors
      }
    });
  }

  return {
    review: {
      mode: adSets.length === 1 ? "single" : "bulk",
      reviewOnly: true,
      message: REVIEW_ONLY_MESSAGE,
      summary: {
        adSetCount: adSets.length,
        creativeCount: payload.creatives.length
      },
      context: {
        brand: {
          id: brand.id,
          name: brand.name,
          adAccount: {
            id: brand.adAccountId,
            name: brand.adAccountName
          }
        },
        campaign: {
          id: campaign.id,
          name: campaign.name,
          status: campaign.status,
          objective: campaign.objectiveLabel
        },
        adSets: adSets.map((adSet) => ({
          id: adSet.id,
          name: adSet.name,
          status: adSet.status,
          audience: adSet.audienceLabel,
          optimization: adSet.optimizationLabel,
          placements: adSet.placementsLabel,
          dailyBudget: adSet.dailyBudget
        }))
      },
      identity: {
        facebookPage: {
          id: facebookPage.id,
          name: facebookPage.name,
          status: facebookPage.status
        },
        instagramAccount: {
          id: instagramAccount.id,
          name: instagramAccount.name,
          status: instagramAccount.status
        },
        leadForm: {
          id: leadForm.id,
          name: leadForm.name,
          status: leadForm.status
        }
      },
      copy: payload.copy,
      destination: payload.destination,
      tracking: payload.tracking,
      creatives: {
        count: payload.creatives.length,
        items: payload.creatives
      }
    }
  };
}

module.exports = {
  createLauncherReview
};
