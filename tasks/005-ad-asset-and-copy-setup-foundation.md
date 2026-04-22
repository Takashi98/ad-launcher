# Task 005 - Ad Asset and Copy Setup Foundation

## Goal
Create the frontend launcher form foundation for ad identity, copy, creative assets, CTA, and tracking setup so the product can move from ad-set selection into a real ad-building workflow.

## Why
The app now supports selected brand, selected campaign, and selected ad sets. The next step is the actual ad setup screen where operators prepare the ad before launch. This foundation should reflect the real launcher flow without adding backend or Meta API integration yet.

## Scope
This task includes:
- create mock identity assets mapped to brands
- build the first real launcher setup form
- support local form state for ad setup
- support local creative upload with preview
- show selected context summary for brand, campaign, and ad sets
- add a clean review/next-step block for future launch work

## Must include

### Mock asset data
Create a frontend mock dataset mapped to brands for:
- Facebook pages
- Instagram accounts
- lead forms

Each should include:
- id
- brandId
- name
- status or label
- short helper text if useful

### Launcher setup sections
Build the Launcher page with clean sections for:

1. Context summary
- selected brand
- selected campaign
- selected ad sets count
- selected ad set names or compact summary

2. Identity setup
- Facebook Page select
- Instagram account select
- lead form select

3. Copy setup
- ad name
- primary text
- headline
- optional description field

4. CTA and destination setup
- CTA select
- destination URL field or landing page field
- tracking / UTM section as a structured placeholder foundation

5. Creative setup
- support local image upload only for now
- show uploaded image previews
- support multiple creatives
- show format labels such as:
  - square / 1:1
  - portrait / 4:5
- make it visually clear that asset handling is local-only for now

6. Review block
- show a clean summary of what has been filled
- show a disabled or non-functional placeholder launch button area
- clearly indicate that actual launch logic comes in a later task

### Form behavior
- local form state should be preserved while navigating inside the app
- use a simple reusable state approach
- keep the experience clean and operator-friendly
- show empty, helper, and validation states where useful
- keep the UI premium, restrained, and consistent with previous tasks

## Out of scope
- backend changes
- MongoDB
- auth logic
- Meta API integration
- actual creative upload to a server
- actual ad launch logic
- API validation
- campaign/ad-set creation

## Files likely touched
- client/src/App.jsx
- client/src/pages/LauncherPage.jsx
- new files under client/src/data/
- new files under client/src/components/
- new files under client/src/app/ if a shared launcher form state is needed
- docs/current-state.md
- CHANGELOG.md

## Done when
- Launcher shows a real ad setup form after brand, campaign, and ad sets are selected
- mock Pages / Instagram accounts / lead forms are available by brand
- user can fill identity, copy, CTA, and destination fields
- user can upload local images and see previews
- review block reflects current form values
- the page still clearly indicates that actual launch is not implemented yet
- app still runs cleanly with npm run dev
- lint and build pass

## Notes for Codex
- keep this strictly frontend-only
- do not add backend or API work
- keep the UI premium, restrained, and consistent with previous tasks
- avoid overengineering the form state
- do not add real launch logic yet
- update CHANGELOG.md and docs/current-state.md after task completion