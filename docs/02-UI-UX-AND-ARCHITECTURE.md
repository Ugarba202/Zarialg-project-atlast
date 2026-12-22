# UX and technical blueprint

## Experience and visual direction
Neutral civic atlas, not a personality landing page. Favor editorial clarity, a restrained green (#008F45), deep green (#006B35), white (#FFFFFF), cool off-white (#F5F7F6), ink (#17251D), subtle borders, readable typography and real project imagery only when approved. Use category icons and labels in addition to colors. Status colors should meet contrast; never rely on color alone. Use self-hosted font assets or system fonts; verify licenses. Avoid generic gradients, excessive cards, carousels, hero motion or promotional banners. Use reduced-motion-aware transitions of 150–220ms for selection, drawer and filter changes. Keep the map attribution visible.

### Screen inventory
Home `/`: compact header (AT Project Tracker, Explore, About, EN/HA); concise purpose and prototype notice; prominent Explore projects button; optional approved photo; category links and dataset counts; methodology/evidence note and footer. Use project imagery as the primary visual material; no political slogans, promotional claims or unapproved official seal. Link to the official biography rather than reproducing it.
Explorer `/explore`: desktop sticky toolbar with search, category and status; left panel approx 340–400px, map fills remainder; selected record visible as map-side panel or overlay without hiding controls. Project cards show thumbnail, name, community, category, documented status and evidence label. A list selection pans to marker and opens summary; clicking marker highlights corresponding list row. Provide Reset map, list/map switch and clear filters. Fit filtered bounds with padding; avoid fitting on every render. Empty state should not suggest that no projects exist in Zaria, only no matches in this dataset.
Mobile explorer: top toolbar, map/list toggle, 42–55vh map when shown, selected project bottom sheet; a persistent close button and scrollable list; no overlay blocks attribution. Back button and browser history behave sensibly. Do not require swiping for essential actions.
Detail `/projects/[slug]`: breadcrumb, title, category, documented status, location, approved gallery, evidence and source references, separate operational status if known, optional implementing/funding agency and documented dates, coordinates precision label and link back to map. Use no financial field without documentation. Missing data appears as Not provided or Not verified. Image errors show placeholder and alt text.
About `/about`: methodology, scope, attribution principles, correction contact only if an approved public address exists, prototype limitations, map provider and privacy note.

### Accessibility and localization
Aim for WCAG 2.2 AA; keyboard-accessible list and buttons, semantic headings, focus visible, dialog focus restored on close, meaningful image alt text, minimum 44px target where practical, text contrast checked. On map failure show list with same data. Translate navigation/controls/status/empty and error messages into reviewed Hausa. Use locale dictionaries keyed by stable IDs. Set document language on locale changes; avoid machine-generated project claims. If translation not available, mark content language and retain original. Test enlarged text and no hover dependency.

## Architecture and dependency choices
Next.js App Router + TypeScript strict + Tailwind CSS + npm lockfile; Google Maps JavaScript API loaded only by client component via official loader or maintained wrapper (choose one after checking compatible versions); Lucide icons optional; Zod or equivalent schema validation; Vitest and Playwright. No DB or backend in MVP; typed data imported server-side, sanitized public records passed to clients. Only publish approved public data in repository used for deployment. Never store internal evidence or secrets in public directories. Avoid complex state library; single explorer state for filters and selection, optionally synchronized with URL. Use Map adapter abstraction for testing with mocked provider. Keep gallery/map loading separate; optimize image sizes with Next Image; map loads on explorer only. Do not rely on server-only code for secrecy of data intentionally sent to client.

## Repository layout
```
abbas-tajudeen-project-tracker/
  AGENTS.md
  docs/                        # PRD, this guide, implementation and deployment
  public/projects/<slug>/       # approved, optimized public media only
  public/placeholder.svg
  src/app/
    layout.tsx
    page.tsx
    explore/page.tsx
    projects/[slug]/page.tsx
    about/page.tsx
    not-found.tsx
    globals.css
  src/components/
    layout/                    # Header, Footer, LanguageSwitcher
    explorer/                  # ExplorerShell, Filters, ProjectList, ProjectCard, DetailSheet
    map/                       # MapView, markers, polyline, map-error fallback
    projects/                  # Gallery, Evidence, StatusLabel
    ui/                        # reusable primitives
  src/data/projects.json       # only public approved records OR clearly separate fictional fixture
  src/lib/projects/            # schema, validation, queries, filtering
  src/lib/maps/                # geometry conversion, bounds, adapter
  src/lib/i18n/                # en, ha dictionaries
  tests/unit/
  tests/e2e/
  .env.example
  .gitignore
  package.json
  package-lock.json
```

## Public data model
Use `04-project-template.json` as a template, not a publishable record. Geometry follows GeoJSON order `[longitude, latitude]`; Google Maps accepts `{lat, lng}`. Use conversion tests to catch reversed coordinates. Geometry may be null (list-only), Point, LineString, or optionally Polygon later. A road with two endpoints alone is not a surveyed route. Use a separate geometryAccuracy enum (`exact`, `approximate`, `unknown`) and require source for real geometry. Each entry has stable ID/slug, title, optional reviewed Hausa title, category, location label, status, operational status, geometry, images, source references, publication state and evidence status. Unknowns are null; no placeholder pretending to be factual. Source records may be public references, not private contact info. Data validation: ID/slug unique; required title/category; coordinates finite and within world bounds; LineString >=2 points; status and category enumerated; media paths local safe and existence checked; approved records require source and rights review. Check against confirmed constituency limits manually or use verified boundary if available; global coordinate validation alone cannot confirm Zaria location.

## Map integration
- Set up Google Cloud project, billing, Maps JavaScript API, map ID for AdvancedMarkerElement. Load only maps/marker libraries required. Use accessible advanced markers with descriptive names and click handlers; maintain keyboard equivalent in list.
- Initialize map once; update marker/line registry by project ID and clean listeners and overlays on unmount. Never recreate map when a filter changes. Use GeoJSON or google.maps.Polyline for validated lines. Use LatLngBounds for relevant positions, cap zoom for one point and handle no records. Map fallback on key, network or script error; display a human-friendly message and retry action.
- Synchronize map selection and list via shared selectedId. Handle deselection when active record filtered out. Link to detail and maintain current filters on return; avoid automatic viewport changes from panning unless explicit filter is implemented and labelled.
- Do not use Google Maps images as project photos, hide attribution, scrape tiles, or copy map content into dataset. Public source coordinates and own photos are separate from Google map content.

## Performance and QA
Load Google Maps only on explorer. Use optimized thumbnails with dimensions, lazy gallery images, responsive sizes, skeletons, avoid loading videos. Test network throttling and map failure; target good core web vitals on representative devices, report actual results, no invented scores. Tests: filters/selection/unknown states, geo conversion/bounds, map listener cleanup, invalid routes, approved data policy, bilingual labels, deep link navigation, keyboard and mobile, image failure, real deployed map smoke test. Use mocked map in automation rather than consuming real API quota for load tests.
