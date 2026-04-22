# AGENTS.md

## Project
DFY Meta Ads Launcher is an internal tool for Done For You.
The goal of this product is to help the DFY team log in, choose a brand, view active Meta campaigns, see recent campaign performance, choose ad sets, select the correct Page / Instagram account / lead form, add creatives and ad copy, apply tracking parameters, and launch ads safely.

This is not a full Meta Ads Manager replacement.
This is a guided internal launcher for running ads inside existing Meta campaigns and ad sets.

---

## Read first before making any change
Always read these files first:
- README.md
- docs/product-spec.md
- docs/tech-stack.md
- relevant file inside tasks/ if it exists

If a task file exists, follow that task file strictly.

---

## Product principles
- Keep the product simple and operationally safe
- Optimize for internal DFY team speed and accuracy
- Reduce manual mistakes while launching ads
- Keep flows short and obvious
- Prefer clarity over cleverness
- Build MVP-first, not an over-engineered ad platform
- Only support what is needed for the current task

---

## Engineering rules
- Keep changes minimal and scoped
- Do not touch unrelated files
- Do not refactor large parts unless explicitly asked
- Reuse existing patterns whenever possible
- Prefer readable code over clever code
- Do not add dependencies unless clearly needed
- Do not invent API routes, database fields, or business rules unless they are added to docs or task files
- If adding a new route, model field, or feature behavior, update relevant docs
- Update CHANGELOG.md after each completed task

---

## Frontend rules
- Use React with component-based architecture
- Use Tailwind CSS for styling
- Keep components small and reusable
- Use mobile-first responsive design
- Build clean internal SaaS-style UI
- Always include loading, empty, and error states for important screens
- Keep forms simple and easy to understand
- Use consistent card, table, button, modal, and form patterns
- Do not build fancy UI before the flow is correct

---

## Backend rules
- Use Express with modular structure
- Keep controllers thin
- Put business logic in services
- Keep DB logic separated cleanly
- Use MongoDB with clear schema names
- Validate inputs before processing
- Do not trust frontend input blindly
- Keep APIs predictable and REST-style for MVP
- Keep Meta-specific logic separated from core product logic

---

## Meta integration rules
- The database is the internal source of truth for app state
- Meta Marketing API is used for campaign/ad-set/ad launch operations
- Start with read-only Meta integration before launch flows
- Webhooks are not required for the V1 ad launch flow
- Do not build webhook-heavy systems unless explicitly asked
- Keep asset selection strict: Page, Instagram account, and forms must match the selected brand/ad account context

---

## MVP scope discipline
For MVP, prioritize only:
- internal auth
- brand selection
- active campaign listing
- campaign performance summary
- ad set selection
- Page / Instagram / lead form selection
- ad copy entry
- creative upload
- fixed UTM/tracking input
- single ad launch
- bulk ad launch
- launch history / logs

Avoid building advanced features unless asked:
- campaign creation
- ad set creation
- advanced analytics dashboards
- approval workflows
- AI copy generation
- complex permissions system
- automation builders
- multi-channel marketing features

---

## Workflow for every task
For every task:
1. Understand the task
2. Read the relevant files
3. List files to inspect or modify
4. Make the smallest practical change
5. Verify the app still works
6. Summarize what changed
7. Suggest the next best step only if useful

---

## Verification
After important changes:
- run build
- run relevant checks
- mention what was verified
- give manual QA steps

If something cannot be verified, clearly say so.

---

## Safety rules
- Never delete large working sections unless explicitly asked
- Never overwrite unrelated code
- If something is unclear, inspect existing code first instead of guessing
- If blocked, explain the blocker clearly and suggest the smallest next step
- Do not pretend something works unless it has actually been checked

---

## Output style
When responding during implementation:
- be clear
- be practical
- be concise
- mention changed files
- mention verification status

## UI and design rules
- Use Wanted Sans as the default product font across the app
- Keep the UI premium, sharp, and modern
- Prefer a clean black / white / zinc / slate visual system
- Avoid playful or flashy styling
- Avoid glassmorphism unless explicitly asked
- Prioritize strong spacing, hierarchy, contrast, and clarity
- Use a polished internal SaaS look, not a marketing website style
- Keep cards, tables, forms, and navigation premium but restrained
- Use subtle borders, soft shadows, and clean radius values
- Focus on density and clarity for operators, not decorative visuals