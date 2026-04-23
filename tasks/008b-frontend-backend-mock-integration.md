# Task 008B - Frontend Integration with Backend Mock Contract

## Goal
Connect the frontend brand, campaign, ad-set, and launcher review flows to the backend mock contract so the app starts working through API-driven data instead of frontend-local mock datasets.

## Why
The backend mock contract is now ready. Before replacing backend mock providers with real Meta providers later, the frontend should first depend on the backend API shape. This makes the app architecture safer and easier to evolve.

## Scope
This task includes:
- connect frontend brand listing to GET /api/v1/brands
- connect frontend campaign listing to GET /api/v1/campaigns?brandId=...
- connect frontend ad-set listing to GET /api/v1/adsets?brandId=...&campaignId=...
- connect launcher dry-run review submission to POST /api/v1/launcher/review
- preserve the current selection and launcher flow behavior
- add loading, empty, and error states where needed
- remove dependency on frontend-local mock datasets where backend APIs now exist

## Must include

### API integration
Frontend should use backend APIs for:
- brands
- campaigns
- ad sets
- launcher review submission

Use a clean API layer or service approach rather than scattering fetch logic everywhere.

### State and UX
- preserve selected brand behavior
- preserve selected campaign behavior
- preserve selected ad-set behavior
- preserve launcher form behavior
- handle loading states clearly
- handle empty states clearly
- handle API failure states clearly
- keep the UI premium, restrained, and operationally clear

### Review flow
- the dry-run launcher review should call the backend endpoint
- success and validation errors should reflect backend responses
- malformed or failed requests should show a clear error state
- keep real launch disabled / not implemented

### Technical direction
- support a frontend API base URL config if useful
- keep the integration simple and maintainable
- do not reintroduce hardcoded frontend mocks for data that now exists in backend APIs

## Out of scope
- Meta API integration
- MongoDB
- auth
- real ad launch
- launch history
- pages / Instagram / forms backend integration if not already needed in this task
- major redesigns

## Files likely touched
- client/src/app/*
- client/src/pages/BrandsPage.jsx
- client/src/pages/CampaignsPage.jsx
- client/src/pages/LauncherPage.jsx
- client/src/components/*
- client/src/services/* or client/src/lib/*
- client/src/data/* where local mock usage should be removed or reduced
- client/package.json if needed
- client/.env.example if needed
- docs/current-state.md
- CHANGELOG.md

## Done when
- brands load from backend
- campaigns load from backend for the selected brand
- ad sets load from backend for the selected brand and selected campaign
- launcher review dry-run submits to backend
- loading, empty, and error states work
- app still runs cleanly with npm run dev
- lint and build pass

## Notes for Codex
- keep this focused on frontend-backend integration only
- do not add auth or Meta integration
- do not add new product features
- keep the current UX and structure intact
- update CHANGELOG.md and docs/current-state.md after task completion