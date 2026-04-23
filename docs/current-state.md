# Current State

## Product
DFY Meta Ads Launcher

## What is built so far
- root repo structure created
- AGENTS.md created
- README.md created
- docs/product-spec.md created
- docs/tech-stack.md created
- basic Vite React client shell is running
- basic Express server shell is running
- server health route exists
- root can run both client and server with `npm run dev`
- React Router foundation is set up in the client
- premium shared frontend shell exists with header and sidebar navigation
- routed frontend pages exist for Dashboard, Brands, Campaigns, Launcher, and History
- active navigation states are implemented
- Wanted Sans is applied as the global product font
- base design system direction is established with black / white / zinc / slate styling
- frontend mock brand dataset exists
- global selected brand context exists in the client
- brand selection works from the Brands page
- selected brand persists through localStorage and restores on refresh
- shared app shell shows the current brand context
- Campaigns, Launcher, and History now depend on selected brand context and show empty states when missing
- frontend mock campaign dataset exists and is mapped to brands
- global selected campaign context exists in the client
- Campaigns shows only campaigns for the selected brand
- Campaigns includes a recent performance summary using last-3-days mock metrics
- selected campaign persists through localStorage in a brand-safe way and restores when valid
- Launcher now depends on both selected brand and selected campaign
- frontend mock ad-set dataset exists and is mapped to brands and campaigns
- global selected ad-set context exists in the client
- Campaigns supports selecting one or more ad sets for the selected campaign
- selected ad sets persist through localStorage in a brand-safe and campaign-safe way and restore when valid
- Launcher now depends on selected brand, selected campaign, and at least one selected ad set
- Launcher shows a placeholder for the next step: ad asset and copy setup
- frontend mock datasets now exist for brand-mapped Facebook Pages, Instagram accounts, and lead forms
- Launcher now shows a real frontend setup form after brand, campaign, and ad sets are selected
- Launcher includes context summary, identity setup, copy setup, CTA and destination setup, tracking placeholder inputs, uploaded creative handling, and review block sections
- Launcher form state is preserved while navigating inside the app through shared frontend context
- Launcher now uploads image creatives through the authenticated backend and shows Cloudinary-backed preview cards with inferred format labels such as square (1:1) and portrait (4:5)
- Launcher clearly indicates that actual launch logic is not implemented yet
- Launcher now validates required launch fields on the frontend before simulated submission
- Launcher clearly distinguishes single launch mode vs bulk launch mode based on selected ad sets
- Launcher includes a premium final launch review section with validation summary, payload preview, and submission controls
- Launcher supports a dry-run simulated submit flow with blocked, loading, and success states
- Launcher clearly indicates that real Meta launch is still not implemented
- clickable selection cards now have clearer hover, pointer, and selected-state affordances
- launcher form inputs, review panels, and disabled states have improved readability and contrast
- launcher action buttons and review surfaces now have clearer enabled vs disabled visual separation
- Express backend is now organized into modular app, config, routes, middleware, utils, and modules layers
- versioned API routing now exists with `/api/v1/health`
- backend env/config handling now exists for `PORT`, `CLIENT_ORIGIN`, `META_ACCESS_TOKEN`, and `META_AD_ACCOUNT_ID`
- centralized backend not-found and JSON error handling now exists
- backend mock contract routes now exist for brands, campaigns, ad sets, and launcher review under `/api/v1`
- backend uses mock data sources for brand, campaign, ad-set, and launcher review contract responses
- launcher review request validation now returns centralized JSON 4xx errors for missing or invalid fields
- backend env/config handling now also includes `META_GRAPH_VERSION`
- backend Meta read-only status endpoint now exists at `GET /api/v1/meta/status`
- backend Meta read-only campaigns endpoint now exists at `GET /api/v1/meta/campaigns`
- backend Meta read-only ad-sets endpoint now exists at `GET /api/v1/meta/adsets` with optional `campaignId` filtering
- backend now normalizes Meta campaign and ad-set responses for future frontend use
- backend now returns clean centralized JSON errors for missing Meta config, invalid tokens, and Meta permission failures
- backend campaign and ad-set contract endpoints now support env-driven source switching between `mock` and `meta`
- `GET /api/v1/campaigns?brandId=...` now preserves its existing response shape while sourcing either mock data or real Meta campaigns
- `GET /api/v1/adsets?brandId=...&campaignId=...` now preserves its existing response shape while sourcing either mock data or real Meta ad sets
- `GET /api/v1/campaigns?brandId=...` now enriches Meta-sourced campaigns with real last-3-days spend, leads, and cpl values when `DATA_SOURCE=meta`
- backend now derives campaign `last3Days` values from Meta read-only insights while handling missing or partial insight rows safely
- launcher review validation now uses the same provider-backed campaign and ad-set lookups as the contract endpoints
- frontend brands now load from `GET /api/v1/brands`
- frontend campaigns now load from `GET /api/v1/campaigns?brandId=...`
- frontend ad sets now load from `GET /api/v1/adsets?brandId=...&campaignId=...`
- frontend launcher dry-run review now posts to `POST /api/v1/launcher/review`
- frontend selection persistence still works through localStorage after backend data loads
- frontend now shows loading, empty, and API error states across brands, campaigns, ad sets, and launcher review
- client now includes a configurable API base URL and local Vite proxy support for `/api`
- backend brand-asset contract routes now exist for `GET /api/v1/brand-assets/pages`, `GET /api/v1/brand-assets/instagram-accounts`, and `GET /api/v1/brand-assets/lead-forms`
- backend brand-asset routes now support the same `mock|meta` source switching pattern used by campaigns and ad sets
- backend now reads real Meta promoted Pages, connected Instagram accounts, and lead forms while normalizing them for frontend-safe launcher identity use
- backend Meta-backed campaign, ad-set, and brand-asset reads now resolve against each selected brand's own persisted `metaAdAccountId`
- launcher review validation now uses the backend brand-asset provider layer for Page, Instagram account, and lead-form checks
- frontend launcher identity selects now load backend-driven Pages, Instagram accounts, and lead forms instead of frontend-local mock datasets
- frontend launcher identity setup now includes per-asset loading, empty, and error states with retry support
- backend auth routes now exist for `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, and `POST /api/v1/auth/logout`
- backend auth now uses MongoDB-backed internal users with signed local session tokens for protected access
- backend users now support normalized `admin`, `operator`, and `viewer` roles plus persisted `allowedBrandIds`
- backend logout now revokes the current signed session token so protected routes fail cleanly after logout
- backend now requires authentication for the main `/api/v1` app contract routes while keeping health public
- backend brand, campaign, ad-set, brand-asset, launcher, and launch-history contract routes now enforce brand-level access from the authenticated user
- backend launcher review and single-launch routes now enforce role-aware launch permissions so `viewer` stays read-only while `admin` and `operator` can review and launch
- backend now exposes admin-only user management endpoints for listing and updating internal users under `/api/v1/admin/users`
- backend admin user updates now support `role`, `allowedBrandIds`, and `isActive` with strict validation and safe normalized responses
- backend assets routes now exist for authenticated launcher image upload at `POST /api/v1/assets/upload` and cleanup at `DELETE /api/v1/assets/:assetId`
- backend now uploads launcher image creatives to Cloudinary and returns normalized frontend-safe asset metadata
- backend launcher write route now exists at `POST /api/v1/launcher/launch-single`
- backend single-launch validation now requires auth, rejects multi-ad-set payloads, and validates launcher identity, copy, destination, and uploaded creative inputs before Meta write calls
- backend can now create a Meta ad creative and a paused Meta ad for a single selected ad set using the uploaded creative URL plus the selected Page / Instagram / lead-form context when appropriate
- backend single-launch failures now return normalized centralized JSON errors, including Meta step context for creative or ad creation failures
- backend now supports `LAUNCH_WRITE_ENABLED` so real single-launch writes can be blocked safely before any Meta write call
- backend single-launch now requires a fixed confirmation string before real launch can proceed when writes are enabled
- backend single-launch now resolves Meta ad creative creation and paused ad creation through the selected brand's own persisted `metaAdAccountId`
- backend single-launch now fails cleanly when the selected brand is missing a Meta account mapping, has an invalid mapping, or the mapped account is inaccessible
- backend bulk-launch write route now exists at `POST /api/v1/launcher/launch-bulk`
- backend bulk-launch now requires auth, requires a true multi-ad-set payload, validates brand/campaign/ad-set relationships strictly, preserves per-brand Meta account resolution, and returns normalized per-ad-set paused-ad results
- backend bulk-launch now records operator-safe bulk launch attempts through the existing launch-history pipeline
- backend now records dry-run review attempts, blocked single-launch attempts, and single-launch success/failure outcomes in an isolated server-side launch-history store
- backend now exposes read-only launch history endpoints at `GET /api/v1/launch-history` and `GET /api/v1/launch-history/:id`
- launch history records now store operator-safe normalized metadata including user summary, brand/campaign/ad-set ids, selected identity asset ids, creative summaries, status, mode, launch-write state, Meta ids when available, and normalized error details
- backend now has a MongoDB connection foundation using Mongoose
- launch history writes now persist to MongoDB through a dedicated launch-history schema/model
- launch history reads now come from MongoDB while preserving the existing API contract and filtering behavior
- frontend now has a premium login page for internal access
- frontend now restores authenticated session state locally and verifies it against the backend before opening the app
- frontend app routes are now protected and redirect unauthenticated users to login
- frontend app shell now surfaces the authenticated internal user and supports logout without changing the existing shell structure
- frontend app shell now surfaces the authenticated user role and whether launcher actions are enabled or read-only for the current session
- frontend launcher creative setup now uses backend-uploaded assets as the main preview path and shows uploading, warning, and failure feedback in place
- frontend launcher now keeps backend dry-run review available while also calling `POST /api/v1/launcher/launch-single` for confirmed real single launch
- frontend real launch is now explicitly limited to exactly one selected ad set and stays clearly blocked for multi-ad-set selection
- frontend launcher now shows a confirmation step before real launch and clearly states that the action creates a real paused Meta ad
- frontend launcher now renders separate loading, success, and failure states for dry-run review vs real single launch while surfacing normalized backend launch details safely
- frontend launcher now shows when real launch is disabled in the current environment and keeps dry-run clearly available
- frontend real launch confirmation now requires typing a fixed confirmation string before the write request can proceed
- frontend launcher now switches real launch between backend single-launch and bulk-launch automatically based on selected ad-set count
- frontend launcher now keeps dry-run review available in both single and bulk modes while preserving kill-switch awareness and typed confirmation for real launch
- frontend launcher now renders normalized bulk per-ad-set real launch results clearly after backend bulk launch succeeds
- frontend History page now loads backend launch-history records through `GET /api/v1/launch-history`
- frontend History page now supports practical type and status filters while keeping brandId safely scoped to the selected brand context
- frontend History page now renders operator-safe launch records with loading, empty, and error states
- frontend History page now labels and filters bulk-launch audit records without changing the existing page layout
- frontend brands now reflect only backend-allowed brand access and clear stale unauthorized saved brand selection safely when access changes
- frontend Campaigns, Launcher, and History now show restricted-access states when the signed-in user has no allowed brands
- frontend launcher is now role-aware from the authenticated session so `viewer` can inspect the setup flow but cannot run dry-run review or real launch controls
- frontend now has an admin-only users page for viewing, creating, and updating internal users, roles, allowed brands, and active state
- frontend now has an admin-only brands page for viewing, creating, and updating internal brand records and Meta ad account mappings
- frontend now has an admin-only brand diagnostics page for read-only inspection of Pages, Instagram accounts, and lead forms per brand
- frontend now hides admin navigation from non-admin users and blocks direct admin route access with a clean restricted state
- frontend admin diagnostics now highlights loading, empty, error, mock-source, Meta-account-mapping, and Page-link mismatch states clearly for brand identity assets
- frontend admin diagnostics now requests live Meta status in the selected brand's own account context instead of comparing against one shared read account

## What is not built yet
- expanded Meta insights beyond the current campaign last-3-days summary
- asset library page
- bulk ad launch
- broader app persistence beyond launch history and internal users
- fuller frontend brand-access management UI beyond the current restricted-state gating
- password reset and other advanced account management flows

## Current stack
- React
- React Router
- Vite
- Tailwind-ready frontend setup
- localStorage for frontend brand context persistence
- localStorage for frontend campaign context persistence by brand
- localStorage for frontend ad-set context persistence by brand and campaign
- shared frontend launcher form context for in-app setup state preservation
- backend-driven Cloudinary image upload and preview handling in the Launcher form
- frontend launch validation and dry-run submission state
- frontend payload preview foundation for future launch requests
- frontend single-launch integration with confirmation and normalized paused-ad success/failure handling
- frontend bulk-launch integration with confirmation and normalized per-ad-set paused-ad success handling
- frontend launch-history compatibility for bulk-launch record labels and filters
- frontend-backend mock API integration for brands, campaigns, ad sets, and launcher review
- frontend-backend contract integration for launcher identity assets
- frontend-backend launch-history integration for read-only audit records in the History page
- frontend auth context, protected router entry, and local session persistence
- frontend role-aware shell badges, restricted-access states, and launcher action gating driven by the authenticated session
- frontend admin-only users management page and route gating
- frontend admin-only brand diagnostics page with read-only brand asset health inspection
- Node.js
- Express
- modular Express API foundation with versioned routing and centralized error handling
- backend mock contract foundation for brands, campaigns, ad sets, and launcher review
- backend read-only Meta Graph integration for status, campaigns, and ad sets
- backend per-brand Meta account resolution for read-only campaigns, ad sets, Pages, Instagram accounts, and lead forms
- env-driven source/provider switching for contract-backed campaign and ad-set endpoints
- backend Meta last-3-days campaign insights enrichment for the campaign contract
- backend brand-assets contract foundation for Pages, Instagram accounts, and lead forms
- backend Meta read-only identity asset fetching for promoted Pages, connected Instagram accounts, and lead forms
- backend MongoDB-backed user auth module with env-seeded initial admin bootstrap, signed session tokens, and route protection
- backend role-aware authorization foundation with persisted brand access lists per user
- backend admin-only user management endpoints now support safe internal user listing, creation, and permission updates
- MongoDB-backed brand persistence and admin-only brand management endpoints for internal brand records and Meta ad account mapping
- multer-based authenticated backend upload handling for image creatives
- Cloudinary as the MVP creative asset storage provider
- Mongoose-backed MongoDB connection foundation for persistent launch-history storage
- backend Meta single-launch write contract for ad creative creation and paused single-ad submission
- backend Meta bulk-launch write contract for multi-ad-set paused-ad submission with per-ad-set result normalization
- backend Meta single-launch writes now resolve per brand from the persisted `metaAdAccountId` mapping
- backend launch write kill switch and confirmation-text safety gate for real single-launch requests
- backend launch-history recording now supports dry-run, single-launch, and bulk-launch attempt types
- MongoDB-backed launch-history persistence with read-only history endpoints
- Meta Marketing API read-only foundation added

## Notes
- This is an internal DFY tool, not a full Meta Ads Manager replacement
- V1 will work on existing Meta campaigns and ad sets
- V1 does not require webhooks for launch flow
- Build must happen task by task through files in `tasks/`
- Task 001 is complete for frontend shell, routing, and design foundation only
- Task 002 is complete for frontend brand selection and brand context foundation only
- Task 003 is complete for frontend campaign listing and recent performance foundation only
- Task 004 is complete for frontend ad-set selection foundation only
- Task 005 is complete for frontend ad asset and copy setup foundation only
- Task 006 is complete for frontend launch review and submission foundation only
- Task 006A is complete for frontend UI polish and interaction fixes only
- Task 007 is complete for backend foundation and API structure only
- Task 008A is complete for backend mock contract foundation only
- Task 008B is complete for frontend-backend mock integration only
- Task 010 is complete for backend Meta read-only status, campaigns, and ad sets integration only
- Task 011 is complete for backend source switching of campaigns and ad sets only
- Task 012 is complete for Meta read-only campaign insights enrichment of the campaigns contract only
- Task 013 is complete for Meta-backed launcher identity assets through backend contract routes only
- Task 014 is complete for auth foundation and protected app entry only
- Task 015 is complete for the creative asset upload foundation only
- Task 016 is complete for the backend single Meta launch write contract only
- Task 017 is complete for the frontend single-launch integration only
- Task 017A is complete for the launch write kill switch and safer confirmation only
- Task 018 is complete for the launch history and audit log foundation only
- Task 019 is complete for the History page backend integration only
- Task 020 is complete for MongoDB foundation for launch history only
- Task 021 is complete for MongoDB-backed users and auth foundation only
- Task 022 is complete for roles and brand access foundation only
- Task 023 is complete for frontend role-aware UI gating only
- Task 024 is complete for admin UI for users, roles, and brand access only
- Task 025 is complete for admin user creation foundation only
- Task 026 is complete for brand management and Meta account mapping only
- Meta-backed read routes now resolve per brand from the persisted `metaAdAccountId` mapping instead of one shared live account context
- Task 018A is complete for logout invalidation and stricter launcher review brand/campaign/ad-set validation only
- Task 029 is complete for write-side per-brand Meta account switching for single launch only
- Task 030 is complete for backend bulk-launch foundation only
- Task 031 is complete for frontend bulk-launch integration only
- The frontend launcher now supports backend dry-run review plus confirmed real paused single launch for exactly one selected ad set
- The frontend launcher now supports confirmed backend bulk launch when two or more ad sets are selected
- `LAUNCH_WRITE_ENABLED=false` keeps the product in dry-run-only mode while preserving the existing real-launch UI for later controlled testing
- Launch history is now stored in MongoDB while the rest of the product still relies on the existing non-persistent foundations
- backend now has a MongoDB-backed user model for persistent internal auth with a simple env-seeded initial admin bootstrap path
- backend authorization now treats `admin` as broad access, scopes `operator` and `viewer` to `allowedBrandIds`, and keeps launch actions limited to `admin` and `operator`
- frontend session-aware UI now mirrors those backend rules by clearing unauthorized brand context and keeping viewer launcher actions read-only
- admins can now manage internal users, roles, allowed brand assignments, active state, and new-user creation from the app without exposing password hashes
- brands are now persisted in MongoDB, seeded from the original static set when missing, and managed through admin-only create/update flows with Meta ad account mapping
- admins can now inspect brand identity asset health per brand from a read-only diagnostics surface before launcher operators rely on those assets
- richer permission rules, user management UI, and brand access administration are still intentionally not built yet
- invite emails, self-serve registration, password reset, and bulk user actions are still intentionally not built yet

## Next recommended task
Add deeper launch-history detail for per-ad-set bulk results and partial failures.


## Pending manual tests
- browser smoke test for login -> brand -> campaign -> ad set -> upload -> dry-run
- verify launch kill switch blocks real launch when `LAUNCH_WRITE_ENABLED=false`
- one controlled real paused ad test with `LAUNCH_WRITE_ENABLED=true` and the typed confirmation phrase
- verify created ad in Meta Ads Manager
- verify single-launch only block
- safe API smoke test for `POST /api/v1/launcher/launch-bulk` with `LAUNCH_WRITE_ENABLED=false`
- browser smoke test for frontend bulk-launch confirmation, success, and failure states with `LAUNCH_WRITE_ENABLED=false`
- verify dry-run, blocked launch, and successful single-launch attempts appear correctly through `GET /api/v1/launch-history`
- controlled backend/API bulk paused-ad test with `LAUNCH_WRITE_ENABLED=true` and multiple ad sets when explicitly ready
- verify bulk-launch attempts and per-ad-set outcomes appear correctly through `GET /api/v1/launch-history`
- browser smoke test for History page filters, empty state, and recorded dry-run visibility
- verify Mongo-backed launch history still survives a server restart in the local environment
- browser smoke test for admin-only `/admin/users` access, save flows, and non-admin route blocking
- browser smoke test for admin-only `/admin/brand-diagnostics`, including empty, mismatch, and mock-vs-live source messaging
- browser smoke test confirming each brand now loads campaigns, ad sets, and identity diagnostics from its own mapped Meta ad account




## Pending manual testing

### Safe browser smoke test
To be done manually in the browser with `LAUNCH_WRITE_ENABLED=false`.

Steps:
1. Log in as admin
2. Confirm redirect works when logged out
3. Select an allowed brand
4. Select a campaign
5. Select exactly 1 ad set
6. Open Launcher
7. Confirm Page / Instagram account / lead form load correctly
8. Upload one image asset
9. Run dry-run review
10. Confirm dry-run success state renders clearly
11. Confirm History shows the dry-run record
12. Log out
13. Confirm the app returns to the login page

Expected outcome:
- no real Meta ad is created
- upload works
- dry-run works
- logout works
- history reflects the dry-run

### Controlled real paused-ad test
To be done only when explicitly ready, and only after confirming the safe browser smoke test passes.

Preconditions:
- `LAUNCH_WRITE_ENABLED=true`
- use exactly 1 ad set
- use a low-risk test setup
- use a clear test ad name
- do not repeat the launch action

Steps:
1. Log in as admin
2. Select the correct mapped brand
3. Select one campaign
4. Select exactly one ad set
5. Fill launcher fields completely
6. Upload one creative asset
7. Run dry-run review first
8. Open the real launch confirmation
9. Type the required confirmation text
10. Trigger real launch once
11. Verify success response shows paused status, adCreativeId, and adId
12. Verify the paused ad exists in Meta Ads Manager
13. Verify History records the single-launch result

Expected outcome:
- exactly one real paused ad is created
- no duplicate launch happens
- history records the attempt
- success/failure state is clear and operator-safe
