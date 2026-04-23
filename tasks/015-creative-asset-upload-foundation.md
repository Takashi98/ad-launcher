# Task 015 - Creative Asset Upload Foundation

## Goal
Create the first real creative asset upload foundation so launcher creatives are stored as real uploaded assets instead of remaining browser-local preview files.

## Why
The launcher currently supports local image previews only. Before real Meta launch write actions are added, the app needs a stable creative asset layer that produces uploaded asset references the backend can later use during launch.

## Scope
This task includes:
- add backend upload support for launcher creative assets
- use Cloudinary as the asset storage provider for MVP
- connect the frontend launcher creative flow to backend upload
- replace local-only creative state with uploaded asset references where practical
- preserve the existing launcher UX as much as possible

## Must include

### Backend
Add a backend upload module with:
- POST `/api/v1/assets/upload`
- optional DELETE `/api/v1/assets/:assetId` if useful for cleanup UX

The upload endpoint should:
- accept image uploads only for now
- upload to Cloudinary
- return normalized uploaded asset data
- require auth
- fail cleanly on invalid file or provider errors

### Cloudinary config
Support these env values:
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET

### Normalized asset shape
Return a frontend-safe shape like:
- id
- name
- url
- secureUrl if useful
- formatLabel
- width
- height
- bytes if useful
- provider
- createdAt if useful

### Frontend
- connect launcher creative upload to backend
- upload selected images through the backend instead of keeping them as local-only files
- show uploading state
- show uploaded asset preview cards
- support removing uploaded assets from launcher state
- preserve the existing premium launcher UX

### UX
- clear uploading state
- clear upload failure state
- clear success state
- keep the launcher usable if one upload fails
- keep the UI premium, restrained, and operationally clear

## Out of scope
- Meta launch logic
- MongoDB persistence
- asset library page
- video upload
- auth changes
- launch history

## Files likely touched
- server/src/routes/v1/index.js
- new files under server/src/modules/assets/
- server/src/config/env.js
- server/.env.example
- client/src/pages/LauncherPage.jsx
- client/src/app/launcher-form-context.jsx
- client/src/services/*
- client/package.json if needed
- docs/current-state.md
- CHANGELOG.md

## Done when
- authenticated users can upload launcher images through the backend
- Cloudinary-backed uploaded assets return normalized metadata
- launcher shows uploaded asset previews from backend responses
- upload loading/error states work cleanly
- local-only preview dependency is no longer the main creative path
- app still runs cleanly with npm run dev
- lint/build/syntax checks pass

## Notes for Codex
- keep this focused on the asset upload foundation only
- use Cloudinary for MVP asset storage
- do not add launch logic yet
- do not add MongoDB persistence yet
- keep the upload contract easy to reuse for later single and bulk launch flows
- update CHANGELOG.md and docs/current-state.md after task completion