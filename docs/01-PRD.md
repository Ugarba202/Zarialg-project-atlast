# Abbas Tajudeen Constituency Project Tracker — Product Requirements Document
Version 1.1 | 22 December 2026 | Status: proposed showcase MVP

## 1. Purpose
Create a mobile-friendly public infrastructure explorer documenting projects associated with Rt. Hon. Abbas Tajudeen, Ph.D., in Zaria Federal Constituency, only where that association is supported by evidence. Users can find documented public works by category, see their geographical location, and inspect photographs, project status and source references. This is a neutral information service, not a campaign, endorsement, or official government portal unless formally approved. Do not add electoral messaging, personal profiling, or promotional claims.

## 2. Problem and scope
Project records may be distributed among documents, photographs and announcements. The MVP demonstrates how one structured inventory and map can make those records easier to find and check. Zaria LGA and constituency boundaries must be confirmed rather than assumed identical; use only authoritative boundaries if available. No precise boundary is required for the demo.

## 3. Users and jobs
- Resident: find a school, road, water facility or other project, understand its location and documented status.
- Stakeholder/reviewer: check evidence, see which records are incomplete, assess the usability of the prototype.
- Developer/data maintainer: add approved project data via version-controlled files; validate before release.

## 4. MVP journeys
1. Open homepage; understand that this is a prototype; select Explore projects.
2. Open map with an inventory panel; select Education, Roads, Bridges, Healthcare, Water, Energy, Inclusion or Skills and other projects.
3. Filter by project status and search title/community. Map and results list reflect the same records; count represents the published dataset only.
4. Select a list entry or marker; map pans/zooms to geometry and opens a summary. Select details to view gallery, evidence and metadata.
5. For a road, highlight a surveyed route only when route geometry exists. If only a coordinate exists, show a point labelled approximate/location only, never a fabricated road alignment.
6. Switch language between English and Hausa; preserve selection and filters. Return to the explorer from a project page.
7. If map or network fails, continue browsing project list and details.

## 5. Functional requirements and acceptance criteria
| ID | Priority | Requirement | Acceptance criteria |
|---|---|---|---|
| P01 | Must | Homepage and navigation | Clear prototype notice, link to explorer, category overview based on dataset; no invented totals or claims |
| P02 | Must | Google Maps | Loads real map with configured key, fits visible geometry, displays attribution; graceful failure with readable list |
| P03 | Must | Filter and search | Category/status/query combine deterministically; results and geometry agree; reset and empty state work |
| P04 | Must | Selection | Clicking marker or list synchronizes selected ID, focuses visible geometry and shows project summary; keyboard equivalent exists |
| P05 | Must | Detail route | Stable /projects/[slug] link; unknown slug returns 404; gallery and evidence references are accurate |
| P06 | Must | Data integrity | Build rejects malformed IDs, coordinates, duplicate slugs and geometry; records without approved publication excluded; unknown fields visibly unknown |
| P07 | Must | Evidence and attribution | Each published record has source references and evidence state; distinguish project funding, execution and facilitation only where documented; demo records marked unmistakably |
| P08 | Must | Mobile and accessibility | At 360px and desktop, no horizontal overflow; accessible list alternative, visible keyboard focus, readable labels, reduced-motion support, alt text |
| P09 | Must | Basic bilingual UI | Reviewed English/Hausa labels, accessible language toggle; project text stays in its original language if no reviewed translation exists |
| P10 | Should | Road geometry | Render documented LineString; fit bounds on selection; no inferred route; label point-only data |
| P11 | Should | Gallery | Multiple approved images, captions/dates if known, mobile-friendly lightbox, missing image state |
| P12 | Should | URL state | Query parameters for category, status and selected project; invalid parameters safely ignored; links reproduce state |
| P13 | Must | Deployment | Approved standalone Vercel demo opens on external browser; correct map key restrictions; no personal or internal data |

## 6. Non-goals
No production admin, live editing, user accounts, personal-data collection, public uploads, donation/feedback forms, campaign features, voter data, AI assistant, routing engine, analytics trackers, or government domain changes. No invented project attribution, completion status, beneficiary numbers, financial amounts, exact coordinates or photos. A database and authenticated editorial workflow belong to a future release.

## 7. Content rules
A source-provided photo or coordinate is not proof that a named office funded or completed a project. Check names, location, date, rights, and supporting documents separately. Use status labels planned, ongoing, completed, unknown only when supported. Operational status is separate. Include source title and date if known; use approved public links or a description of the public reference. No private attachments in public assets. Strip GPS/EXIF metadata from photos, redact identifying information where needed, secure consent/rights and avoid publishing identifiable children. Project maps show public infrastructure locations, not private residences or sensitive sites. Do not publish any real record until a reviewer approves it. A fictional sample must never appear as a genuine project; if necessary use a separate explicitly fictional demo view, not mixed with real totals.

## 8. Release criteria
All Must requirements pass, approved dataset validated, images reviewed, 360/390/768/1440px layouts inspected, keyboard navigation tested, map failure fallback proven, both languages reviewed (or Hausa clearly marked incomplete and disabled), real map tested on deployed URL, no exposed server secrets or unpublished records, no unresolved high severity issues. Stakeholder acceptance is a demonstration sign-off, not production certification.

## 9. Success measures
Target for usability rehearsal: tester can find a project by category, select location and open detail without assistance; a second tester can browse with map disabled; both can distinguish a documented record from a sample and identify its source. Report observed results rather than inventing completion metrics. No visitor tracking needed for MVP.

## 10. Decisions and unknowns
The revised working title, frontend-first architecture and scope are proposed choices. The Speaker’s official biography confirms the name and constituency; it does not establish attribution for specific projects. The title does not imply endorsement or official launch. Exact project inventory, coordinates, boundaries, image rights, attribution, translations, hosting ownership and billing are not verified. User has indicated some assets were shared elsewhere; none have been supplied for this document. Do not assume official endorsement or government domain authorization.
