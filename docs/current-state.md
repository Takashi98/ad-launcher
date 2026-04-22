# Current State

## Product
DFY Meta Ads Launcher

## What is built so far
- root repo structure created
- AGENTS.md created
- README.md created
- docs/product-spec.md created
- docs/tech-stack.md created
- basic Vite React client shell is running
- basic Express server shell is running
- server health route exists
- root can run both client and server with `npm run dev`
- React Router foundation is set up in the client
- premium shared frontend shell exists with header and sidebar navigation
- routed frontend pages exist for Dashboard, Brands, Campaigns, Launcher, and History
- active navigation states are implemented
- Wanted Sans is applied as the global product font
- base design system direction is established with black / white / zinc / slate styling
- frontend mock brand dataset exists
- global selected brand context exists in the client
- brand selection works from the Brands page
- selected brand persists through localStorage and restores on refresh
- shared app shell shows the current brand context
- Campaigns, Launcher, and History now depend on selected brand context and show empty states when missing
- frontend mock campaign dataset exists and is mapped to brands
- global selected campaign context exists in the client
- Campaigns shows only campaigns for the selected brand
- Campaigns includes a recent performance summary using last-3-days mock metrics
- selected campaign persists through localStorage in a brand-safe way and restores when valid
- Launcher now depends on both selected brand and selected campaign
- frontend mock ad-set dataset exists and is mapped to brands and campaigns
- global selected ad-set context exists in the client
- Campaigns supports selecting one or more ad sets for the selected campaign
- selected ad sets persist through localStorage in a brand-safe and campaign-safe way and restore when valid
- Launcher now depends on selected brand, selected campaign, and at least one selected ad set
- Launcher shows a placeholder for the next step: ad asset and copy setup
- frontend mock datasets now exist for brand-mapped Facebook Pages, Instagram accounts, and lead forms
- Launcher now shows a real frontend setup form after brand, campaign, and ad sets are selected
- Launcher includes context summary, identity setup, copy setup, CTA and destination setup, tracking placeholder inputs, local creative upload, and review block sections
- Launcher form state is preserved while navigating inside the app through shared frontend context
- Launcher supports local image upload with preview cards and inferred format labels such as square (1:1) and portrait (4:5)
- Launcher clearly indicates that actual launch logic is not implemented yet

## What is not built yet
- auth
- protected routes
- backend brand model / database persistence
- Meta API connection
- real campaign fetching from backend or Meta
- single ad launch
- bulk ad launch
- launch history

## Current stack
- React
- React Router
- Vite
- Tailwind-ready frontend setup
- localStorage for frontend brand context persistence
- localStorage for frontend campaign context persistence by brand
- localStorage for frontend ad-set context persistence by brand and campaign
- shared frontend launcher form context for in-app setup state preservation
- local image preview handling in the Launcher form
- Node.js
- Express
- MongoDB planned
- Meta Marketing API planned

## Notes
- This is an internal DFY tool, not a full Meta Ads Manager replacement
- V1 will work on existing Meta campaigns and ad sets
- V1 does not require webhooks for launch flow
- Build must happen task by task through files in `tasks/`
- Task 001 is complete for frontend shell, routing, and design foundation only
- Task 002 is complete for frontend brand selection and brand context foundation only
- Task 003 is complete for frontend campaign listing and recent performance foundation only
- Task 004 is complete for frontend ad-set selection foundation only
- Task 005 is complete for frontend ad asset and copy setup foundation only
- No auth, backend integration, MongoDB, or Meta API work has been added yet

## Next recommended task
Build the launch review and submission foundation for single and bulk ad launches
