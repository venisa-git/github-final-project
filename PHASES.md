# Project Implementation Phases: Smart Campus Navigation System

## 1. Execution Strategy

This document breaks down the **Smart Campus Navigation System** into concrete, sequential build phases with clear tasks, deliverables, and exit criteria.

- **Core Rule:** Complete **Phases 1–4 (Level 1 MVP)** end-to-end before starting **Phase 5 (Level 2)** or **Phase 6 (Level 3)**. Avoid starting with indoor GPS, AI chatbots, or real-time tracking.
- **Companion Docs:** [PROJECT.TXT](file:///D:/PROJECT/PROJECT.TXT) · [PRD.md](file:///D:/PROJECT/PRD.md) · [TRD.md](file:///D:/PROJECT/TRD.md) · [ARCHITECTURE.md](file:///D:/PROJECT/ARCHITECTURE.md)

```mermaid
flowchart LR
    P1["Phase 1 (Wk 1): Research, Data & Design"] --> P2["Phase 2 (Wk 2): Map, Search & Details"]
    P2 --> P3["Phase 3 (Wk 3): Pathfinding & Backend"]
    P3 --> P4["Phase 4 (Wk 4): Testing & Deployment"]
    P4 -.->|If time permits| P5["Phase 5: Level 2 Enhancements"]
    P5 -.->|Optional stretch| P6["Phase 6: Level 3 Advanced"]
```

---

## 2. Core MVP Phases (Weeks 1–4)

### Phase 1 (Week 1): Campus Research, Data Collection & UI Design
**Goal:** Validate real user pain points, collect accurate campus coordinates and walking paths, and prepare the technical foundation.

- **Tasks:**
  1. **Lock Open Scope Decisions (DONE):** Confirmed **Own college campus**, **2 days** timeline (rapid Level 1 MVP with `campusData.json` + client-side Dijkstra/A\*), and **Web application** (React + Tailwind + Leaflet).
  2. **Field Research:**
     - Interview **5–10 first-year students** on confusing rooms, labs, and blocks.
     - Interview **visitors/parents** about navigation struggles from entry gates.
  3. **Campus Data Collection:**
     - Identify **15–30 important campus locations** (gates, academic blocks, CS Lab, library, admin offices, hostels, canteens, auditorium).
     - Walk and record coordinates (`lat`, `lng`) for each POI and its entrance node.
     - Map actual **pedestrian walkway segments** (nodes at junctions + edges between them) into a structured `campusData.json`.
  4. **UI/UX Wireframing:** Sketch the Home Map View, Search Bar, Location Detail Drawer, and Route Planner Panel (Start, Destination, Distance/ETA banner).
  5. **Workspace Initialization:** Set up Git repository, `client/` (React + Vite + Tailwind CSS + `react-leaflet`), and `server/` (Node.js + Express.js) skeletons.
- **Deliverables:** Validated `campusData.json` (15–30 POIs + walkway graph), UI wireframes, initialized monorepo.
- **Exit Gate:** Every POI has verified coordinates and connects cleanly to at least one walkway graph node (no isolated nodes).

---

### Phase 2 (Week 2): Interactive Map, Search & Location Details (Frontend MVP)
**Goal:** Deliver a working interactive campus map with instant search and location details powered initially by `campusData.json`.

- **Tasks:**
  1. **Interactive Campus Map (`CampusMap.jsx`):**
     - Integrate Leaflet.js with OpenStreetMap tiles.
     - Center map on campus coordinates and lock `maxBounds` to the campus perimeter.
     - Render clickable POI markers for all 15–30 locations.
  2. **Search Buildings & Facilities (`SearchBar.jsx`):**
     - Implement real-time filtering across location `name`, `shortName` (e.g., `CS Lab`), `building`, and `description`.
     - Highlight and pan/fly to the selected marker on result click.
  3. **Location Details Drawer (`LocationDrawer.jsx`):**
     - Show name, category, building/floor info, timings, and description.
     - Include `"Set as Start"` and `"Set as Destination"` action buttons.
  4. **Start & Destination Selection UI (`RoutePlanner.jsx`):**
     - Add Start and Destination dropdown/autocomplete inputs plus a one-click swap button.
- **Deliverables:** Interactive React + Tailwind + Leaflet frontend running locally with static JSON data.
- **Exit Gate:** A user can open the home page, search for `"Computer Science Laboratory"`, view its details, and select `"Main Gate"` as Start and `"CS Lab"` as Destination.

---

### Phase 3 (Week 3): Route Calculation Engine & Backend Integration
**Goal:** Compute shortest walking routes over the campus pathway graph, persist data in MongoDB, and render routes with distance & walking time in the UI.

- **Tasks:**
  1. **Pathfinding Engine (`pathfindingService.js`):**
     - Implement Haversine distance helper and **Dijkstra / A\*** shortest-path algorithm over the `GraphNode` / `GraphEdge` adjacency list.
     - Compute total `distanceMeters` and walking time (`Math.ceil(distanceMeters / 80)` minutes at `80 m/min`).
     - Handle edge cases: same start/destination, invalid location IDs, and disconnected nodes.
  2. **Backend & Database Setup:**
     - Configure MongoDB Atlas and Mongoose models (`Location`, `GraphNode`, `GraphEdge`).
     - Write `seedCampus.js` to populate MongoDB from `campusData.json`.
     - Implement REST endpoints: `GET /api/v1/health`, `GET /api/v1/locations`, `GET /api/v1/locations/:id`, and `GET /api/v1/route`.
     - Load walkway graph into `graphCacheService` on server boot.
  3. **Frontend-Backend Integration & Route Display:**
     - Connect `locationService` and `routingService` to the Express API (retaining `campusData.json` fallback if the API is unreachable).
     - Draw high-contrast walking route polyline (`RoutePolyline.jsx`) with Start/End pins and auto-fit map bounds.
     - Display approximate walking distance and estimated time in the Route Planner banner.
- **Deliverables:** Live Express + MongoDB API, tested A\*/Dijkstra pathfinder, end-to-end walking route display in the UI.
- **Exit Gate:** Selecting `Main Gate` -> `Computer Science Laboratory` returns a valid campus pathway route, renders the polyline on Leaflet, and shows accurate distance and walking time.

---

### Phase 4 (Week 4): Testing, Polish, Deployment & Documentation
**Goal:** Verify usability with real unfamiliar users, polish mobile/desktop responsiveness, and deploy live for demonstration.

- **Tasks:**
  1. **Automated & Functional Testing:**
     - Unit test pathfinding logic (shortest path selection, multi-branch graphs, same-node & unreachable-node errors).
     - Integration test API endpoints (`/locations`, `/route`) and error status codes.
  2. **User Acceptance Testing (UAT):**
     - Test the app with **at least 3 people unfamiliar with the campus** (e.g., asking them to navigate from Main Gate to CS Lab without verbal hints).
     - Fix confusing labels, missing shortcuts, or map zoom issues uncovered during UAT.
  3. **UI Polish & Responsiveness:**
     - Ensure clean layout across desktop and mobile viewports (no clipped drawers or overlapping controls).
     - Add graceful loading states (especially for Render free-tier cold starts).
  4. **Production Deployment:**
     - Deploy Express API to **Render** with `MONGODB_URI` and `CORS_ORIGIN`.
     - Deploy React frontend to **Vercel** with `VITE_API_BASE_URL`.
     - Verify live end-to-end navigation on both desktop and mobile browsers.
  5. **Demo & Documentation:**
     - Finalize `README.md`, setup instructions, and a 3-minute live demo script (Main Gate -> CS Lab).
- **Deliverables:** Live deployed URLs (Vercel + Render), UAT feedback fixes, demo-ready Level 1 MVP.
- **Exit Gate:** All Level 1 MVP acceptance criteria in [PRD.md](file:///D:/PROJECT/PRD.md) pass on the deployed production URL.

---

## 3. Post-MVP Expansion Phases (Conditional on Timeline)

### Phase 5 (Level 2): Useful Additional Features
*Start only after Phase 4 is deployed and stable.*

- **5.1 Category-Based Search & Frequently Visited Shortcuts:**
  - Add category filter chips (`Library`, `Labs`, `Canteen`, `Offices`, `Hostels`).
  - Track `visitCount` or popular flags and surface top 5 frequently visited locations.
- **5.2 Mobile-Responsive Drawer Polish:**
  - Implement touch-friendly swipeable/collapsible bottom sheet for mobile outdoor walking.
- **5.3 Student/Visitor Auth & Admin Dashboard:**
  - Add JWT authentication (`User` model with `student` and `admin` roles) while keeping guest visitor access unrestricted.
  - Build `/admin` dashboard to create/edit/delete locations, pick coordinates via map click, and manage `GraphEdge` connections with synchronous `graphCacheService.reloadGraph()`.

---

### Phase 6 (Level 3): Advanced Features (Optional Stretch)
*Include only for 2–3 month timelines or post-submission enhancements.*

- **6.1 QR-Code Location Identification:** Support `?start=<slug>` URL deep links and printable QR codes for campus signboards.
- **6.2 Live GPS User Location:** Use `navigator.geolocation` + `findNearestNode(lat, lng)` to snap the user's real-time position onto the campus graph.
- **6.3 Accessibility-Friendly Routes:** Add `accessibleOnly=true` query option filtering out stairs/inaccessible edges (`isAccessible: false`).
- **6.4 Indoor Navigation:** Add `floor` attribute and multi-floor indoor graph nodes/overlays for large academic blocks.
- **6.5 Voice-Guided Directions:** Convert route node bearings into turn-by-turn text prompts spoken via the browser Web Speech API (`window.speechSynthesis`).

---

## 4. Adapting Phases to Your Available Time (Locked: 2 Days)

| Available Time | Recommended Phase Scope | Backend Approach |
| :--- | :--- | :--- |
| **2 Days** *(Locked)* | **Day 1:** Phase 1 (fast campus POI/path collection + UI setup) + Phase 2 (Leaflet map, search, location details) · **Day 2:** Client-side Phase 3 (Dijkstra/A\* route, polyline, distance/ETA) + Phase 4 (testing, polish, Vercel deploy) | Static `campusData.json` + client-side Dijkstra/A\* (defer Express & MongoDB to post-MVP) |
| **2 Weeks** | Phase 1 (Days 1–3) + Phase 2 (Days 4–8) + Client-side Phase 3 (Days 9–11) + Phase 4 Deploy (Days 12–14) | Static `campusData.json` + client-side Dijkstra/A\* (defer Express & MongoDB) |
| **1 Month** | Full **Phases 1–4** (Level 1 MVP) + **Phase 5.1 & 5.2** (Category search, popular spots, mobile polish) | Full React + Express + MongoDB stack (Vercel + Render) |
| **2–3 Months** | **Phases 1–5** (Full Level 1 + Admin Dashboard + Auth) + selected **Phase 6** items (QR codes, Live GPS, Accessibility routes) | Full stack + Admin CRUD + Level 3 extensions |
