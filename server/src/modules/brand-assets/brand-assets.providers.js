const config = require("../../config/env");
const metaService = require("../meta/meta.service");
const {
  getBrandMetaAccountContextOrThrow
} = require("../brands/brands.service");
const {
  getFacebookPageById,
  getFacebookPagesForBrand,
  getInstagramAccountById,
  getInstagramAccountsForBrand,
  getLeadFormById,
  getLeadFormsForBrand
} = require("./brand-assets.data");

function sortAssets(left, right) {
  if (left.status === right.status) {
    return left.name.localeCompare(right.name);
  }

  return left.status === "active" ? -1 : 1;
}

function normalizeStatus(value) {
  return value ? String(value).trim().toLowerCase() : "active";
}

function normalizeMetaPage(page, brand) {
  return {
    id: page.id,
    brandId: brand?.id ?? null,
    name: page.name,
    status: normalizeStatus(page.status),
    helperText:
      page.helperText ||
      "Available from the brand-mapped Meta ad account."
  };
}

function normalizeMetaInstagramAccount(account, brand) {
  return {
    id: account.id,
    brandId: brand?.id ?? null,
    pageId: account.pageId || null,
    pageName: account.pageName || null,
    name: account.name,
    username: account.username || null,
    status: normalizeStatus(account.status),
    helperText:
      account.helperText ||
      "Connected Instagram account available from the brand-mapped Meta account."
  };
}

function normalizeMetaLeadForm(leadForm, brand) {
  return {
    id: leadForm.id,
    brandId: brand?.id ?? null,
    pageId: leadForm.pageId || null,
    pageName: leadForm.pageName || null,
    name: leadForm.name,
    status: normalizeStatus(leadForm.status),
    helperText:
      leadForm.helperText ||
      "Lead form available from the brand-mapped Meta Pages."
  };
}

async function listFacebookPageRecordsForBrand(brand) {
  if (config.dataSource === "meta") {
    const metaContext = await getBrandMetaAccountContextOrThrow(brand);
    const metaPages = await metaService.listPromotedPages({
      adAccountId: metaContext.adAccountId
    });

    return metaPages.items
      .map((page) => normalizeMetaPage(page, metaContext.brand))
      .sort(sortAssets);
  }

  return getFacebookPagesForBrand(brand.id);
}

async function listInstagramAccountRecordsForBrand(brand) {
  if (config.dataSource === "meta") {
    const metaContext = await getBrandMetaAccountContextOrThrow(brand);
    const metaAccounts = await metaService.listInstagramAccounts({
      adAccountId: metaContext.adAccountId
    });

    return metaAccounts.items
      .map((account) => normalizeMetaInstagramAccount(account, metaContext.brand))
      .sort(sortAssets);
  }

  return getInstagramAccountsForBrand(brand.id);
}

async function listLeadFormRecordsForBrand(brand) {
  if (config.dataSource === "meta") {
    const metaContext = await getBrandMetaAccountContextOrThrow(brand);
    const metaLeadForms = await metaService.listLeadForms({
      adAccountId: metaContext.adAccountId
    });

    return metaLeadForms.items
      .map((leadForm) => normalizeMetaLeadForm(leadForm, metaContext.brand))
      .sort(sortAssets);
  }

  return getLeadFormsForBrand(brand.id);
}

async function getFacebookPageRecordById(pageId, options = {}) {
  const normalizedPageId = String(pageId || "").trim();

  if (!normalizedPageId) {
    return null;
  }

  if (config.dataSource === "meta") {
    const pages = await listFacebookPageRecordsForBrand(options.brand);

    return pages.find((page) => page.id === normalizedPageId) ?? null;
  }

  return getFacebookPageById(normalizedPageId);
}

async function getInstagramAccountRecordById(accountId, options = {}) {
  const normalizedAccountId = String(accountId || "").trim();

  if (!normalizedAccountId) {
    return null;
  }

  if (config.dataSource === "meta") {
    const accounts = await listInstagramAccountRecordsForBrand(options.brand);

    return accounts.find((account) => account.id === normalizedAccountId) ?? null;
  }

  return getInstagramAccountById(normalizedAccountId);
}

async function getLeadFormRecordById(leadFormId, options = {}) {
  const normalizedLeadFormId = String(leadFormId || "").trim();

  if (!normalizedLeadFormId) {
    return null;
  }

  if (config.dataSource === "meta") {
    const leadForms = await listLeadFormRecordsForBrand(options.brand);

    return leadForms.find((leadForm) => leadForm.id === normalizedLeadFormId) ?? null;
  }

  return getLeadFormById(normalizedLeadFormId);
}

module.exports = {
  listFacebookPageRecordsForBrand,
  listInstagramAccountRecordsForBrand,
  listLeadFormRecordsForBrand,
  getFacebookPageRecordById,
  getInstagramAccountRecordById,
  getLeadFormRecordById
};
