# Task 028 - Per-Brand Meta Account Switching Foundation

## Goal
Make the backend resolve Meta read-only data per brand using each brand's own mapped metaAdAccountId instead of relying on one shared live Meta account context.

## Why
The app now supports MongoDB-backed brands, admin brand management, and admin brand asset diagnostics. However, the current live Meta resolution path still behaves like a single-account setup. For a true multi-brand launcher, each brand must resolve campaigns, ad sets, pages, Instagram accounts, lead forms, and related diagnostics against that brand’s own mapped Meta ad account.

## Scope
This task includes:
- use each brand's persisted metaAdAccountId when resolving Meta-backed data
- remove dependence on a single global live account for brand-scoped reads where practical
- keep the existing frontend API contracts stable
- keep this task focused on read-only and contract-safe account switching

## Must include

### Backend account resolution
For brand-scoped Meta-backed reads, resolve the effective ad account from the selected brand record.

Apply this where practical to:
- campaigns
- ad sets
- brand asset fetching:
  - pages
  - instagram accounts
  - lead forms
- admin brand diagnostics

### Contract stability
Keep existing contract routes working, such as:
- GET /api/v1/campaigns?brandId=...
- GET /api/v1/adsets?brandId=...&campaignId=...
- GET /api/v1/brand-assets/pages?brandId=...
- GET /api/v1/brand-assets/instagram-accounts?brandId=...
- GET /api/v1/brand-assets/lead-forms?brandId=...

Do not redesign the frontend contract shape.

### Validation and errors
- if a brand has no mapped metaAdAccountId, fail cleanly with a normalized error
- if a brand has an invalid or inaccessible Meta account mapping, fail cleanly
- keep errors operator-safe
- do not expose token values

### Diagnostics
Admin brand diagnostics should now reflect the selected brand's own mapped account context rather than a shared account context.

## Out of scope
- real launch testing
- bulk launch
- asset editing
- frontend redesign
- roles redesign
- automatic account discovery
- write-side account switching beyond what is needed later

## Files likely touched
- server/src/modules/brands/*
- server/src/modules/campaigns/*
- server/src/modules/adsets/*
- server/src/modules/brand-assets/*
- server/src/modules/meta/*
- client/src/pages/AdminBrandDiagnosticsPage.jsx only if diagnostics messaging needs minor updates
- docs/current-state.md
- CHANGELOG.md

## Done when
- brand-scoped Meta reads use each brand's own mapped metaAdAccountId
- diagnostics reflect the selected brand's own account mapping
- contract routes remain stable
- missing/invalid brand account mapping fails cleanly
- app still runs cleanly with npm run dev
- lint/build/syntax checks pass where applicable

## Notes for Codex
- keep this contract-safe
- do not redesign the frontend
- do not trigger real Meta write actions
- keep the implementation focused on per-brand read resolution
- update CHANGELOG.md and docs/current-state.md after task completion