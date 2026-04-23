# Task 013 - Meta Brand Assets for Launcher Identity

## Goal
Add real Meta read-only fetching for Facebook Pages, Instagram accounts, and lead forms so the launcher identity setup can use real account assets instead of frontend mock datasets.

## Why
The launcher currently uses mock identity assets for Page, Instagram account, and lead form selection. Campaigns, ad sets, and campaign insights are already Meta-backed, so the next step is to make the launcher identity layer real as well.

## Scope
This task includes:
- add backend read-only support for Meta Pages
- add backend read-only support for Meta Instagram accounts where available
- add backend read-only support for Meta lead forms where available
- expose stable backend contract endpoints for launcher identity assets
- connect the frontend launcher identity section to those backend endpoints
- remove dependency on frontend-local mock brand asset datasets for identity selection

## Must include

### Backend endpoints
Add stable contract endpoints under `/api/v1` such as:

- GET `/brand-assets/pages?brandId=...`
- GET `/brand-assets/instagram-accounts?brandId=...`
- GET `/brand-assets/lead-forms?brandId=...`

These should:
- preserve a normalized frontend-friendly shape
- return safe, non-sensitive data
- support DATA_SOURCE=mock|meta if needed for safe fallback

### Normalized shapes

#### Page shape
- id
- brandId
- name
- status or label
- description or helperText if useful

#### Instagram account shape
- id
- brandId
- name
- username or label if available
- status or label
- description or helperText if useful

#### Lead form shape
- id
- brandId
- name
- status or label
- description or helperText if useful

### Frontend integration
- replace launcher identity mock data with backend-driven data
- load Page options from backend
- load Instagram account options from backend
- load lead form options from backend
- preserve the existing launcher UX where possible
- add loading, empty, and error states for identity asset fetching
- keep the UI premium, restrained, and operationally clear

### Error handling
- handle missing assets gracefully
- handle permission/access failures cleanly
- keep centralized backend JSON errors
- do not expose token values
- do not break the launcher if one identity asset type is unavailable

## Out of scope
- launch logic
- frontend redesign
- MongoDB
- auth changes
- Cloudinary or real creative upload storage
- launch history
- pages/forms write operations

## Files likely touched
- server/src/routes/v1/index.js
- new files under server/src/modules/brand-assets/ or similar
- server/src/modules/meta/*
- client/src/pages/LauncherPage.jsx
- client/src/services/*
- client/src/app/launcher-form-context.jsx if needed
- client/src/data/* where local brand asset mocks are currently used
- docs/current-state.md
- CHANGELOG.md

## Done when
- launcher identity data is loaded from backend APIs
- Page, Instagram account, and lead form selects use backend data
- loading, empty, and error states are handled cleanly
- backend supports normalized asset responses
- mock identity assets are no longer required for the launcher identity flow
- app still runs cleanly with npm run dev
- lint/build/syntax checks pass

## Notes for Codex
- keep backend contracts normalized and frontend-safe
- keep the integration pragmatic
- if Meta availability differs per asset type, fail gracefully and keep the launcher usable
- update CHANGELOG.md and docs/current-state.md after task completion