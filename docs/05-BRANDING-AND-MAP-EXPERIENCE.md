# Branding and map experience — v1.1
22 December 2026 | Proposed showcase, not official launch

## Identity and references
- Product: Abbas Tajudeen Constituency Project Tracker.
- Short UI label: AT Project Tracker.
- Subtitle: Zaria Federal Constituency · Kaduna State.
- Suggested repository: `abbas-tajudeen-project-tracker`.
- Proposed showcase host: `abbas-project-tracker.vercel.app` (availability not verified).
- Official profile: https://officeofthespeaker.ng/about-the-speaker/ — identifies Rt. Hon. Abbas Tajudeen, Ph.D., as representative of Zaria Federal Constituency and Speaker. Use a factual link, not copied biography or implied endorsement.
- Homepage reference: https://officeofthespeaker.ng/ — visual inspiration from supplied screenshot (white header, green accents, dark photography overlay). Direct homepage retrieval was unavailable; biography page was accessible. Colors are proposed, not confirmed brand tokens.
- Persistent visible notice: “Demonstration prototype • Not an official government website.” No government seal or official logo without permission. Project photographs must be approved and sourced. Keep public infrastructure information factual and nonpartisan.

## Homepage (compact, not a campaign landing page)
1. White header: product wordmark, Home, Explore projects, About, EN/HA. Visible prototype label on desktop and mobile.
2. Hero: “Explore constituency projects in Zaria.” Supporting text: “Find documented public infrastructure, project locations, photographs and implementation information.” Primary link opens /explore; secondary link opens a category list. Use a single approved infrastructure photograph or restrained map preview, not a carousel. No portrait-led hero or personal achievements claims.
3. Category navigation: Education, Roads, Bridges, Healthcare, Water, Energy, Inclusion, Skills and other. Counts derived solely from approved records; no fake statistics.
4. Optional recently updated records, sourced and dated; omit if none. Footer includes methodology, demo notice and official biography link.

## Explorer (main product)
Desktop: toolbar with search, category, status, and reset; 340–400px scrolling list; map fills remaining width. Mobile: map/list toggle, filter controls, selected-record bottom sheet; list remains available without map. Use clean green/white interface with category icon + text and status label. Use no auto-moving map on hover. Preserve focus, keyboard selection and browser back navigation.

Interaction contract:
- Category selection updates list and markers together, and fits matching geometry once. Search and status filters combine.
- Click a list item to pan to its point or fit road bounds; highlight selected entry. Click a marker to select corresponding record and display summary, approved thumbnail, location and detail link.
- Detail route offers full gallery, documented status, attribution, dates and sources. Include link back to map with selected project. Provide Google Maps directions link only to an approved public facility or appropriate road endpoint.
- Show street/satellite toggle, zoom and reset; preserve attribution. Optional marker clustering if dataset size warrants it; not required for small demo.
- For Point use AdvancedMarkerElement with accessible title and keyboard-equivalent list. For LineString use Polyline or GeoJSON data layer and documented route points; never draw guessed alignments. Polygon only for verified geometry. GeoJSON uses longitude then latitude; Google Maps uses lat/lng. If no verified coordinates, keep record list-only and label location unavailable. Do not draw a constituency boundary without an authoritative source.
- A missing key, denied referrer, billing error or unavailable network displays an explicit map-unavailable message and working list. Never use a fake map as proof that integration works.

## Real Google Maps configuration
Use Maps JavaScript API, with one loader and client-side map component. Enable Maps JavaScript API in an approved Google Cloud project with billing, quotas and alerts. Configure JavaScript map ID (DEMO_MAP_ID acceptable for initial testing; own ID for showcase). Use separate restricted browser API keys for localhost and exact deployed domain. API restrictions: Maps JavaScript API only. Do not enable unrelated APIs merely to show supplied coordinates. Store public configuration in .env.local and Vercel environment variables, with placeholder .env.example. Browser keys are visible by design; never commit unrestricted or server keys. Retain map attribution. No scraping imagery or tiles.

Acceptance: test real map with authorized key on local and deployed URL; select known approved point, filter category, inspect selection and photo, verify documented road geometry if supplied; test mobile and map failure. Mock integration for automated tests but report real-map testing separately. Do not claim success until observed.

Official references checked 22 December 2026:
- https://developers.google.com/maps/documentation/javascript/get-api-key
- https://developers.google.com/maps/documentation/javascript/advanced-markers/start
- https://developers.google.com/maps/documentation/javascript/datalayer

## Decisions still open
Actual project inventory, coordinate accuracy, attribution, image permissions, approved Hausa copy, domain, billing and logo authorization have not been confirmed. No application has been built, map key configured, or deployment performed by this document. Use only approved public records or separately labelled fictional demo fixtures. Keep unrelated Zaria LGA website and election system separate.
