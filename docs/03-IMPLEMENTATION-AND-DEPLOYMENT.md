# Implementation and Vercel deployment guide

## 1. Setup (local Fedora workstation)
First inspect existing repo and `git status`; do not initialize over existing files. For a new project only, install a supported Node LTS and npm, verify `node -v`, `npm -v`, `git --version`. Run:
```
npx create-next-app@latest abbas-tajudeen-project-tracker --ts --tailwind --eslint --app --src-dir --use-npm
cd abbas-tajudeen-project-tracker
npm run dev
```
Accept `@/*` import alias. Read generated framework guidance and package scripts. Add `docs/` with the PRD and architecture; copy supplied `AGENTS.md` to root (merge with generated instructions if needed, preserving framework notes). Install only the selected compatible Maps loader, validation and tests after reviewing docs, lock versions. Set scripts `typecheck` (tsc --noEmit), `test`, `test:e2e` and `lint` if missing. Use npm ci in CI with committed lockfile. Check node version supported by selected Next version and Vercel.

## 2. Work plan and gates
| Task | Deliverable | Dependency | Completion gate |
|---|---|---|---|
| A01 | Repo inspection, baseline, requirements | None | Existing functionality preserved; plan recorded |
| A02 | Data intake and validation | A01 | Schema, safe fixture, invalid-input tests |
| A03 | Design tokens, layout, home/about | A01 | Browser screenshots at desktop/mobile; accessible navigation |
| A04 | Explorer list and shared filter state | A02/A03 | Counts, search, filters and empty state tested |
| A05 | Real map + markers and selection | A04, key | One load; filters sync; list fallback; manual real-map check |
| A06 | Road geometry and detail/gallery | A05 | Only sourced geometry; details/deep links/404 tested |
| A07 | English/Hausa core labels | A03/A06 | Human-reviewed labels; selection preserved |
| A08 | Content verification and QA | A02–A07 | All Must gates, mobile screenshots, no unapproved data |
| A09 | Approved Vercel demo release | A08 | Deployed map works, link and privacy verified |

Suggested branches: `feat/foundation`, `feat/project-data`, `feat/design-system`, `feat/explorer`, `feat/maps`, `feat/project-details`, `feat/localization`, `chore/release`. Sequence by dependencies; do not create branches if repo policy differs. Developer owns engineering; designated stakeholder/content reviewer owns data and publication approval; hosting owner approves billing and deployment. Keep PRs small; verify screenshots and checks; obtain user approval before push, merge, release or spend. No schedule guarantee; scope can be reduced to one working category if evidence is limited.

## 3. Content intake checklist
For each asset collect project title, category, community/ward if confirmed, original source, date, status evidence, coordinate and its source, photo author/rights, approved captions, and publishing approval. For roads ask for route geometry or a labelled point; no guessed paths. Verify public infrastructure identity against documents or field confirmation. Keep original private records outside the public repo. Convert approved photos to WebP/AVIF or optimized JPEG, strip metadata, check for people/private details, name under `public/projects/<slug>/`. Test paths case-sensitively. Never publish raw shared folders. Mark unverified fields unknown and do not infer from photo alone. Use a synthetic isolated fixture when no approved records exist, with a visible fictional data notice on every page.

## 4. Google Maps Cloud setup
1. Open https://console.cloud.google.com/ and create an isolated project (e.g. abbas-tajudeen-project-tracker-demo) under an authorized account. Link billing only with permission; configure budget alerts and usage quotas. Alerts do not hard-cap spending.
2. APIs & Services > Library > enable Maps JavaScript API only for MVP. No Places, Routes or Geocoding service required for supplied coordinates.
3. Google Maps Platform > Map Management > create a JavaScript map ID. Use it for Advanced Markers. DEMO_MAP_ID can be used for local experimentation; create own ID for showcase.
4. APIs & Services > Credentials > Create credentials > API key. Create separate browser keys for local and deployed usage. Application restriction: Websites; local `http://localhost:3000/*`, deployed exact host `https://<actual-demo-host>/*`. API restriction: Maps JavaScript API. Do not allow every vercel.app host. For preview deployments authorize exact preview host if needed or use stable approved staging domain. Configure quotas and monitor billing. Browser keys are visible in client bundle by design; restrictions are essential. Never put server keys in NEXT_PUBLIC_ variables.
5. In `.env.local` (gitignored):
```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_restricted_browser_key
NEXT_PUBLIC_GOOGLE_MAP_ID=your_map_id
```
Use placeholder-only `.env.example`. Restart dev server after changes. If map errors check browser console, billing, API enablement, referrer restriction, map ID and network. Do not solve by leaving unrestricted key enabled.

## 5. Local verification
Run `npm run dev`, then configured `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`. Inspect actual browser at 360, 390, 768 and 1440 widths; verify filter/marker/details/back navigation, no overflow, map failure fallback, keyboard, translated labels, image gallery and unknown states. Run real maps manually once with approved key, mock map for automated repeated tests. Record exact commands and outcomes. Check git diff for secrets, raw imagery and unpublished records. Fix issues before release.

## 6. Git and Vercel
After approval create a private GitHub repo dedicated to this demo; inspect git history and remotes first. Do not reuse or modify the existing Zaria LGA government site. For a new repo with no remote and approved commit, e.g.:
```
git status
git add .
git diff --cached --stat
git commit -m "feat: prepare constituency project tracker showcase"
git remote add origin <approved-repository-url>
git branch -M main
git push -u origin main
```
Review staged contents in full before committing. If origin exists, do not overwrite blindly. Vercel dashboard > Add New > Project > Import Git Repository > select new repo. Choose Next.js framework, repository root, supported Node version, defaults for build/output. Under Environment Variables add both NEXT_PUBLIC values scoped to intended Production (demo) and Preview only if needed. Deploy after approval. Use a Vercel plan appropriate to professional/institutional usage; Hobby is personal/noncommercial and should not be assumed eligible for this showcase. Set actual stable URL into Google Cloud website restriction, redeploy if environment variables changed (Next.js public values inlined at build). Test the link from an external device/incognito. Check deployment protection if reviewer cannot access; use approved access or share-link controls, never disable protection for nonpublic data. A private Git repository does not make a public Vercel deployment private. No official subdomain needed.

## 7. Demo runbook and rollback
Open stable demo link, explain prototype/data coverage, choose category, show synchronized map and list, open known project gallery and sources, demonstrate road geometry only if supported, switch language and demonstrate mobile list. Keep local fallback or screenshots for internet failure; label screenshots as such. Monitor browser errors and API quota. If issue appears, disable access as appropriate or roll back to last approved Vercel deployment, check API settings, fix in branch. Do not change government DNS. After review record feedback and unresolved data, permissions, hosting and security requirements before production scope.

## References (official, checked 21 Dec 2026)
- Next.js installation: https://nextjs.org/docs/app/getting-started/installation
- Next.js environment variables: https://nextjs.org/docs/app/guides/environment-variables
- Google Maps setup: https://developers.google.com/maps/documentation/javascript/get-api-key
- Advanced Markers: https://developers.google.com/maps/documentation/javascript/advanced-markers/start
- Shapes/lines: https://developers.google.com/maps/documentation/javascript/shapes
- GeoJSON: https://developers.google.com/maps/documentation/javascript/datalayer
- Key security: https://developers.google.com/maps/api-security-best-practices
- Cost controls: https://developers.google.com/maps/billing-and-pricing/manage-costs
- Vercel deployments: https://vercel.com/docs/deployments
- Vercel env vars: https://vercel.com/docs/environment-variables
- Vercel pricing: https://vercel.com/pricing
