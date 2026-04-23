# Changelog

## Initial setup
- created basic project structure
- added AGENTS.md
- added product spec
- added tech stack doc

## Task 001 - App shell and routing foundation
- added `react-router-dom` to the client
- replaced the Vite starter app with a shared routed internal shell
- added premium placeholder pages for Dashboard, Brands, Campaigns, Launcher, and History
- applied Wanted Sans globally with the initial product design foundation
- updated current state documentation

## Task 002 - brand selection and context foundation
- added a frontend mock brand dataset
- added a global selected brand context with localStorage persistence
- replaced the Brands placeholder with a real brand selection screen
- surfaced selected brand context inside the shared app shell
- made Campaigns, Launcher, and History depend on selected brand context with clean empty states
- updated current state documentation

## Task 003 - campaign listing and performance foundation
- added a mock campaign dataset mapped to brands
- added a global selected campaign context with brand-safe localStorage persistence
- replaced the Campaigns placeholder with a real brand-filtered campaign listing and recent performance summary
- made active campaign selection visually clear and persistent by brand
- updated Launcher to require both selected brand and selected campaign
- surfaced selected campaign context in the shared shell
- updated current state documentation

## Task 004 - ad-set selection foundation
- added a mock ad-set dataset mapped to brands and campaigns
- added a global selected ad-set context with brand-safe and campaign-safe localStorage persistence
- extended the Campaigns page with multi-select ad-set selection for the current campaign
- restored valid selected ad sets on refresh and cleared invalid selections when brand or campaign context changed
- updated Launcher to require selected brand, selected campaign, and at least one selected ad set
- added a clear launcher placeholder for the next step: ad asset and copy setup
- surfaced selected ad-set count in the shared shell
- updated current state documentation

## Task 005 - ad asset and copy setup foundation
- added mock brand-mapped datasets for Facebook Pages, Instagram accounts, and lead forms
- added a shared frontend launcher form context to preserve setup state while navigating inside the app
- replaced the Launcher placeholder with a real ad setup form for identity, copy, CTA, destination, tracking, creatives, and review
- added local image upload with preview cards and inferred format labels such as square (1:1) and portrait (4:5)
- added a review block and disabled launch action area that clearly indicates launch logic is not implemented yet
- updated current state documentation

## Task 006 - launch review and submission foundation
- added frontend validation for the required launcher fields and surfaced missing-input guidance in the UI
- added clear single launch mode vs bulk launch mode review states based on selected ad sets
- added a premium final launch review section with validation summary and controlled payload preview
- added a dry-run simulated submit flow with blocked, loading, and success states
- kept the submission layer explicitly frontend-only with no Meta or backend launch connection
- updated current state documentation

## Task 006A - UI polish and interaction fixes
- strengthened hover, pointer, and selected states for the clickable brand, campaign, and ad-set cards
- improved action button contrast and clearer disabled vs enabled treatment across the launcher flow
- improved launcher form readability, review spacing, and payload preview scanning
- tightened shared interaction affordances in the shell and interactive controls without adding new product features
- updated current state documentation

## Task 007 - backend foundation and API structure
- reorganized the Express backend into modular app, config, routes, middleware, utils, and modules layers
- added versioned API routing with `/api/v1/health` while preserving the simple `/api/health` health check
- added backend env/config handling for `PORT`, `CLIENT_ORIGIN`, `META_ACCESS_TOKEN`, and `META_AD_ACCOUNT_ID`
- added centralized not-found and JSON error handling for consistent API responses
- added a server `.env.example` and updated current state documentation

## Task 008A - backend mock contract foundation
- added backend mock contract endpoints for `GET /api/v1/brands`, `GET /api/v1/campaigns`, `GET /api/v1/adsets`, and `POST /api/v1/launcher/review`
- added backend mock data sources and thin module layers for brands, campaigns, ad sets, and launcher review
- normalized collection and review response shapes for later frontend integration
- added launcher review validation for required fields and brand-safe/campaign-safe reference matching
- improved centralized error handling so validation failures and invalid JSON return clean JSON 4xx responses
- updated current state documentation

