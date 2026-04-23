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

## Task 016 - single Meta launch write contract
- added authenticated backend `POST /api/v1/launcher/launch-single` alongside the existing dry-run review route
- rebuilt the launcher service so review and launch-single share normalized payload validation, brand/campaign/ad-set context checks, and identity asset validation
- added backend Meta write helpers for creating ad creatives and paused ads while keeping launch failures in the centralized JSON error flow
- wired single-launch validation to reject multi-ad-set payloads clearly and to use uploaded creative asset URLs plus Page / Instagram / lead-form context where appropriate
- updated current state documentation

## Task 017 - frontend single-launch integration
- connected the frontend launcher to backend `POST /api/v1/launcher/launch-single` while preserving the existing dry-run review flow
- added a clear real-launch action card with single-ad-set gating, operator-safe blocking for multi-ad-set selection, and a confirmation step before creating a real paused Meta ad
- updated launcher loading, success, and failure states so dry-run review and real single launch render separately with normalized backend details
- updated the final launcher review copy and payload messaging to reflect the real single-launch path without adding bulk launch or history
- updated current state documentation

## Task 018A - auth and launcher validation fixes
- fixed backend logout so the current signed bearer token is revoked and protected routes reject it after logout
- tightened launcher review and single-launch context validation so `DATA_SOURCE=meta` only accepts the brand mapped to the configured live Meta source brand
- added optional `META_BRAND_ID` config so the live Meta source brand can be pinned explicitly for safe validation
- kept the fix scoped to auth/session invalidation and launcher validation without touching launch product scope
- updated current state documentation

## Task 017A - launch write kill switch and safer confirmation
- added backend `LAUNCH_WRITE_ENABLED` config so real single-launch writes can be blocked safely before any Meta write call
- defaulted launch writes to disabled in `.env.example` and kept dry-run review unchanged
- added a backend-enforced fixed confirmation string requirement for real single-launch requests when writes are enabled
- surfaced the write-disabled environment state in the frontend launcher and strengthened the real-launch confirmation flow with typed confirmation
- updated current state documentation

## Task 018 - launch history and audit log foundation
- added an isolated backend launch-history module that records dry-run review attempts plus blocked, failed, and successful single-launch attempts
- added read-only `GET /api/v1/launch-history` and `GET /api/v1/launch-history/:id` endpoints with practical `type`, `status`, and `brandId` filtering
- stored operator-safe normalized audit metadata including user summary, launch context ids, identity asset ids, creative summaries, launch-write state, Meta ids, and normalized error details
- kept the history foundation backend-only for now without redesigning the frontend History screen
- updated current state documentation

## Task 019 - History page backend integration
- connected the frontend History page to `GET /api/v1/launch-history`
- added practical type and status filters while keeping history safely scoped to the selected brand as the effective brandId filter
- replaced the History placeholder with a premium read-only audit view showing operator-safe launch metadata, outcomes, and error summaries
- added loading, empty, and error states plus refresh and filter reset controls
- updated current state documentation

## Task 020 - MongoDB foundation for launch history
- added a MongoDB connection foundation for the server using Mongoose
- added a persistent launch-history schema/model and moved launch-history writes from isolated memory to MongoDB
- moved launch-history reads from isolated memory to MongoDB while preserving the existing `GET /api/v1/launch-history` contract and filtering behavior
- kept the scope limited to launch-history persistence without adding users, roles, analytics, or bulk launch
- updated current state documentation

## Task 021 - MongoDB users and auth foundation
- added a MongoDB-backed `User` model with persistent name, email, password hash, role, and active state fields
- moved backend login and current-session lookup from env-backed credentials to MongoDB-backed internal users while preserving the existing auth response contract for the frontend
- added a practical initial admin bootstrap path that seeds or updates the first internal admin user from env values during server startup when no admin user exists yet
- preserved signed bearer-session logout invalidation while keeping the frontend login flow unchanged
- updated current state documentation

## Task 022 - roles and brand access foundation
- added normalized `admin`, `operator`, and `viewer` authorization roles plus persisted `allowedBrandIds` support on MongoDB-backed users
- added shared backend authorization helpers so brand-scoped contract routes filter or block access consistently across brands, campaigns, ad sets, brand assets, launcher flows, and launch history
- kept admin access broad while scoping operator and viewer access to assigned brands only
- enforced launch-review and single-launch permissions so only admin and operator can use launcher review or real launch flows
- updated current state documentation

## Task 023 - frontend role-aware UI gating
- made the frontend role-aware from the authenticated session so the shell now surfaces session role and launcher capability state
- tightened frontend brand context handling so backend-filtered brand access clears stale stored brand selection safely when access changes
- added clean restricted-access states for Brands, Campaigns, Launcher, and History when the signed-in user has no allowed brands
- gated launcher dry-run and real launch controls in the frontend so viewer stays read-only while admin and operator keep review and launch access
- updated current state documentation

