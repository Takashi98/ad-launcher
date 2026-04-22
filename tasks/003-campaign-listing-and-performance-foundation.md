# Task 003 - Campaign Listing and Recent Performance Foundation

## Goal
Create the frontend campaign listing and recent performance foundation so the app can show brand-specific campaigns and establish the base for later ad-set and launcher flows.

## Why
The DFY Meta Ads Launcher depends on a selected brand first, and then on the selected brand’s campaigns. Before real Meta integration is added, we need a strong frontend-only campaign browsing flow that reflects how the actual product will work.

## Scope
This task includes:
- create a mock campaign dataset mapped to brands
- show brand-specific campaigns on the Campaigns page
- create recent performance summary cards for the selected brand
- allow selecting an active campaign
- persist the selected campaign locally per selected brand
- show selected campaign context clearly in the shared app shell or page UI
- make Launcher depend on both selected brand and selected campaign

## Must include

### Campaign data
- create a simple mock campaign dataset in the frontend
- every campaign should include:
  - id
  - brandId
  - name
  - status
  - objective label
  - ad account label
  - last 3 days summary fields:
    - spend
    - leads
    - cpl
  - short description

### Campaign page
- show only campaigns for the selected brand
- include a clean recent-performance summary section at the top
- include a premium list or card layout for campaigns
- selected campaign state must be visually obvious
- active/inactive status should be clearly visible
- if a selected brand has no campaigns, show a clean empty state

### Campaign context
- create a global selected campaign state
- selected campaign must depend on selected brand
- persist selected campaign using localStorage in a brand-safe way
- restore selected campaign on refresh when valid
- clear invalid campaign selection when brand changes

### Cross-page behavior
- Campaigns page should drive campaign selection
- Launcher page should require both selected brand and selected campaign
- if selected brand exists but selected campaign does not, Launcher should prompt the user to choose a campaign first
- History can remain brand-aware only for now unless selected campaign display is useful

## Out of scope
- backend changes
- MongoDB
- auth logic
- Meta API integration
- real campaign data
- ad set listing
- launch forms
- campaign creation/editing

## Files likely touched
- client/src/App.jsx
- client/src/app/brand-context.jsx
- new files under client/src/app/ for campaign context
- new files under client/src/data/
- client/src/components/AppShell.jsx
- client/src/components/BrandRequiredState.jsx
- new reusable components for campaign cards / performance cards / empty states
- client/src/pages/CampaignsPage.jsx
- client/src/pages/LauncherPage.jsx
- docs/current-state.md
- CHANGELOG.md

## Done when
- app has a global selected campaign context
- a mock campaign list exists and is mapped to brands
- Campaigns page shows brand-specific campaigns
- recent performance cards render for the selected brand
- user can select a campaign
- selected campaign persists correctly
- campaign selection resets safely when switching to a different brand
- Launcher clearly depends on selected campaign
- app still runs cleanly with npm run dev
- lint and build pass

## Notes for Codex
- keep this strictly frontend-only
- do not add backend or API work
- keep the UI premium, restrained, and consistent with previous tasks
- make the campaign context implementation simple and reusable
- update CHANGELOG.md and docs/current-state.md after task completion