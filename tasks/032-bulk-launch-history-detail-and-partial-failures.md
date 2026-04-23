# Task 032 - Bulk Launch History Detail and Partial Failure Support

## Goal
Improve launch history so operators can inspect per-ad-set bulk launch results, including partial successes, partial failures, and step-level failure context.

## Why
The app now supports bulk launch contract and frontend bulk launch mode. The next missing operational layer is useful history detail: operators need to understand exactly what happened for each ad set inside a bulk launch attempt.

## Scope
This task includes:
- persist per-ad-set bulk launch result details more clearly
- expose those details through launch-history read endpoints
- improve the frontend History page to show bulk launch detail and partial failure context
- keep the implementation read-focused and operator-safe

## Must include

### Backend history detail
Ensure launch history records can safely store and return:
- totalRequested
- totalSucceeded
- totalFailed
- per-ad-set result list
- per result:
  - adSetId
  - status
  - message
  - adCreativeId if available
  - adId if available
  - error summary if failed
  - step if available

### Read endpoints
Keep existing endpoints stable:
- GET `/api/v1/launch-history`
- GET `/api/v1/launch-history/:id`

Enhance them as needed so bulk records expose useful detail without breaking current consumers.

### Frontend history rendering
Improve the History page so bulk launch records clearly show:
- whether the record is single, bulk, or dry-run
- requested / succeeded / failed counts
- partial failure state
- expandable or readable per-ad-set result detail
- failure step/message where present

### UX
- loading state
- empty state
- error state
- keep the UI premium, restrained, and operationally clear
- do not expose sensitive values
- keep single-launch records readable too

## Out of scope
- dashboard redesign
- export
- retry actions
- bulk live testing
- analytics overhaul
- admin redesign

## Files likely touched
- server/src/modules/launch-history/*
- server/src/modules/launcher/*
- client/src/pages/HistoryPage.jsx
- client/src/components/LaunchHistoryRecordCard.jsx
- client/src/services/*
- docs/current-state.md
- CHANGELOG.md

## Done when
- bulk launch history records expose per-ad-set details clearly
- partial failures are visible and understandable
- History page renders bulk records in an operator-useful way
- existing history flow remains stable
- app still runs cleanly with npm run dev
- lint/build/syntax checks pass

## Notes for Codex
- keep this focused on history detail only
- do not redesign the whole app
- do not add retry actions or export yet
- update CHANGELOG.md and docs/current-state.md after task completion