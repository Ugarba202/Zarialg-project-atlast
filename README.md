# Zaria Federal Constituency Projects

A public infrastructure explorer for Zaria Federal Constituency. This prototype has no published records, approved project photographs, published coordinates or reviewed Hausa translations.

The homepage uses the [opening photograph from the Office of the Speaker](https://officeofthespeaker.ng/wp-content/uploads/2026/05/uocNT12NMxZBJm7YrKPrfaKUZ3H06avKag8ttbE8-1.jpg), stored locally at `public/images/abbas-tajudeen.jpg` for design review. The [Speaker’s profile](https://officeofthespeaker.ng/about-the-speaker/) supplies his name, titles and constituency. Confirm permission to republish the photograph before public release. Individual projects require separate evidence.

## Explorer design review

Open [the education preview](http://localhost:3000/explore?demo=1&category=education) for the three examples from the supplied wireframe, or [all fictional examples](http://localhost:3000/explore?demo=1). All headers use the Zaria Federal Constituency name and [supplied crest](https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPCtrCm2Wpz1hENo62dkHQeGMCnxgHOkXjvC6hUgMdXuLEXVqD1aQgUhU&s=10), stored locally at `public/images/constituency-crest.jpg`. The same crest appears as a labelled placeholder on the three school cards and detail views. Keep it separate from project photographs and confirm permission for public use of the crest before release.

The preview is isolated from public project data. `src/lib/explorer/preview.ts` contains fictional names and statuses only. The icons, pins and diagram are design examples without geographic meaning. The sample detail view uses URL state so the browser Back button restores the selected project and filters.

## Local map review

Use Node.js 24 and npm. Run `npm ci` and `npm run dev -- --hostname 127.0.0.1`. Open [the explorer](http://localhost:3000/explore) or [the list](http://localhost:3000/explore?view=list). The local data is for private review. Keep the server on loopback and do not share it over a tunnel. The Host check is an additional precaution, not authentication.

- Keep `ATLAS_REVIEW_LOCATIONS` in the ignored `.env.development.local` file. The value is a JSON array of objects with a unique lowercase slug in `id`, a `title`, a category ID and `geometry`. Use a GeoJSON Point with coordinates in longitude, latitude order, or null for a list-only entry. The review status is always unknown. The point label and placement still need verification.
- For an authorized local test, set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to a Maps Demo Key or a browser key restricted to the Maps JavaScript API and `http://localhost:3000/*`. Use `NEXT_PUBLIC_GOOGLE_MAP_ID=DEMO_MAP_ID` for local testing. Restart the development server after changes. Browser keys are visible to users. See [Google’s key setup](https://developers.google.com/maps/documentation/javascript/get-api-key) and [restrictions](https://developers.google.com/maps/api-security-best-practices).
- A visible map loads the maps and marker libraries through Google's loader. Missing credentials, authorization failures and network problems keep the list usable. List and detail navigation preserve filters. Select a numbered group to see nearby points individually.
- Add only approved, metadata-stripped images under `public/projects/<id>/`. Every file there is publicly accessible, even if omitted from a gallery. Use a `photos` array on each record with objects such as `{"src":"/projects/school-demo/front.webp","alt":"...","caption":"...","approved":true}`. No external image URLs are accepted. No photos are retrieved from Google.
- With no local catalog or on Vercel, the explorer uses the fictional demonstration. Production builds do not load `.env.development.local`. Do not configure the review variable in hosting environments. Public locations require a separate approved catalog and publication review.

## Verification

- `npm run lint` runs ESLint with the Next.js and TypeScript rules.
- `npm run typecheck` generates App Router types and runs strict TypeScript checks.
- `npm test` runs the unit suite in Vitest.
- `npm run build` produces the production app.
- `npx playwright install chromium` installs the browser once. After building, `npm run test:e2e` starts two local servers with isolated example and mocked Maps data, tests navigation and saves screenshots under `test-results/`.

## Implementation plan

| Task | Scope and review gate |
| --- | --- |
| A01 · Foundation | Start from the supplied App Router scaffold, npm lockfile, strict TypeScript and Tailwind Turbopack loader. Baseline lint and TypeScript checks passed. There were no tests or data files beyond the input template. |
| A03 · Design system | Review shared tokens, navigation, Home, About and the fictional explorer and detail UI at 360, 390, 768 and 1440 px. Preview counts refer only to examples. Stop here for review. |
| A02 · Data intake | Validate records, publication approval, sources, rights, safe paths and GeoJSON. Keep fictional fixtures isolated and visibly labelled. |
| A04–A06 · Explorer | Review the local point map, synchronized list, filters and gallery. Public records, verified roads and permanent project routes remain separate work. |
| A07–A09 · Review and release | Review English and Hausa controls, verify evidence, accessibility and failure states, then seek explicit approval before any Vercel deployment. |

The [product requirements](docs/01-PRD.md), [architecture](docs/02-UI-UX-AND-ARCHITECTURE.md) and [implementation guide](docs/03-IMPLEMENTATION-AND-DEPLOYMENT.md) define the acceptance criteria. The [input template](docs/04-project-template.json) must stay out of the public dataset.

## Design and configuration

Global Tailwind theme tokens and shared interaction styles live in `src/app/globals.css`. Use the shared layout and UI components for navigation and actions. The app serves Inter from Fontsource (OFL-1.1) locally and uses system serif headings. Icons come from Lucide and custom SVGs.
