# Task 011 - Backend Source Switch for Campaigns and Ad Sets

## Goal
Switch the existing backend campaign and ad-set contract endpoints from mock data to a provider-based source model so they can return real Meta data while preserving the same frontend-facing response shape.

## Why
The frontend already depends on `/api/v1/campaigns` and `/api/v1/adsets`. Real Meta read-only integration is now working. The safest next step is to keep the frontend contract stable and replace the backend source behind those endpoints.

## Scope
This task includes:
- add a provider/source pattern for campaigns and ad sets
- support mock and Meta providers behind the same contract endpoints
- switch `/api/v1/campaigns` to use real Meta data when configured
- switch `/api/v1/adsets` to use real Meta data when configured
- preserve the normalized frontend response shape
- keep existing `/api/v1/meta/*` endpoints available for diagnostics

## Must include

### Source strategy
Use a clean source/provider approach such as:
- mock provider
- meta provider

Support an env flag like:
- DATA_SOURCE=mock
- DATA_SOURCE=meta

or equivalent module-level source selection.

### Campaigns endpoint
- keep GET `/api/v1/campaigns?brandId=...`
- preserve the existing normalized response shape
- when source is Meta, return real campaigns from the configured ad account
- if needed, map the selected frontend brand to the configured account for now in a simple MVP-safe way

### Ad sets endpoint
- keep GET `/api/v1/adsets?brandId=...&campaignId=...`
- preserve the existing normalized response shape
- when source is Meta, return real ad sets from the configured ad account
- respect campaignId filtering

### Error handling
- keep centralized JSON error responses
- if Meta fails, fail cleanly
- do not expose token values
- do not break the frontend contract

## Out of scope
- frontend code changes unless absolutely necessary
- MongoDB
- auth changes
- launch logic
- insights
- pages / Instagram accounts / forms
- launch history

## Files likely touched
- server/src/modules/campaigns/*
- server/src/modules/adsets/*
- server/src/config/env.js
- server/.env.example
- docs/current-state.md
- CHANGELOG.md

## Done when
- `/api/v1/campaigns` can return mock or real Meta data via source selection
- `/api/v1/adsets` can return mock or real Meta data via source selection
- frontend-facing response shapes stay stable
- existing `/api/v1/meta/*` diagnostics still work
- server runs cleanly
- syntax checks pass

## Notes for Codex
- keep this backend-first and contract-safe
- do not redesign the API shape
- prefer provider/source swapping over route changes
- update CHANGELOG.md and docs/current-state.md after task completion