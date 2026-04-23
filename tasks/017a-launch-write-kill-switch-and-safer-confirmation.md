# Task 017A - Launch Write Kill Switch and Safer Confirmation

## Goal
Add a safety layer to prevent accidental real Meta ad creation during testing while preserving the existing dry-run and single-launch flow.

## Why
The real single-launch path now exists, but we do not want accidental real ad creation while the product is still being tested and refined. A kill switch and stronger confirmation flow will make further UI and product work safer.

## Scope
This task includes:
- add a backend launch write kill switch
- block real Meta write when the kill switch is disabled
- keep dry-run fully working
- add a stronger frontend confirmation requirement before real launch
- clearly communicate when real launch is disabled in the current environment

## Must include

### Backend
- add env flag:
  - LAUNCH_WRITE_ENABLED
- default it to false in `.env.example`
- in POST `/api/v1/launcher/launch-single`:
  - if launch writes are disabled, do not call Meta write APIs
  - return a clean blocked response or validation-style error explaining that real launch is disabled in this environment

### Frontend
- keep dry-run available and unchanged
- in the real launch confirmation area:
  - clearly state whether real launch is disabled
  - if disabled, block confirmation and show a clear explanation
- add stronger confirmation for real launch:
  - require the user to type a fixed confirmation string before real launch can proceed when writes are enabled

### UX
- keep the UI premium, clear, and operationally safe
- make the write-disabled state obvious
- do not confuse dry-run with real launch

## Out of scope
- bulk launch
- launch history
- roles/permissions
- MongoDB
- admin panel
- frontend redesign

## Files likely touched
- server/src/config/env.js
- server/.env.example
- server/src/modules/launcher/*
- client/src/pages/LauncherPage.jsx
- client/src/components/LaunchSubmissionState.jsx
- docs/current-state.md
- CHANGELOG.md

## Done when
- dry-run still works
- real launch is blocked when LAUNCH_WRITE_ENABLED is false
- frontend clearly shows the blocked state
- stronger confirmation exists for real launch when enabled
- no real Meta write is triggered while disabled
- app still runs cleanly with npm run dev
- lint/build/syntax checks pass

## Notes for Codex
- keep this tightly scoped
- do not trigger any real Meta write action during implementation
- update CHANGELOG.md and docs/current-state.md after task completion