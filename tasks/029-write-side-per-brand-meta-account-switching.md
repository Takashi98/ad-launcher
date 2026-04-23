# Task 029 - Write-Side Per-Brand Meta Account Switching for Single Launch

## Goal
Make the single-launch write path resolve Meta writes through each selected brand's own persisted metaAdAccountId instead of relying on one shared configured write account.

## Why
The app now supports per-brand Meta account resolution for read-side flows such as campaigns, ad sets, Pages, Instagram accounts, lead forms, and admin diagnostics. The remaining gap is the write path: real single-launch should also use the selected brand's own mapped Meta account so the product behaves correctly as a multi-brand launcher.

## Scope
This task includes:
- resolve the effective Meta write account from the selected brand record
- apply that account resolution to the single-launch write path
- keep the existing single-launch contract stable
- keep the implementation safe and backend-focused
- do not trigger real Meta writes during implementation or verification

## Must include

### Write-side account resolution
For POST `/api/v1/launcher/launch-single`:
- resolve the selected brand's own `metaAdAccountId`
- use that brand account for:
  - ad creative creation
  - ad creation

### Validation
- if the selected brand has no `metaAdAccountId`, fail cleanly
- if the selected brand has an invalid `metaAdAccountId`, fail cleanly
- if the selected brand/account mapping is inaccessible, fail cleanly
- keep errors normalized and operator-safe
- do not expose token values

### Contract stability
Keep the existing launch-single API contract stable:
- same route
- same payload shape
- same normalized success/failure response style

### Safety
- do not add bulk launch
- do not redesign frontend
- do not remove the existing launch kill switch
- do not trigger real Meta writes during implementation or verification
- keep the implementation compatible with launch history/audit recording

## Out of scope
- bulk launch
- launch history redesign
- admin UI redesign
- brand asset editing
- frontend changes beyond minimal compatibility updates if absolutely needed
- real live launch testing

## Files likely touched
- server/src/modules/brands/*
- server/src/modules/launcher/*
- server/src/modules/meta/*
- docs/current-state.md
- CHANGELOG.md

## Done when
- single-launch resolves the selected brand's own metaAdAccountId
- missing or invalid brand mapping fails cleanly
- launch kill switch still works
- existing launch-single contract remains stable
- no real Meta write action is triggered during implementation
- server runs cleanly
- syntax checks pass

## Notes for Codex
- keep this backend-focused
- keep the launch contract stable
- do not trigger any live Meta write during verification
- preserve the existing kill-switch behavior
- update CHANGELOG.md and docs/current-state.md after task completion