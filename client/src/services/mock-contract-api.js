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
    name: leadForm.name,
    status: leadForm.status,
    helperText: leadForm.helperText,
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

export async function submitLauncherReview(payload, options = {}) {
  const data = await request('/v1/launcher/review', {
    ...options,
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return data?.review ?? null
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

function normalizeAuthResponse(data) {
  return {
    user: data?.user ?? null,
    session: {
      token: data?.session?.token ?? '',
      expiresAt: data?.session?.expiresAt ?? null,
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
