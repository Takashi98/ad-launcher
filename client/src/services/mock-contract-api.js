const DEFAULT_API_BASE_URL = '/api'
import { getStoredAuthToken } from '../app/auth-storage.js'

const rawApiBaseUrl =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.trim()
    : ''

const API_BASE_URL = (rawApiBaseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '')

const defaultPerformanceSummary = {
  campaignCount: 0,
  activeCampaignCount: 0,
  inactiveCampaignCount: 0,
  last3Days: {
    spend: 0,
    leads: 0,
    cpl: 0,
  },
}

const defaultAppCapabilities = {
  launchWriteEnabled: false,
  launchConfirmationText: 'CREATE PAUSED META AD',
}

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'REQUEST_ERROR', details = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

function buildApiUrl(path) {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

async function parseResponseBody(response) {
  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  return text ? { message: text } : null
}

async function request(path, options = {}) {
  const requestUrl = buildApiUrl(path)
  const authToken = getStoredAuthToken()
  const isFormDataBody =
    typeof FormData !== 'undefined' && options.body instanceof FormData
  let response

  try {
    response = await fetch(requestUrl, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body && !isFormDataBody
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new ApiError('Unable to reach the backend API.', {
      status: 0,
      code: 'NETWORK_ERROR',
    })
  }

  const responseBody = await parseResponseBody(response)

  if (!response.ok || responseBody?.ok === false) {
    throw new ApiError(
      responseBody?.error?.message ||
        responseBody?.message ||
        'The backend API request failed.',
      {
        status: response.status,
        code: responseBody?.error?.code || 'REQUEST_ERROR',
        details: responseBody?.error?.details || null,
      },
    )
  }

  return responseBody?.data ?? responseBody
}

function normalizeBrand(brand) {
  return {
    id: brand.id,
    name: brand.name,
    vertical: brand.vertical,
    market: brand.market,
    adAccountName: brand.adAccount?.name ?? '',
    adAccountId: brand.adAccount?.id ?? '',
    pageName: brand.identity?.facebookPageName ?? '',
    instagramHandle: brand.identity?.instagramHandle ?? '',
    leadForms: Array.isArray(brand.leadForms) ? brand.leadForms : [],
    activeCampaigns: brand.stats?.activeCampaignCount ?? 0,
    primaryObjective: brand.primaryObjective,
    summary: brand.summary,
  }
}

function normalizeCampaign(campaign) {
  return {
    id: campaign.id,
    brandId: campaign.brandId,
    name: campaign.name,
    status: campaign.status,
    objectiveLabel: campaign.objective,
    adAccountLabel: campaign.adAccount?.name ?? '',
    last3Days: campaign.last3Days ?? defaultPerformanceSummary.last3Days,
    description: campaign.description,
  }
}

function normalizeAdSet(adSet) {
  return {
    id: adSet.id,
    brandId: adSet.brandId,
    campaignId: adSet.campaignId,
    name: adSet.name,
    status: adSet.status,
    audienceLabel: adSet.audience,
    optimizationLabel: adSet.optimization,
    placementsLabel: adSet.placements,
    dailyBudget: adSet.dailyBudget,
    description: adSet.description,
  }
}

function normalizeBrandPage(page) {
  return {
    id: page.id,
    brandId: page.brandId,
    name: page.name,
    status: page.status,
    helperText: page.helperText,
  }
}

function normalizeInstagramAccount(account) {
  return {
    id: account.id,
    brandId: account.brandId,
    pageId: account.pageId ?? '',
    pageName: account.pageName ?? '',
    name: account.name,
    username: account.username ?? '',
    status: account.status,
    helperText: account.helperText,
  }
}

function normalizeLeadForm(leadForm) {
  return {
    id: leadForm.id,
    brandId: leadForm.brandId,
    pageId: leadForm.pageId ?? '',
    pageName: leadForm.pageName ?? '',
    name: leadForm.name,
    status: leadForm.status,
    helperText: leadForm.helperText,
  }
}

function normalizeMetaStatus(data) {
  return {
    config: {
      accessTokenConfigured: Boolean(data?.config?.accessTokenConfigured),
      adAccountIdConfigured: Boolean(data?.config?.adAccountIdConfigured),
      graphVersionConfigured: Boolean(data?.config?.graphVersionConfigured),
      adAccountId: data?.config?.adAccountId ?? '',
      graphVersion: data?.config?.graphVersion ?? '',
    },
    connection: {
      apiReachable: Boolean(data?.connection?.apiReachable),
      adAccountAccessible: Boolean(data?.connection?.adAccountAccessible),
    },
    account: {
      id: data?.account?.id ?? '',
      name: data?.account?.name ?? '',
      status: data?.account?.status ?? 'unknown',
      statusCode: data?.account?.statusCode ?? null,
      currency: data?.account?.currency ?? '',
      timezoneName: data?.account?.timezoneName ?? '',
    },
  }
}

function normalizeAdminUser(user) {
  return {
    id: user?.id ?? '',
    name: user?.name ?? '',
    email: user?.email ?? '',
    role: user?.role ?? 'viewer',
    isActive: Boolean(user?.isActive),
    allowedBrandIds: Array.isArray(user?.allowedBrandIds)
      ? user.allowedBrandIds
      : [],
    createdAt: user?.createdAt ?? null,
    updatedAt: user?.updatedAt ?? null,
  }
}

function normalizeAdminBrand(brand) {
  return {
    id: brand?.id ?? '',
    name: brand?.name ?? '',
    description: brand?.description ?? '',
    metaAdAccountId: brand?.metaAdAccountId ?? '',
    isActive: Boolean(brand?.isActive),
    createdAt: brand?.createdAt ?? null,
    updatedAt: brand?.updatedAt ?? null,
  }
}

function formatAssetBytes(bytes) {
  if (!bytes || bytes <= 0) {
    return 'Unknown size'
  }

  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function normalizeUploadedAsset(asset) {
  return {
    id: asset.id,
    name: asset.name,
    url: asset.url ?? '',
    secureUrl: asset.secureUrl ?? asset.url ?? '',
    previewUrl: asset.secureUrl ?? asset.url ?? '',
    formatLabel: asset.formatLabel ?? 'Image',
    width: asset.width ?? null,
    height: asset.height ?? null,
    bytes: asset.bytes ?? 0,
    fileSizeLabel: formatAssetBytes(asset.bytes ?? 0),
    provider: asset.provider ?? 'cloudinary',
    createdAt: asset.createdAt ?? null,
  }
}

function normalizeBulkLaunchResultItem(result) {
  return {
    adSetId: result?.adSetId ?? '',
    adSetName: result?.adSetName ?? '',
    adCreativeId: result?.adCreativeId ?? '',
    adId: result?.adId ?? '',
    adName: result?.adName ?? '',
    status: result?.status ?? 'unknown',
  }
}

function normalizeLaunchHistoryRecord(record) {
  return {
    id: record.id,
    type: record.type ?? 'dry_run',
    mode: record.mode ?? null,
    status: record.status ?? 'failed',
    user: record.user
      ? {
          email: record.user.email ?? '',
          name: record.user.name ?? '',
          role: record.user.role ?? '',
        }
      : null,
    brandId: record.brandId ?? '',
    brandName: record.brandName ?? '',
    campaignId: record.campaignId ?? '',
    campaignName: record.campaignName ?? '',
    adSetIds: Array.isArray(record.adSetIds) ? record.adSetIds : [],
    adName: record.adName ?? '',
    identity: {
      facebookPageId: record.identity?.facebookPageId ?? '',
      instagramAccountId: record.identity?.instagramAccountId ?? '',
      leadFormId: record.identity?.leadFormId ?? '',
    },
    creatives: Array.isArray(record.creatives)
      ? record.creatives.map((creative) => ({
          id: creative.id ?? '',
          name: creative.name ?? '',
          provider: creative.provider ?? '',
          format: creative.format ?? '',
          width: creative.width ?? null,
          height: creative.height ?? null,
          bytes: creative.bytes ?? 0,
          fileSizeLabel: formatAssetBytes(creative.bytes ?? 0),
        }))
      : [],
    launchWriteEnabled: Boolean(record.launchWriteEnabled),
    meta: {
      adCreativeId: record.meta?.adCreativeId ?? '',
      adId: record.meta?.adId ?? '',
    },
    error: record.error
      ? {
          code: record.error.code ?? '',
          message: record.error.message ?? '',
          step: record.error.step ?? '',
          fields: Array.isArray(record.error.fields) ? record.error.fields : [],
        }
      : null,
    message: record.message ?? '',
    summary: record.summary ?? null,
    createdAt: record.createdAt ?? null,
  }
}

function buildHistoryQuery(filters = {}) {
  const searchParams = new URLSearchParams()

  if (filters.type) {
    searchParams.set('type', filters.type)
  }

  if (filters.status) {
    searchParams.set('status', filters.status)
  }

  if (filters.brandId) {
    searchParams.set('brandId', filters.brandId)
  }

  const queryString = searchParams.toString()

  return queryString ? `?${queryString}` : ''
}

export function getDefaultPerformanceSummary() {
  return defaultPerformanceSummary
}

export async function fetchBrands(options = {}) {
  const data = await request('/v1/brands', options)

  return {
    items: Array.isArray(data?.items) ? data.items.map(normalizeBrand) : [],
    meta: data?.meta ?? { count: 0 },
  }
}

export async function fetchCampaigns(brandId, options = {}) {
  const data = await request(
    `/v1/campaigns?brandId=${encodeURIComponent(brandId)}`,
    options,
  )

  return {
    items: Array.isArray(data?.items) ? data.items.map(normalizeCampaign) : [],
    meta: {
      ...data?.meta,
      summary: data?.meta?.summary ?? defaultPerformanceSummary,
    },
  }
}

export async function fetchAdSets(brandId, campaignId, options = {}) {
  const data = await request(
    `/v1/adsets?brandId=${encodeURIComponent(brandId)}&campaignId=${encodeURIComponent(campaignId)}`,
    options,
  )

  return {
    items: Array.isArray(data?.items) ? data.items.map(normalizeAdSet) : [],
    meta: data?.meta ?? { count: 0 },
  }
}

export async function fetchBrandPages(brandId, options = {}) {
  const data = await request(
    `/v1/brand-assets/pages?brandId=${encodeURIComponent(brandId)}`,
    options,
  )

  return {
    items: Array.isArray(data?.items) ? data.items.map(normalizeBrandPage) : [],
    meta: data?.meta ?? { count: 0 },
  }
}

export async function fetchBrandInstagramAccounts(brandId, options = {}) {
  const data = await request(
    `/v1/brand-assets/instagram-accounts?brandId=${encodeURIComponent(brandId)}`,
    options,
  )

  return {
    items: Array.isArray(data?.items)
      ? data.items.map(normalizeInstagramAccount)
      : [],
    meta: data?.meta ?? { count: 0 },
  }
}

export async function fetchBrandLeadForms(brandId, options = {}) {
  const data = await request(
    `/v1/brand-assets/lead-forms?brandId=${encodeURIComponent(brandId)}`,
    options,
  )

  return {
    items: Array.isArray(data?.items) ? data.items.map(normalizeLeadForm) : [],
    meta: data?.meta ?? { count: 0 },
  }
}

export async function fetchMetaStatus(brandId, options = {}) {
  const queryString = brandId
    ? `?brandId=${encodeURIComponent(brandId)}`
    : ''
  const data = await request(`/v1/meta/status${queryString}`, options)

  return normalizeMetaStatus(data)
}

export async function submitLauncherReview(payload, options = {}) {
  const data = await request('/v1/launcher/review', {
    ...options,
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return data?.review ?? null
}

export async function submitLauncherSingleLaunch(payload, options = {}) {
  const data = await request('/v1/launcher/launch-single', {
    ...options,
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return {
    mode: data?.mode ?? 'single',
    launchType: data?.launchType ?? 'meta-single-ad',
    brandId: data?.brandId ?? '',
    campaignId: data?.campaignId ?? '',
    adSetId: data?.adSetId ?? '',
    adCreativeId: data?.adCreativeId ?? '',
    adId: data?.adId ?? '',
    adName: data?.adName ?? '',
    status: data?.status ?? 'unknown',
    message: data?.message ?? '',
  }
}

export async function submitLauncherBulkLaunch(payload, options = {}) {
  const data = await request('/v1/launcher/launch-bulk', {
    ...options,
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return {
    mode: data?.mode ?? 'bulk',
    launchType: data?.launchType ?? 'meta-bulk-ads',
    brandId: data?.brandId ?? '',
    campaignId: data?.campaignId ?? '',
    adSetIds: Array.isArray(data?.adSetIds) ? data.adSetIds : [],
    results: Array.isArray(data?.results)
      ? data.results.map(normalizeBulkLaunchResultItem)
      : [],
    summary: {
      adSetCount: data?.summary?.adSetCount ?? 0,
      creativeCount: data?.summary?.creativeCount ?? 0,
      resultCount: data?.summary?.resultCount ?? 0,
    },
    message: data?.message ?? '',
  }
}

export async function uploadCreativeAssets(files, options = {}) {
  const formData = new FormData()

  Array.from(files).forEach((file) => {
    formData.append('files', file)
  })

  const data = await request('/v1/assets/upload', {
    ...options,
    method: 'POST',
    body: formData,
  })

  return {
    items: Array.isArray(data?.items)
      ? data.items.map(normalizeUploadedAsset)
      : [],
    meta: data?.meta ?? {
      count: 0,
      uploadedCount: 0,
      failedCount: 0,
      provider: 'cloudinary',
    },
    errors: Array.isArray(data?.errors) ? data.errors : [],
  }
}

export async function deleteCreativeAsset(assetId, options = {}) {
  const data = await request(`/v1/assets/${encodeURIComponent(assetId)}`, {
    ...options,
    method: 'DELETE',
  })

  return {
    id: data?.id ?? assetId,
    deleted: Boolean(data?.deleted),
    provider: data?.provider ?? 'cloudinary',
    status: data?.status ?? 'unknown',
  }
}

export async function fetchLaunchHistory(filters = {}, options = {}) {
  const data = await request(`/v1/launch-history${buildHistoryQuery(filters)}`, options)

  return {
    items: Array.isArray(data?.items)
      ? data.items.map(normalizeLaunchHistoryRecord)
      : [],
    meta: {
      count: data?.meta?.count ?? 0,
      filters: data?.meta?.filters ?? {
        type: null,
        status: null,
        brandId: null,
      },
    },
  }
}

export async function fetchAdminUsers(options = {}) {
  const data = await request('/v1/admin/users', options)

  return {
    items: Array.isArray(data?.items) ? data.items.map(normalizeAdminUser) : [],
    meta: data?.meta ?? { count: 0 },
  }
}

export async function fetchAdminBrands(options = {}) {
  const data = await request('/v1/admin/brands', options)

  return {
    items: Array.isArray(data?.items)
      ? data.items.map(normalizeAdminBrand)
      : [],
    meta: data?.meta ?? { count: 0 },
  }
}

export async function createAdminUser(payload, options = {}) {
  const data = await request('/v1/admin/users', {
    ...options,
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return normalizeAdminUser(data?.user)
}

export async function createAdminBrand(payload, options = {}) {
  const data = await request('/v1/admin/brands', {
    ...options,
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return normalizeAdminBrand(data?.brand)
}

export async function updateAdminUser(userId, updates, options = {}) {
  const data = await request(`/v1/admin/users/${encodeURIComponent(userId)}`, {
    ...options,
    method: 'PATCH',
    body: JSON.stringify(updates),
  })

  return normalizeAdminUser(data?.user)
}

export async function updateAdminBrand(brandId, updates, options = {}) {
  const data = await request(`/v1/admin/brands/${encodeURIComponent(brandId)}`, {
    ...options,
    method: 'PATCH',
    body: JSON.stringify(updates),
  })

  return normalizeAdminBrand(data?.brand)
}

function normalizeAuthResponse(data) {
  return {
    user: data?.user ?? null,
    session: {
      token: data?.session?.token ?? '',
      expiresAt: data?.session?.expiresAt ?? null,
    },
    capabilities: {
      launchWriteEnabled:
        typeof data?.capabilities?.launchWriteEnabled === 'boolean'
          ? data.capabilities.launchWriteEnabled
          : defaultAppCapabilities.launchWriteEnabled,
      launchConfirmationText:
        data?.capabilities?.launchConfirmationText ??
        defaultAppCapabilities.launchConfirmationText,
    },
  }
}

export async function loginAuth(credentials, options = {}) {
  const data = await request('/v1/auth/login', {
    ...options,
    method: 'POST',
    body: JSON.stringify(credentials),
  })

  return normalizeAuthResponse(data)
}

export async function fetchCurrentSession(options = {}) {
  const data = await request('/v1/auth/me', {
    ...options,
    method: 'GET',
  })

  return normalizeAuthResponse(data)
}

export async function logoutAuth(options = {}) {
  const data = await request('/v1/auth/logout', {
    ...options,
    method: 'POST',
  })

  return data ?? { loggedOut: true }
}
