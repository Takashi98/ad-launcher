# Task 021 - MongoDB-backed Users and Auth Foundation

## Goal
Replace the current env-backed internal auth foundation with a MongoDB-backed user model so the DFY Meta Ads Launcher can support persistent internal users and become ready for roles and brand access control.

## Why
The app now has MongoDB persistence for launch history, but auth still depends on a single env-backed internal user. That is fine for early MVP work, but the next stage of the product needs persistent users as the foundation for roles, brand access, and launch permissions.

## Scope
This task includes:
- add a MongoDB-backed user model
- move login/me flow to MongoDB-backed users
- support seeded initial admin user setup
- preserve the existing auth API contract where practical
- keep auth simple and internal-tool focused

## Must include

### User model
Persist at least:
- name
- email
- passwordHash
- role
- isActive
- createdAt
- updatedAt

### Auth behavior
Preserve or safely evolve these endpoints:
- POST /api/v1/auth/login
- GET /api/v1/auth/me
- POST /api/v1/auth/logout

Requirements:
- login should authenticate against MongoDB-backed users
- only active users should be allowed
- keep logout/session invalidation behavior working
- keep auth session/token shape safe and practical

### Initial admin setup
Support one practical bootstrap path such as:
- seed/create initial admin user from env values if no admin exists
- or equivalent safe MVP bootstrap flow

### Safety
- keep auth internal-only
- do not add registration
- do not add password reset
- do not add OAuth
- do not add full user management UI yet

## Out of scope
- roles/permissions matrix beyond a basic role field
- brand access mapping
- admin panel
- invite flow
- frontend user-management screens

## Files likely touched
- server/src/config/*
- server/src/db/*
- new files under server/src/modules/auth/
- new files under server/src/modules/users/ or server/src/models/
- server/.env.example
- docs/current-state.md
- CHANGELOG.md

## Done when
- MongoDB-backed users exist
- login works against MongoDB
- me works against MongoDB-backed sessions
- logout still works
- initial admin bootstrap path exists
- existing auth flow remains usable from the frontend
- server runs cleanly
- syntax checks pass

## Notes for Codex
- keep this focused on persistent users/auth only
- do not add roles UI or brand access yet
- preserve the current app login UX
- update CHANGELOG.md and docs/current-state.md after task completion