## Task 024 - admin UI for users, roles, and brand access
- added admin-only backend endpoints for listing and updating internal users under `GET /api/v1/admin/users` and `PATCH /api/v1/admin/users/:id`
- added strict backend validation for role, allowed brand ids, and active state updates while keeping user responses safe and free of `passwordHash`
- added an admin-only frontend users page at `/admin/users` with practical per-user editing for role, allowed brands, and active status
- added admin-only route and navigation gating so only admin sessions can see or access the internal admin tools
- added loading, empty, success, and error states for the new admin management flow
- updated current state documentation

## Task 025 - admin user creation foundation
- added an admin-only backend create-user endpoint at `POST /api/v1/admin/users`
- added strict backend validation for `name`, `email`, `password`, `role`, `allowedBrandIds`, and `isActive` plus safe password hashing before storage
- added clean duplicate email rejection with normalized safe user responses that never expose `passwordHash`
- added a premium create-user flow inside the existing admin users page with success and error handling plus immediate list updates
- updated current state documentation

## Task 026 - brand management and Meta account mapping
- added a MongoDB-backed brand model plus startup seeding of the original brand records so the shared brand contract now persists beyond static server memory
- added admin-only backend brand management endpoints for listing, creating, and updating brands under `GET /api/v1/admin/brands`, `POST /api/v1/admin/brands`, and `PATCH /api/v1/admin/brands/:id`
- added strict backend validation for `name`, `description`, `metaAdAccountId`, and `isActive`, including safe generated brand ids and clean conflict handling
- added an admin-only frontend brands page with premium create and update flows, practical status/mapping summaries, and loading, empty, success, and error states
- aligned admin user brand assignment with the new admin brand list and updated current state documentation

## Task 027 - admin brand asset diagnostics
- added an admin-only frontend diagnostics page for inspecting Pages, Instagram accounts, and lead forms per brand through the existing read-only brand-assets contract
- extended the client brand-asset normalizers so Instagram accounts and lead forms retain Page linkage fields needed for diagnostics mismatch checks
- added clear diagnostics loading, empty, error, and mismatch states, including Meta account mapping warnings and Page-link mismatch highlights
- added admin navigation and brand-management entry points into the new read-only diagnostics flow without adding any write/edit asset management
- updated current state documentation

## Task 028 - per-brand Meta account switching
- added shared backend brand-to-Meta account resolution so brand-scoped read routes now use each brand's persisted `metaAdAccountId`
- updated Meta-backed campaign, ad-set, and brand-asset providers to resolve against the selected brand's own ad account while keeping the existing frontend contract routes stable
- added clean normalized failures for missing or invalid brand Meta account mappings before any read-only Meta request is attempted
- updated the Meta diagnostics endpoints and admin brand diagnostics page so live status now reflects the selected brand's own mapped account context
- kept real launch writes untouched except for an explicit write-side safety limit while per-brand read switching is rolled out
- updated current state documentation

## Task 029 - write-side per-brand Meta account switching
- updated backend single-launch so `POST /api/v1/launcher/launch-single` now resolves the selected brand's own persisted `metaAdAccountId`
- applied that brand-scoped Meta account to both ad creative creation and paused ad creation while keeping the existing launch-single request and response contract stable
- removed the old shared live-brand write restriction and now fail cleanly through the existing normalized error flow when a brand mapping is missing, invalid, or inaccessible
- preserved the launch kill switch and confirmation safety gates without triggering any live Meta write during implementation
- updated current state documentation

## Task 030 - bulk launch foundation
- added backend `POST /api/v1/launcher/launch-bulk` with auth, typed confirmation, launch kill-switch enforcement, and strict true-multi-ad-set validation
- reused the existing launcher context validation so bulk launch keeps brand, campaign, ad-set, Page, Instagram, and lead-form relationships strict and operator-safe
- applied the selected brand's own persisted `metaAdAccountId` to bulk Meta write calls and returned normalized per-ad-set paused-ad results
- extended launch-history recording so dry-run, single-launch, and bulk-launch attempts now share the same audit pipeline and operator-safe persistence
- added minimal History-page compatibility for bulk-launch labels and filters without redesigning the frontend
- updated current state documentation

## Task 031 - frontend bulk launch integration
- connected the frontend launcher to backend `POST /api/v1/launcher/launch-bulk` while preserving the existing single-launch path for exactly one selected ad set
- kept backend dry-run review available in both single and bulk modes and preserved the existing launch kill-switch awareness plus typed confirmation flow for real launch
- updated the launcher UI so real launch clearly distinguishes single vs bulk mode and no longer treats multi-ad-set launch as frontend-blocked
- added normalized bulk per-ad-set real-launch success rendering plus safer bulk-aware launcher copy across the final review section
- updated current state documentation
