# Task 019 - History Page Backend Integration

## Goal
Connect the frontend History page to the backend launch-history endpoints so operators can view dry-run and single-launch records with practical filtering and clean states.

## Why
The backend now records normalized launch-history and audit records for dry-runs, blocked launches, failed launches, and successful single-launch attempts. The next step is to surface that data in the History page so operators can actually inspect past actions.

## Scope
This task includes:
- connect the History page to GET `/api/v1/launch-history`
- support practical read-only filtering
- render operator-safe launch records clearly
- add loading, empty, and error states
- keep the UI premium, restrained, and operationally clear

## Must include

### Frontend data integration
Use backend history endpoints:
- GET `/api/v1/launch-history`
- GET `/api/v1/launch-history/:id` only if needed for a simple details view

### History page behavior
Show a useful list/table/card view with at least:
- type
- status
- user summary
- brandId
- campaignId
- adSetIds count or summary
- adName
- mode
- createdAt
- Meta adCreativeId if available
- Meta adId if available
- error summary if failed or blocked

### Filtering
Support practical filters if easy:
- type
- status
- brandId

### UX
- loading state
- empty state
- error state
- keep the view readable and operator-safe
- do not expose sensitive values
- preserve the premium internal SaaS look

## Out of scope
- backend redesign
- MongoDB persistence upgrade
- export
- bulk launch
- admin analytics dashboard
- edit/delete history records

## Files likely touched
- client/src/pages/HistoryPage.jsx
- client/src/services/*
- client/src/components/*
- docs/current-state.md
- CHANGELOG.md

## Done when
- History page loads backend records
- filters work where implemented
- loading, empty, and error states work
- records are readable and useful for operators
- app still runs cleanly with npm run dev
- lint/build checks pass

## Notes for Codex
- keep this frontend-focused
- do not redesign the whole app
- do not add advanced analytics
- update CHANGELOG.md and docs/current-state.md after task completion