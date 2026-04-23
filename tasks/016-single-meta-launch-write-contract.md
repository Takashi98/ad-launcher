# Task 016 - Single Meta Launch Write Contract for Ad Submission

## Goal
Create the first real Meta launch write-contract for single-ad submission so the DFY Meta Ads Launcher can submit one ad into one selected ad set using the existing authenticated launcher flow.

## Why
The app now has protected access, real Meta-backed read-only flows, real launcher identity assets, and real Cloudinary-backed creative uploads. The next step is the first real write path: a single ad submission flow that validates launcher data, creates the required Meta objects, and returns a normalized success/failure response.

## Scope
This task includes:
- add a backend single-launch endpoint
- validate the single-launch payload
- build the Meta write path for creating an ad creative and an ad
- use uploaded creative asset references from the launcher flow
- support one selected ad set only in this first write task
- return normalized launch success/failure data
- keep the implementation backend-first and safe

## Must include

### Endpoint
Add:
- POST `/api/v1/launcher/launch-single`

This endpoint should:
- require auth
- accept a normalized launch payload
- only allow one selected ad set for this task
- reject multi-ad-set payloads with a clear validation error
- validate required launcher fields before hitting Meta

### Required validation
Validate at least:
- brandId
- campaignId
- a single adSetId
- pageId
- instagramAccountId
- leadFormId if the chosen flow requires it
- adName
- primaryText
- headline
- cta
- destinationUrl
- at least one uploaded creative asset
- uploaded creative asset must include a usable URL/reference

### Meta write path
Implement a practical first write flow that:
- creates the required Meta ad creative
- uses the selected Page / Instagram account / lead form context as appropriate
- uses the uploaded creative asset in the creative payload
- creates the ad under the selected ad set
- keeps provider logic separated and reusable

### Response shape
Return a normalized success response such as:
- ok
- mode
- launchType
- brandId
- campaignId
- adSetId
- adCreativeId
- adId
- adName
- status
- message

On failure, return clean centralized JSON errors with useful operator-safe detail.

### Safety
- keep this to single launch only
- do not add bulk write in this task
- do not expose token values
- fail cleanly on Meta validation/permission errors
- keep diagnostics practical for operator use

## Out of scope
- bulk launch
- MongoDB persistence
- launch history
- retry queues
- approval flow
- roles/permissions matrix
- video launch support
- advanced launch variations

## Files likely touched
- server/src/routes/v1/index.js
- server/src/modules/launcher/*
- server/src/modules/meta/*
- server/src/modules/assets/* if asset contract updates are needed
- docs/current-state.md
- CHANGELOG.md

## Done when
- POST /api/v1/launcher/launch-single exists
- valid authenticated single-launch payload can create a Meta ad creative and ad
- invalid payloads fail cleanly before Meta calls
- Meta write errors return clean JSON errors
- multi-ad-set payloads are explicitly blocked
- server runs cleanly
- syntax checks pass

## Notes for Codex
- keep this backend-first and single-launch only
- do not add bulk launch yet
- do not add MongoDB persistence or history yet
- keep the response contract normalized and safe
- update CHANGELOG.md and docs/current-state.md after task completion