# Task 001 - App Shell, Routing, and Design Foundation

## Goal
Create the first proper frontend foundation for the DFY Meta Ads Launcher with routing, a premium internal app shell, and global design setup.

## Why
The app needs a clean structure before real features are added. The visual direction should be locked early so all future work follows the same product language.

## Scope
This task includes:
- set up basic app routing
- create a clean internal app shell
- create a premium but restrained layout foundation
- set Wanted Sans as the global product font
- create placeholder pages for key areas
- create simple navigation with active states
- establish a base visual system for future screens

## Must include

### Frontend foundation
- React Router setup
- shared app shell layout
- header
- sidebar or top navigation
- placeholder pages for:
  - Dashboard
  - Brands
  - Campaigns
  - Launcher
  - History

### Design foundation
- Wanted Sans applied globally
- premium internal SaaS look
- strong spacing and hierarchy
- black / white / zinc / slate visual direction
- clean active nav states
- mobile-safe layout
- subtle borders and restrained shadows

### Content
Each placeholder page should clearly say what it will eventually contain.

## Out of scope
- auth logic
- backend changes
- MongoDB
- real data fetching
- Meta API integration
- forms or launch logic

## Files likely touched
- client/package.json
- client/src/main.jsx
- client/src/App.jsx
- client/src/index.css
- new files under client/src/components/
- new files under client/src/pages/
- new files under client/src/app/ or client/src/routes/

## Done when
- app uses React Router
- a shared premium shell layout exists
- all listed placeholder pages render
- Wanted Sans is applied globally
- navigation works
- current page is visually clear
- the app still runs cleanly with `npm run dev`

## Notes for Codex
- keep the layout premium, not flashy
- do not over-design
- do not build auth or data fetching yet
- keep components clean and reusable
- update CHANGELOG.md and docs/current-state.md after task completion