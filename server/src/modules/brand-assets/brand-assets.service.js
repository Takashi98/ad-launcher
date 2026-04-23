const config = require("../../config/env");
const AppError = require("../../utils/app-error");
const { getBrandOrThrow } = require("../brands/brands.service");
const {
  getFacebookPageRecordById,
  getInstagramAccountRecordById,
  getLeadFormRecordById,
  listFacebookPageRecordsForBrand,
  listInstagramAccountRecordsForBrand,
  listLeadFormRecordsForBrand
} = require("./brand-assets.providers");

function validateBrandId(brandId) {
  if (!brandId || !brandId.trim()) {
    throw new AppError(400, "brandId is required.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field: "brandId",
            message: "Provide a brandId query parameter."
          }
        ]
      }
    });
  }

  return brandId.trim();
}

function buildCollectionMeta(brand, items) {
  return {
    count: items.length,
    source: config.dataSource,
    brand: {
      id: brand.id,
      name: brand.name
    }
  };
}

function buildPageResponse(page) {
  return {
    id: page.id,
    brandId: page.brandId,
    name: page.name,
    status: page.status,
    helperText: page.helperText
  };
}

function buildInstagramAccountResponse(account) {
  return {
    id: account.id,
    brandId: account.brandId,
    pageId: account.pageId || null,
    pageName: account.pageName || null,
    name: account.name,
    username: account.username || null,
    status: account.status,
    helperText: account.helperText
  };
}

function buildLeadFormResponse(leadForm) {
  return {
    id: leadForm.id,
    brandId: leadForm.brandId,
    pageId: leadForm.pageId || null,
    pageName: leadForm.pageName || null,
    name: leadForm.name,
    status: leadForm.status,
    helperText: leadForm.helperText
  };
}

async function listFacebookPages(brandId, authUser) {
  const brand = await getBrandOrThrow(validateBrandId(brandId), {
    user: authUser
  });
  const pages = await listFacebookPageRecordsForBrand(brand);

  return {
    items: pages.map(buildPageResponse),
    meta: buildCollectionMeta(brand, pages)
  };
}

async function listInstagramAccounts(brandId, authUser) {
  const brand = await getBrandOrThrow(validateBrandId(brandId), {
    user: authUser
  });
  const accounts = await listInstagramAccountRecordsForBrand(brand);

  return {
    items: accounts.map(buildInstagramAccountResponse),
    meta: buildCollectionMeta(brand, accounts)
  };
}

async function listLeadForms(brandId, authUser) {
  const brand = await getBrandOrThrow(validateBrandId(brandId), {
    user: authUser
  });
  const leadForms = await listLeadFormRecordsForBrand(brand);

  return {
    items: leadForms.map(buildLeadFormResponse),
    meta: buildCollectionMeta(brand, leadForms)
  };
}

async function getFacebookPageOrThrow(pageId, options = {}) {
  const normalizedPageId = String(pageId || "").trim();
  const brand = options.brandId
    ? await getBrandOrThrow(options.brandId.trim())
    : null;
  const page = await getFacebookPageRecordById(normalizedPageId, {
    brand
  });

  if (!page) {
    throw new AppError(404, `Facebook Page ${normalizedPageId} was not found.`, {
      code: "FACEBOOK_PAGE_NOT_FOUND",
      details: {
        facebookPageId: normalizedPageId
      }
    });
  }

  return page;
}

async function getInstagramAccountOrThrow(accountId, options = {}) {
  const normalizedAccountId = String(accountId || "").trim();
  const brand = options.brandId
    ? await getBrandOrThrow(options.brandId.trim())
    : null;
  const account = await getInstagramAccountRecordById(normalizedAccountId, {
    brand
  });

  if (!account) {
    throw new AppError(
      404,
      `Instagram account ${normalizedAccountId} was not found.`,
      {
        code: "INSTAGRAM_ACCOUNT_NOT_FOUND",
        details: {
          instagramAccountId: normalizedAccountId
        }
      }
    );
  }

  return account;
}

async function getLeadFormOrThrow(leadFormId, options = {}) {
  const normalizedLeadFormId = String(leadFormId || "").trim();
  const brand = options.brandId
    ? await getBrandOrThrow(options.brandId.trim())
    : null;
  const leadForm = await getLeadFormRecordById(normalizedLeadFormId, {
    brand
  });

  if (!leadForm) {
    throw new AppError(404, `Lead form ${normalizedLeadFormId} was not found.`, {
      code: "LEAD_FORM_NOT_FOUND",
      details: {
        leadFormId: normalizedLeadFormId
      }
    });
  }

  return leadForm;
}

module.exports = {
  listFacebookPages,
  listInstagramAccounts,
  listLeadForms,
  getFacebookPageOrThrow,
  getInstagramAccountOrThrow,
  getLeadFormOrThrow
};
