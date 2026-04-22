# Changelog

## Initial setup
- created basic project structure
- added AGENTS.md
- added product spec
- added tech stack doc

## Task 001 - App shell and routing foundation
- added `react-router-dom` to the client
- replaced the Vite starter app with a shared routed internal shell
- added premium placeholder pages for Dashboard, Brands, Campaigns, Launcher, and History
- applied Wanted Sans globally with the initial product design foundation
- updated current state documentation

## Task 002 - brand selection and context foundation
- added a frontend mock brand dataset
- added a global selected brand context with localStorage persistence
- replaced the Brands placeholder with a real brand selection screen
- surfaced selected brand context inside the shared app shell
- made Campaigns, Launcher, and History depend on selected brand context with clean empty states
- updated current state documentation

## Task 003 - campaign listing and performance foundation
- added a mock campaign dataset mapped to brands
- added a global selected campaign context with brand-safe localStorage persistence
- replaced the Campaigns placeholder with a real brand-filtered campaign listing and recent performance summary
- made active campaign selection visually clear and persistent by brand
- updated Launcher to require both selected brand and selected campaign
- surfaced selected campaign context in the shared shell
- updated current state documentation

## Task 004 - ad-set selection foundation
- added a mock ad-set dataset mapped to brands and campaigns
- added a global selected ad-set context with brand-safe and campaign-safe localStorage persistence
- extended the Campaigns page with multi-select ad-set selection for the current campaign
- restored valid selected ad sets on refresh and cleared invalid selections when brand or campaign context changed
- updated Launcher to require selected brand, selected campaign, and at least one selected ad set
- added a clear launcher placeholder for the next step: ad asset and copy setup
- surfaced selected ad-set count in the shared shell
- updated current state documentation

## Task 005 - ad asset and copy setup foundation
- added mock brand-mapped datasets for Facebook Pages, Instagram accounts, and lead forms
- added a shared frontend launcher form context to preserve setup state while navigating inside the app
- replaced the Launcher placeholder with a real ad setup form for identity, copy, CTA, destination, tracking, creatives, and review
- added local image upload with preview cards and inferred format labels such as square (1:1) and portrait (4:5)
- added a review block and disabled launch action area that clearly indicates launch logic is not implemented yet
- updated current state documentation
