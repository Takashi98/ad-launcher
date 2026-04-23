# Task 024 - Internal Admin UI for Users, Roles, and Allowed Brand Assignments

## Goal
Build the first internal admin management flow so admins can view users, update roles, control brand access, and manage active/inactive state without touching the database manually.

## Why
The app now has MongoDB-backed users/auth, backend role-aware authorization, allowedBrandIds support, and frontend role-aware UI gating. The next step is to give admins a practical internal UI and API flow to manage those users and permissions.

## Scope
This task includes:
- add admin-only backend endpoints for user management
- add an admin-only frontend page for managing users
- support role updates
- support allowed brand assignment updates
- support active/inactive user state
- keep the implementation simple and internal-tool focused

## Must include

### Backend
Add admin-only endpoints such as:
- GET `/api/v1/admin/users`
- GET `/api/v1/admin/users/:id` if useful
- PATCH `/api/v1/admin/users/:id`

Support updating at least:
- role
- allowedBrandIds
- isActive

Requirements:
- only admin users can access these endpoints
- return normalized user shapes
- validate role values strictly
- validate allowedBrandIds as a clean array
- reject invalid updates cleanly
- do not expose passwordHash or sensitive fields

### Frontend
Add an admin-only page such as:
- `/admin/users`

Page should allow:
- view list of users
- see name, email, role, isActive, allowed brand summary
- edit role
- edit allowed brands
- toggle active/inactive
- save updates with clear success/error states

### UI behavior
- only admin should see the admin navigation entry
- non-admin access to the admin page should be blocked cleanly
- keep the UI premium, restrained, and operationally clear
- use practical table/list/card patterns
- include loading, empty, success, and error states

## Out of scope
- invite flow
- registration
- password reset
- user creation from UI
- delete user
- advanced audit analytics
- bulk admin actions

## Files likely touched
- server/src/routes/v1/index.js
- new files under server/src/modules/admin/ or server/src/modules/users/
- server/src/modules/auth/*
- client/src/app/*
- client/src/pages/*
- client/src/components/*
- client/src/services/*
- docs/current-state.md
- CHANGELOG.md

## Done when
- admin-only backend user management endpoints exist
- admin-only frontend users page exists
- admin can update role, allowedBrandIds, and isActive
- non-admin users are blocked from admin routes
- normalized responses are safe
- app still runs cleanly with npm run dev
- lint/build/syntax checks pass

## Notes for Codex
- keep this focused on internal admin user management only
- do not add invite or registration flows yet
- do not redesign the app
- keep admin access checks explicit and safe
- update CHANGELOG.md and docs/current-state.md after task completion