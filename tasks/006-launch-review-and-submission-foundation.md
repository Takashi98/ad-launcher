# Task 006 - Launch Review and Submission Foundation

## Goal
Create the frontend launch review, validation, and submission foundation so operators can clearly review what will be launched before real backend and Meta API submission logic is added.

## Why
The app already supports brand selection, campaign selection, ad-set selection, and ad setup form entry. Before real launch integration is built, we need a strong review layer that makes the launch flow feel complete, reduces mistakes, and defines the future submit contract.

## Scope
This task includes:
- add frontend validation for required launcher fields
- clearly distinguish single-ad-set launch vs bulk-ad-set launch
- create a final launch review section
- create a dry-run / simulated submission experience
- create a clean submission result state without real backend integration
- make the payload structure visible in a controlled review-friendly format

## Must include

### Validation
Validate at least these fields:
- selected brand
- selected campaign
- at least one selected ad set
- Facebook Page
- Instagram account
- lead form
- ad name
- primary text
- headline
- CTA
- destination URL or equivalent destination field
- at least one uploaded creative

Validation should:
- show inline guidance where useful
- show a top-level review warning/error summary
- make it obvious what is missing before submission

### Launch mode clarity
The review area should clearly show:
- single launch mode when one ad set is selected
- bulk launch mode when multiple ad sets are selected
- selected ad set count
- selected ad set names or compact summary

### Final review section
Show a premium review panel with:
- selected brand
- selected campaign
- selected ad sets
- selected Page / Instagram / lead form
- ad name
- copy summary
- CTA
- destination/tracking summary
- uploaded creative count and formats

### Submission foundation
Add a non-real submit flow that:
- only runs on the frontend
- validates first
- shows a loading/submitting state
- returns a simulated success state when valid
- returns a blocked state when invalid
- clearly says that real Meta launch is not connected yet

### Submission result state
After simulated submit:
- show a clean success message
- show what was “ready to launch”
- show whether the mode was single or bulk
- give a clear note that backend/Meta launch integration comes in a later task

## Out of scope
- backend changes
- MongoDB
- auth logic
- Meta API integration
- actual submission to a server
- actual ad creation
- launch history persistence
- retry logic

## Files likely touched
- client/src/pages/LauncherPage.jsx
- client/src/app/launcher-form-context.jsx
- new files under client/src/components/
- docs/current-state.md
- CHANGELOG.md

## Done when
- Launcher has clear validation
- review state clearly reflects all launch inputs
- single vs bulk launch is clearly visible
- simulated submit works only when form is valid
- simulated success state is clearly shown
- the UI clearly indicates that actual launch is not implemented yet
- app still runs cleanly with npm run dev
- lint and build pass

## Notes for Codex
- keep this strictly frontend-only
- do not add backend or API work
- keep the UI premium, restrained, and consistent with previous tasks
- keep validation practical, not overengineered
- make the review section feel operationally clear and launch-safe
- update CHANGELOG.md and docs/current-state.md after task completion