# Task 018 - Launch History and Audit Log Foundation

## Goal
Create the first launch history and audit log foundation so the DFY Meta Ads Launcher can record dry-runs and real single-launch attempts in a structured backend store for operator visibility and later history screens.

## Why
The app now has protected access, dry-run review, a real single-launch write path, and a launch kill switch. Before expanding into bulk launch and deeper permissions, the product needs a reliable audit layer that records what happened, who triggered it, and whether it succeeded or failed.

## Scope
This task includes:
- add backend persistence for launch attempts
- record both dry-run and real single-launch attempts
- store normalized launch metadata and outcome data
- expose read-only history endpoints for the frontend later
- keep this implementation practical and MVP-safe

## Must include

### Persistence
Use MongoDB for this task if the repo is ready for first persistence, or use a clearly isolated temporary server-side persistence layer only if MongoDB setup is still intentionally deferred.

Record at least:
- id
- type (`dry_run` or `single_launch`)
- user identity summary
- brandId
- campaignId
- adSetIds
- adName
- selected identity asset ids
- creative asset summaries
- status (`success`, `failed`, `blocked`)
- mode (`single`, `bulk` if dry-run supports it)
- launchWriteEnabled state if useful
- meta adCreativeId if available
- meta adId if available
- error summary if failed
- launch step context if available
- createdAt

### Write points
Record entries for:
- POST `/api/v1/launcher/review`
- POST `/api/v1/launcher/launch-single`

Dry-run should create a history/audit record.
Blocked launch attempts should also create a record if practical.
Successful and failed real single-launch attempts should create a record.

### Read endpoints
Add read-only endpoints such as:
- GET `/api/v1/launch-history`
- GET `/api/v1/launch-history/:id`

Support practical filtering if easy, such as:
- type
- status
- brandId

### Safety
- do not add bulk launch yet
- do not redesign the launcher flow
- do not add full admin analytics yet
- keep the response normalized and operator-safe

## Out of scope
- bulk launch
- roles/permissions matrix
- admin dashboard
- advanced analytics
- frontend history redesign
- export features

## Files likely touched
- server/src/routes/v1/index.js
- server/src/modules/launcher/*
- new files under server/src/modules/launch-history/ or similar
- server/src/config/* if persistence config is needed
- docs/current-state.md
- CHANGELOG.md

## Done when
- dry-run attempts are recorded
- single-launch attempts are recorded
- blocked launch attempts are handled sensibly
- launch history endpoints return normalized records
- no sensitive token data is stored
- server runs cleanly
- syntax checks pass

## Notes for Codex
- keep this focused on audit/history foundation only
- keep records useful for operators
- do not add bulk launch or roles yet
- update CHANGELOG.md and docs/current-state.md after task completion