## Task 008B - frontend-backend mock integration
- connected frontend brand loading to `GET /api/v1/brands`
- connected frontend campaign loading to `GET /api/v1/campaigns?brandId=...`
- connected frontend ad-set loading to `GET /api/v1/adsets?brandId=...&campaignId=...`
- connected launcher dry-run review submission to `POST /api/v1/launcher/review`
- preserved existing localStorage-based brand, campaign, and ad-set selection behavior while moving data loading to the backend mock contract
- added frontend loading, empty, and API error states for brands, campaigns, ad sets, and launcher review
- added a client API service layer plus configurable API base URL support and local `/api` proxying for Vite
- updated current state documentation

## Task 010 - Meta read-only status, campaigns, and ad sets integration
- added backend Meta env/config support for `META_GRAPH_VERSION` alongside the existing token and ad account settings
- added read-only Meta endpoints for `GET /api/v1/meta/status`, `GET /api/v1/meta/campaigns`, and `GET /api/v1/meta/adsets`
- added a dedicated backend Meta client layer for safe Graph API requests, pagination, and sanitized error mapping
- normalized Meta campaign and ad-set responses for future frontend use without changing the existing mock contract endpoints
- added clean centralized handling for missing Meta config, invalid tokens, empty `campaignId`, and permission-denied Meta responses
- updated current state documentation

## Task 011 - backend source switch for campaigns and ad sets
- added env-driven `DATA_SOURCE` selection so contract-backed campaign and ad-set routes can use either `mock` or `meta`
- added provider layers for campaigns and ad sets so `/api/v1/campaigns` and `/api/v1/adsets` preserve the same frontend-facing response shapes across sources
- switched launcher review validation to use the same provider-backed campaign and ad-set lookups so the downstream flow stays compatible with live Meta ids
- extended the Meta ad-set reader to include `daily_budget` so the existing contract can keep returning `dailyBudget`
- kept `/api/v1/meta/*` endpoints intact for diagnostics while enabling the existing frontend contract endpoints to return real Meta data
- updated current state documentation

## Task 012 - Meta insights for campaign summary
- added read-only Meta campaign insights fetching for the last 3 days at the backend Meta client/service layer
- enriched the existing `/api/v1/campaigns?brandId=...` contract so `DATA_SOURCE=meta` now returns real `last3Days` spend, leads, and cpl values
- kept the existing frontend campaign contract shape intact while defaulting missing or partial Meta insight values safely to zero
- kept `/api/v1/meta/*` diagnostics intact and unchanged while enriching only the contract-backed campaign provider
- updated current state documentation

## Task 013 - Meta brand assets for launcher identity
- added backend brand-asset contract routes for Pages, Instagram accounts, and lead forms under `/api/v1/brand-assets/*`
- added mock|meta provider support for launcher identity assets and wired launcher review validation to the same backend asset layer
- added Meta read-only fetching for promoted Pages, connected Instagram accounts, and lead forms with normalized frontend-safe response shapes
- replaced the frontend-local launcher identity mocks with backend-driven fetching and per-asset loading, empty, and error states
- updated current state documentation

## Task 014 - auth foundation and protected app entry
- added a backend auth module with env-backed internal login plus `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, and `POST /api/v1/auth/logout`
- added signed local session tokens and protected the main `/api/v1` app contract routes while keeping health public
- added a frontend login page, auth context, local session restore, protected routes, and logout support
- kept the existing authenticated app shell intact while surfacing the current internal session in the UI
- updated current state documentation

## Task 015 - creative asset upload foundation
- added authenticated backend image upload support with `POST /api/v1/assets/upload` and Cloudinary-backed asset normalization
- added backend Cloudinary env/config handling plus optional `DELETE /api/v1/assets/:assetId` cleanup support for uploaded creatives
- connected the launcher creative flow to backend `FormData` uploads and replaced browser-local creative previews as the main path
- added launcher uploading, partial-failure, and uploaded-asset preview states while preserving the existing review flow
- updated current state documentation
