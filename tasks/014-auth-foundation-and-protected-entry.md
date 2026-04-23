# Task 014 - Auth Foundation and Protected App Entry

## Goal
Create the first authentication foundation for the DFY Meta Ads Launcher so access to the internal app is protected before real Meta launch write actions are added.

## Why
The app now supports real Meta-backed read-only data and launcher identity assets. Before enabling actual launch write operations, the product should have protected internal access, login flow, logout flow, and authenticated app entry.

## Scope
This task includes:
- create a simple backend auth foundation for one internal login flow
- create frontend login screen
- create protected app entry
- persist auth session locally
- support logout
- redirect unauthenticated users away from protected app routes

## Must include

### Backend
Add a minimal auth module with:
- POST `/api/v1/auth/login`
- GET `/api/v1/auth/me`
- POST `/api/v1/auth/logout` if useful

The backend auth can be simple for MVP:
- one configured internal admin/demo user from env or mock config
- do not add MongoDB user storage yet
- return safe normalized auth responses
- keep the implementation easy to replace later

### Frontend
- create a login page
- support email + password form
- call backend login endpoint
- persist authenticated session state locally
- protect app routes
- if not logged in, redirect to login
- show user/session info in app shell if useful
- support logout

### UX
- keep login page premium and minimal
- keep auth flow simple and internal-tool oriented
- include loading and error states
- keep the existing app shell intact for authenticated users

## Out of scope
- MongoDB user system
- password reset
- registration
- invite flow
- roles/permissions matrix
- OAuth
- real user management

## Files likely touched
- server/src/routes/v1/index.js
- new files under server/src/modules/auth/
- server/src/config/env.js
- server/.env.example
- client/src/App.jsx
- client/src/app/*
- client/src/pages/*
- client/src/components/*
- client/src/services/*
- docs/current-state.md
- CHANGELOG.md

## Done when
- backend exposes login and me endpoints
- frontend has a login page
- protected routes work
- unauthenticated users are redirected to login
- authenticated users can enter the app
- logout works
- app still runs cleanly with npm run dev
- lint/build/syntax checks pass

## Notes for Codex
- keep auth simple and internal-only
- do not add MongoDB or advanced auth systems
- do not add roles/permissions yet
- keep the implementation clean and easy to replace later
- update CHANGELOG.md and docs/current-state.md after task completion