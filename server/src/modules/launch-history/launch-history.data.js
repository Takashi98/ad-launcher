const mongoose = require("mongoose");

const LaunchHistoryModel = require("./launch-history.model");

function normalizeRequiredString(value) {
  const normalizedValue = String(value || "").trim();

  return normalizedValue || null;
}

function normalizeNumber(value) {
  return Number.isFinite(value) ? value : null;
}

function normalizeValidationFields(fields) {
  return Array.isArray(fields)
    ? fields.map((field) => ({
        field: normalizeRequiredString(field?.field),
        message: normalizeRequiredString(field?.message)
      }))
    : undefined;
}

function normalizeCreatives(creatives) {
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

function normalizeResults(results) {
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

function normalizeRecordForWrite(record) {
  return {
    type: record.type,
    mode: normalizeRequiredString(record.mode),
    status: record.status,
    user: {
      email: normalizeRequiredString(record.user?.email),
      name: normalizeRequiredString(record.user?.name),
      role: normalizeRequiredString(record.user?.role)
    },
    brandId: normalizeRequiredString(record.brandId),
    brandName: normalizeRequiredString(record.brandName),
    campaignId: normalizeRequiredString(record.campaignId),
    campaignName: normalizeRequiredString(record.campaignName),
    adSetIds: Array.isArray(record.adSetIds)
      ? record.adSetIds.map((adSetId) => normalizeRequiredString(adSetId)).filter(Boolean)
      : [],
    adName: normalizeRequiredString(record.adName),
    identity: {
      facebookPageId: normalizeRequiredString(record.identity?.facebookPageId),
      instagramAccountId: normalizeRequiredString(
        record.identity?.instagramAccountId
      ),
      leadFormId: normalizeRequiredString(record.identity?.leadFormId)
    },
    creatives: normalizeCreatives(record.creatives),
    results: normalizeResults(record.results),
    launchWriteEnabled: Boolean(record.launchWriteEnabled),
    meta: {
      adCreativeId: normalizeRequiredString(record.meta?.adCreativeId),
      adId: normalizeRequiredString(record.meta?.adId)
    },
    error: record.error
      ? {
          code: normalizeRequiredString(record.error.code),
          message: normalizeRequiredString(record.error.message),
          step: normalizeRequiredString(record.error.step),
          fields: normalizeValidationFields(record.error.fields)
        }
      : undefined,
    message: normalizeRequiredString(record.message),
    summary: record.summary
      ? {
          adSetCount: normalizeNumber(record.summary.adSetCount),
          creativeCount: normalizeNumber(record.summary.creativeCount),
          resultCount: normalizeNumber(record.summary.resultCount)
        }
      : undefined
  };
}

function normalizeRecordForRead(document) {
  if (!document) {
    return null;
  }

  return {
    id: String(document._id),
    type: document.type,
    mode: document.mode || null,
    status: document.status,
    user: document.user || null,
    brandId: document.brandId || null,
    brandName: document.brandName || null,
    campaignId: document.campaignId || null,
    campaignName: document.campaignName || null,
    adSetIds: Array.isArray(document.adSetIds) ? document.adSetIds : [],
    adName: document.adName || null,
    identity: {
      facebookPageId: document.identity?.facebookPageId || null,
      instagramAccountId: document.identity?.instagramAccountId || null,
      leadFormId: document.identity?.leadFormId || null
    },
    creatives: Array.isArray(document.creatives) ? document.creatives : [],
    results: Array.isArray(document.results) ? document.results : [],
    launchWriteEnabled: Boolean(document.launchWriteEnabled),
    meta: {
      adCreativeId: document.meta?.adCreativeId || null,
      adId: document.meta?.adId || null
    },
    error: document.error?.code
      ? {
          code: document.error.code,
          message: document.error.message || null,
          step: document.error.step || null,
          ...(Array.isArray(document.error.fields) && document.error.fields.length > 0
            ? {
                fields: document.error.fields
              }
            : {})
        }
      : null,
    message: document.message || null,
    summary:
      document.summary?.adSetCount != null ||
      document.summary?.creativeCount != null ||
      document.summary?.resultCount != null
        ? {
            adSetCount: normalizeNumber(document.summary?.adSetCount),
            creativeCount: normalizeNumber(document.summary?.creativeCount),
            resultCount: normalizeNumber(document.summary?.resultCount)
          }
        : null,
    createdAt: document.createdAt
      ? new Date(document.createdAt).toISOString()
      : null
  };
}

async function insertRecord(record) {
  const document = await LaunchHistoryModel.create(normalizeRecordForWrite(record));

  return normalizeRecordForRead(document.toObject());
}

function buildQuery(filters = {}) {
  const query = {};

  if (filters.type) {
    query.type = filters.type;
  }

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.brandId) {
    query.brandId = filters.brandId;
  } else if (Array.isArray(filters.brandIds)) {
    query.brandId = {
      $in: filters.brandIds
    };
  }

  return query;
}

async function listRecords(filters = {}) {
  const documents = await LaunchHistoryModel.find(buildQuery(filters))
    .sort({ createdAt: -1 })
    .lean();

  return documents.map(normalizeRecordForRead);
}

async function getRecordById(recordId) {
  if (!mongoose.isValidObjectId(recordId)) {
    return null;
  }

  const document = await LaunchHistoryModel.findById(recordId).lean();

  return normalizeRecordForRead(document);
}

module.exports = {
  getRecordById,
  insertRecord,
  listRecords
};
