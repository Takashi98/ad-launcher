# Task 017 - Frontend Single Launch Integration

## Goal
Connect the frontend launcher flow to the real backend single-launch endpoint so authenticated users can submit a real single-ad launch from the UI in a controlled and clearly reviewable way.

## Why
The backend now supports authenticated POST /api/v1/launcher/launch-single with validation, single-ad-set enforcement, Meta ad creative creation, and paused ad creation. The frontend should now integrate with this write path carefully, while keeping the experience safe and clear for operators.

## Scope
This task includes:
- connect the launcher UI to the backend single-launch endpoint
- keep dry-run review available
- add a clear single-launch confirmation flow
- only allow UI launch when exactly one ad set is selected
- show launch loading, success, and failure states
- keep launch messaging explicit that the created ad is paused

## Must include

### Frontend launch behavior
- use POST `/api/v1/launcher/launch-single`
- require authenticated user
- only allow the real launch path when exactly one ad set is selected
- if multiple ad sets are selected, keep real launch disabled and show a clear explanation
- preserve dry-run review flow

### UX and safety
- add a clear confirmation step before real launch
- clearly state that this action creates a real paused Meta ad
- show launch loading state
- show normalized success state from backend
- show normalized failure state from backend
- keep the UI premium, restrained, and operationally clear

### Success state
On success, clearly show:
- launch mode
- ad set used
- ad creative ID
- ad ID
- status
- confirmation that the ad was created in paused state

### Failure state
- show operator-friendly backend error messaging
- if backend includes launch step context, surface it clearly
- do not expose raw sensitive details

## Out of scope
- bulk launch
- launch history persistence
- approvals
- MongoDB persistence
- roles/permissions matrix
- frontend redesign
- live launch of multiple ads

## Files likely touched
- client/src/pages/LauncherPage.jsx
- client/src/app/launcher-form-context.jsx
- client/src/services/mock-contract-api.js
- client/src/components/LaunchSubmissionState.jsx
- client/src/components/LaunchValidationSummary.jsx
- docs/current-state.md
- CHANGELOG.md

## Done when
- frontend can trigger POST /api/v1/launcher/launch-single
- launch works only for one selected ad set
- multiple selected ad sets clearly block real launch
- dry-run review still works
- success and failure states are clearly rendered
- users understand that a real paused Meta ad is being created
- app still runs cleanly with npm run dev
- lint/build checks pass

## Notes for Codex
- keep this focused on frontend integration with the existing backend launch contract
- do not add bulk launch
- do not add persistence/history yet
- keep the UI safe and explicit
- update CHANGELOG.md and docs/current-state.md after task completion