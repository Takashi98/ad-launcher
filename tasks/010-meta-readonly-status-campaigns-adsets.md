# Task 010 - Meta Read-Only Status, Campaigns, and Ad Sets Integration

## Goal
Add real Meta read-only integration to the backend so the app can verify Meta connectivity and fetch campaigns and ad sets from the configured ad account.

## Why
The backend contract is ready and the frontend already depends on backend APIs. We now have a real Meta token and ad account ID, so the next step is to verify access and fetch real account data safely before any launch logic is added.

## Scope
This task includes:
- add backend Meta connectivity status endpoint
- add backend Meta campaign fetch support
- add backend Meta ad-set fetch support
- keep the integration read-only
- keep the implementation backend-only for now
- keep existing mock contract endpoints untouched unless needed for safe reuse later

## Must include

### Config
Use these env values:
- META_ACCESS_TOKEN
- META_AD_ACCOUNT_ID
- META_GRAPH_VERSION

### Endpoints
Add:

- GET `/api/v1/meta/status`
  - verify config presence
  - verify basic Meta API connectivity
  - verify access to the configured ad account
  - return safe non-sensitive JSON only

- GET `/api/v1/meta/campaigns`
  - fetch campaigns from the configured ad account
  - return normalized campaign data
  - include useful fields like:
    - id
    - name
    - status
    - objective if available

- GET `/api/v1/meta/adsets`
  - accept `campaignId` as an optional query param
  - fetch ad sets from the configured ad account
  - if campaignId is provided, filter or fetch accordingly
  - return normalized ad-set data
  - include useful fields like:
    - id
    - name
    - status
    - optimizationGoal if available

### Error handling
- never expose the full access token
- handle invalid token cleanly
- handle missing config cleanly
- handle permission/access issues cleanly
- use centralized JSON error responses
- do not crash the server on Meta API failures

### Code quality
- keep Meta provider logic separate from core app logic
- keep controllers thin
- normalize Meta responses for future frontend use
- keep the module easy to extend later for insights, pages, forms, and launch actions

## Out of scope
- frontend integration
- MongoDB
- auth changes
- real launch
- pages / Instagram accounts / forms
- insights
- launch history

## Files likely touched
- server/src/config/env.js
- new files under server/src/modules/meta/
- server/src/routes/v1/index.js
- server/.env.example
- docs/current-state.md
- CHANGELOG.md

## Done when
- GET /api/v1/meta/status works
- GET /api/v1/meta/campaigns works with valid config
- GET /api/v1/meta/adsets works with valid config
- invalid or missing config returns clean JSON errors
- token is never exposed in any response
- server still runs cleanly with npm run dev
- syntax checks pass

## Notes for Codex
- keep this backend-only
- do not connect frontend yet
- do not add launch logic
- do not replace existing mock contract endpoints in this task
- keep the Meta module simple and extensible
- update CHANGELOG.md and docs/current-state.md after task completion