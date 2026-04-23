# Task 007 - Backend Foundation and API Structure

## Goal
Create the first proper backend foundation for the DFY Meta Ads Launcher so the server has a clean modular structure, versioned API routing, config handling, and a base that future Meta integration can plug into safely.

## Why
The frontend foundation is now strong enough. Before connecting real Meta data, the backend needs a proper product structure instead of staying as a single basic server file. This task creates the backend base that future auth, brand config, Meta read-only APIs, and launch flows will build on.

## Scope
This task includes:
- organize the Express backend into a clean modular structure
- add versioned API routing
- add environment/config handling
- add centralized not-found and error handling
- keep the server easy to extend for future modules
- preserve the current simple health-check behavior through the new structure

## Must include

### Backend structure
Create or cleanly organize these kinds of backend layers:
- app setup
- server entry
- config
- routes
- controllers
- services
- middleware
- utils
- modules

The structure should stay practical, not over-engineered.

### API structure
Add versioned API routing:
- `/api/v1/health`

Health response should be clean and useful for development.

### Config
Add environment/config handling for:
- PORT
- CLIENT_ORIGIN
- META_ACCESS_TOKEN placeholder
- META_AD_ACCOUNT_ID placeholder

Do not connect to Meta yet in this task.
Just prepare the config foundation cleanly.

### Error handling
Add:
- not-found handler
- centralized error handler
- consistent JSON error response shape

### Code quality
- controllers should stay thin
- business logic should be easy to move into services
- keep future Meta-specific logic separable from core app logic

## Out of scope
- MongoDB setup
- auth logic
- real Meta API requests
- real brand APIs
- launch APIs
- launch history
- webhook logic

## Files likely touched
- server/package.json
- server/src/server.js
- server/src/app.js
- new files under server/src/config/
- new files under server/src/routes/
- new files under server/src/controllers/
- new files under server/src/middleware/
- new files under server/src/utils/
- new files under server/src/modules/
- server/.env.example
- docs/current-state.md
- CHANGELOG.md

## Done when
- backend has a cleaner modular structure
- `/api/v1/health` works
- config/env foundation exists
- centralized 404 and error handling exists
- the server still runs cleanly with `npm run dev`
- lint/checks used in the repo pass if available

## Notes for Codex
- keep this backend-only
- do not implement MongoDB
- do not connect to Meta yet
- do not add auth or business features
- keep the structure simple and scalable
- update CHANGELOG.md and docs/current-state.md after task completion