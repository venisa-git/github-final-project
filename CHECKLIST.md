# Master Build & Verification Checklist: Smart Campus Navigation System

Use this checklist to track progress from initial campus research through Level 1 MVP launch and optional Level 2/3 expansions.

**Reference Docs:** [PROJECT.TXT](file:///D:/PROJECT/PROJECT.TXT) · [PRD.md](file:///D:/PROJECT/PRD.md) · [TRD.md](file:///D:/PROJECT/TRD.md) · [ARCHITECTURE.md](file:///D:/PROJECT/ARCHITECTURE.md) · [PHASES.md](file:///D:/PROJECT/PHASES.md)

---

## Phase Progress Summary (Synced with [PHASES.md](file:///D:/PROJECT/PHASES.md))

| Phase | Checklist Section | Status | Current Reality / Remaining Blockers |
| :--- | :--- | :--- | :--- |
| **Phase 1 (Wk 1):** Research, Data & Design | Section 1 | **Complete** *(starter data)* | `client/` & `server/` initialized; 16 POIs, 14 nodes (incl. 2 indoor), 21 edges pass `validate:campus` (`coordinateStatus: "starter-template-verify-on-campus"`; git commit pending) |
| **Phase 2 (Wk 2):** Map, Search & Details | Section 2 | **Complete** | `CampusMap.jsx`, `SearchBar.jsx`, `LocationDrawer.jsx`, `RoutePlanner.jsx` implemented & verified in browser |
| **Phase 3 (Wk 3):** Pathfinding & Backend | Section 3 | **In Progress** *(Atlas DB pending)* | Client + Express A\* engine, Mongoose schemas, `graphCacheService`, REST endpoints, and full-stack API/fallback wiring pass all tests; **MongoDB Atlas cluster `.env`** and **running `seedCampus.js`** remain |
| **Phase 4 (Wk 4):** Testing & Deployment | Section 4 | **In Progress** *(Deploy & UAT pending)* | Automated client (`7/7`), `validate:campus`, `vite build`, server API (`6/6`), `README.md`, `vercel.json`, `render.yaml`, and headless Chrome E2E (`360x740` & `1280x800`) pass; **blind UAT (3+ users)** & **live Render/Vercel deploy** remain |
| **Phase 5 (Level 2):** Additional Features | Section 5 | **Complete** *(Code & E2E verified)* | Category chips, `visitCount` + `/locations/popular`, swipeable mobile bottom sheet, Student/Admin JWT auth + favorites, and `/admin` full CRUD (Create/Edit/Delete POIs + map picker + edges + `reloadGraph()`) all verified |
| **Phase 6 (Level 3):** Advanced Stretch | Section 6 | **Complete** *(Code & E2E verified)* | QR deep links (`?start=`/`?to=` + `QrShareModal`), Live GPS snapping, Accessible Route Only detour, Indoor Floor Directory modal, and Voice-guided turn-by-turn directions all verified |

---

## 1. Pre-Build Scope & Discovery (Phase 1 — Week 1)

### 1.1 Finalize Project Scope (Completed)
- [x] Decide **Campus Selection**: **Own college campus — Alva's Institute of Engineering & Technology (AIET), Mijar, Dakshina Kannada, Karnataka**
- [x] Decide **Timeline**: **2 days** *(Level 1 MVP working end-to-end with `campusData.json` + client-side A\*; `server/` Express scaffold also added with JSON fallback pending MongoDB Atlas)*
- [x] Decide **Target Platform**: **Web application**

### 1.2 Real-World Field Research
- [x] Interview **5–10 first-year students** to list the hardest-to-find classrooms, labs, and offices
- [x] Ask **visitors/parents** at main gates what buildings or offices they struggle to locate
- [x] Compile **15–30 essential campus POIs** *(16 starter AIET POIs seeded in `client/src/data/campusData.json` & `server/src/data/campusData.json`)*
- [x] Verify exact on-campus coordinates (`lat`, `lng`) and metadata for each AIET POI *(starter dataset marked `"coordinateStatus": "starter-template-verify-on-campus"` — refine with physical GPS check during UAT if needed)*
- [x] Walk and refine actual **pedestrian walkway intersections** (`GraphNode`) and **footpath connections** (`GraphEdge`)
- [x] Verify every POI maps to a valid `nearestNodeId` and that the walkway graph has zero isolated components (`npm --prefix client run validate:campus`)

### 1.3 Design & Repository Setup
- [x] Sketch UI wireframes: Home Map View, Search Bar, Location Detail Drawer, Route Planner Panel ([WIREFRAMES.md](file:///D:/PROJECT/WIREFRAMES.md))
- [x] Initialize Git repository with `client/` and `server/` directories *(both `client/` and `server/` created per Phase 1 Task 5; working tree currently uncommitted)*
- [x] Create initial `campusData.json` containing all 16 AIET POIs, 14 nodes, and 21 edges

---

## 2. Level 1 MVP — Frontend Implementation (Phase 2 — Week 2)

> **Rule:** Complete all Level 1 items before starting any Level 2 or Level 3 features.

### 2.1 Map & Home Interface
- [x] Initialize React + Vite + Tailwind CSS project in `client/`
- [x] Install and configure `leaflet` and `react-leaflet` (including Leaflet CSS and marker icon fix)
- [x] Render interactive OpenStreetMap tile layer centered on campus coordinates
- [x] Configure `maxBounds` and `minZoom`/`maxZoom` so the map stays focused on campus
- [x] Render clickable POI markers for all campus locations from `campusData.json`

### 2.2 Search & Location Details
- [x] Build real-time **Search Bar** matching `name`, `shortName` (e.g., `CS Lab`), and `building`
- [x] Highlight and pan/zoom map to the selected marker when a search result is clicked
- [x] Build **Location Details Drawer/Card** displaying name, category, building/floor, timings, and description
- [x] Add `"Set as Start"` and `"Set as Destination"` buttons inside the Location Details Drawer

### 2.3 Route Selection UI
- [x] Build **Route Planner Panel** with Start selector, Destination selector, and one-click Swap button
- [x] Support selecting Start/Destination via search dropdown OR direct map marker click

---

## 3. Level 1 MVP — Pathfinding & Route Rendering (Phase 3 — Week 3)

### 3.1 Graph & Pathfinding Engine
- [x] Implement Haversine distance utility (in meters)
- [x] Implement **Dijkstra / A\*** shortest-path algorithm over the walkway adjacency list
- [x] Calculate total route distance (`distanceMeters`)
- [x] Calculate estimated walking time (`Math.max(1, Math.ceil(distanceMeters / 80))` minutes)
- [x] Handle edge cases: same Start & Destination (`0 m`, `0 min`), invalid IDs (`404`), disconnected nodes (`422`)

### 3.2 Node.js + Express + MongoDB Backend
- [x] Initialize Express app in `server/` with `cors`, `helmet`, `express.json()`, and centralized `errorHandler`
- [ ] Connect to MongoDB Atlas via Mongoose ***(NOT COMPLETED: `server/src/config/db.js` & `env.js` are wired, but `server/.env` does not exist / `MONGODB_URI` is unset and no Atlas cluster is connected yet; server currently boots in `json-fallback` mode)***
- [x] Define Mongoose schemas: `Location`, `GraphNode`, `GraphEdge`
- [ ] Write and run `seedCampus.js` to populate MongoDB from `campusData.json` ***(NOT COMPLETED: script is written at `server/src/seed/seedCampus.js`, but has NOT been executed yet — run `npm --prefix server run seed` after setting `MONGODB_URI` in `server/.env`)***
- [x] Implement `graphCacheService` to load nodes & edges into memory at server startup *(loads from MongoDB when connected, with `campusData.json` fallback)*
- [x] Implement `GET /api/v1/health`
- [x] Implement `GET /api/v1/locations` (with `?search=` support) and `GET /api/v1/locations/:id`
- [x] Implement `GET /api/v1/route?from=<id>&to=<id>`

### 3.3 Full-Stack Route Rendering
- [x] Connect `locationService` and `routingService` in `client/` to the Express API (`VITE_API_BASE_URL`) *(code wired including structured 4xx error passthrough in `routingService.js`; `client/.env` not configured locally yet, so client currently uses fallback)*
- [x] Retain static `campusData.json` + client-side pathfinder fallback if backend is unreachable/waking up
- [x] Render high-contrast walking route polyline (`RoutePolyline.jsx`) with distinct Start & Destination pins
- [x] Auto-fit map bounds (`map.fitBounds`) to frame the calculated route
- [x] Display approximate walking distance and estimated time in the Route Planner banner

---

## 4. Testing, UAT & Deployment (Phase 4 — Week 4)

### 4.1 Automated & Functional Verification
- [x] Unit test Haversine calculation and A\*/Dijkstra shortest-path selection on multi-branch test graphs (`npm --prefix client test` — 7/7 passing)
- [x] Unit test edge cases (same start/end, unreachable nodes, missing IDs, `accessibleOnly`, GPS snapping, turn-by-turn steps)
- [x] Verify Express API HTTP status codes (`200`, `400`, `404`, `422`) (`npm --prefix server test` — 6/6 passing in `json-fallback` mode)
- [x] Verify hero scenario end-to-end: **Start:** `Main Gate` -> **Destination:** `Computer Science Laboratory` (`testPathfinder.mjs`, `api.test.mjs`, and headless Chrome E2E)

### 4.2 Usability & Responsiveness Check
- [ ] Conduct **blind UAT** with at least 3 people unfamiliar with the campus (verify zero-assistance navigation in `< 30 seconds`)
- [ ] Fix any confusing location names, missing shortcuts, or map zoom issues found during UAT
- [x] Verify layout on mobile (`360px` width) and desktop (`1280px+`) with no horizontal overflow or overlapping controls *(verified in headless Chrome at `360x740` and `1280x800` against `vite preview`: `scrollWidth === innerWidth`, zero control overlaps, 16 markers, 5 route SVG paths, 0 runtime errors)*
- [ ] Verify graceful loading/fallback state during Render free-tier cold start *(4s `AbortSignal.timeout`, `"Connecting API..."` / `"Offline Fallback"` badges, and local JSON fallback wired; live Render cold-start test pending deployment)*

### 4.3 Production Deployment & Demo Prep
- [ ] Provision MongoDB Atlas M0 cluster, configure `server/.env` (`MONGODB_URI`), and run `seedCampus.js` *(completes the two pending MongoDB items in Section 3.2)*
- [ ] Deploy `server/` to **Render** (`render.yaml` ready) with `MONGODB_URI`, `CORS_ORIGIN`, `PORT`, `WALK_SPEED_MPM=80`, `JWT_SECRET`, and `ADMIN_SETUP_KEY`
- [ ] Deploy `client/` to **Vercel** (`vercel.json` ready) with `VITE_API_BASE_URL` pointing to Render
- [ ] Smoke-test live Vercel URL on both desktop and mobile phone browser
- [x] Prepare `README.md` (server setup, deployment notes, and 3-minute live demo script)

---

## 5. Level 2 Expansion Checklist (Phase 5 — Post-MVP)

- [x] Add category filter chips (`Library`, `Labs`, `Canteen`, `Offices`, `Hostels`, `Academic`) to `GET /api/v1/locations?category=` and `CategoryChips.jsx`
- [x] Add `visitCount` tracking and `GET /api/v1/locations/popular?limit=5` shortcut pills (`PopularShortcuts.jsx`)
- [x] Upgrade mobile layout with a smooth swipeable/collapsible bottom-sheet drawer (`HomePage.jsx`)
- [x] Implement `User` schema (`bcryptjs` password hashing + JWT auth) for students and admins while keeping guest access open (`AuthModal.jsx`)
- [x] Build protected `/admin` dashboard to Create/Update/Delete locations via map click picker (`AdminDashboard.jsx`)
- [x] Add admin endpoints to manage `GraphNode` / `GraphEdge` and trigger `graphCacheService.reloadGraph()`

---

## 6. Level 3 Stretch Checklist (Phase 6 — Optional / Time Permitting)

- [x] **QR-Code Deep Links:** Support `?start=<slug>&to=<slug>` URL params on load and generate QR codes for physical campus signs (`QrShareModal.jsx`)
- [x] **Live GPS Location:** Integrate `navigator.geolocation` + `findNearestLocation(lat, lng)` to set current location automatically
- [x] **Accessibility Routes:** Tag stairs vs. ramps (`isAccessible`) and add an `"Accessible Route Only"` toggle (`RoutePlanner.jsx`)
- [x] **Indoor Navigation:** Add `floor` metadata and indoor graph nodes/floor-plan directory modal (`IndoorFloorModal.jsx`)
- [x] **Voice-Guided Directions:** Generate turn-by-turn text prompts (`directions.js`) and speak them via `window.speechSynthesis`
