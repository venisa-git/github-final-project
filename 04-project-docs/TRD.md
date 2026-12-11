# Technical Requirements Document (TRD): Smart Campus Navigation System

## 1. Document Overview

| Field | Details |
| :--- | :--- |
| **Project Title** | Smart Campus Navigation System |
| **Document Version** | 1.0 |
| **Date** | December 6, 2026 |
| **Target Platform** | Web Application (Responsive Desktop & Mobile Browser) |
| **Source Specification** | [PROJECT.TXT](file:///D:/PROJECT/PROJECT.TXT) |

### 1.1 Objective
To develop a centralized, web-based campus navigation platform that helps students, new faculty members, parents, and visitors efficiently locate campus buildings, classrooms, laboratories, offices, and facilities through an interactive map, structured search, and shortest-path walking directions.

### 1.2 Expected Outcome
A responsive, easy-to-use campus navigation application that eliminates reliance on outdated physical signboards and word-of-mouth directions—reducing wasted time and confusion when navigating an educational institution.

---

## 2. Problem Statement & Target Personas

### 2.1 Core Problems Addressed
Large educational campuses span multiple academic blocks, labs, libraries, administrative offices, hostels, cafeterias, and auditoriums. This system directly resolves five practical pain points:

| Real-World Problem | Technical Solution |
| :--- | :--- |
| New students cannot find classrooms | Instant search across buildings, classrooms, and labs |
| Visitors & parents struggle to find offices | Structured Campus Location Directory with building details |
| Students waste time finding buildings | Shortest-path walking route calculator with distance & ETA |
| People don't know available facilities | Categorized Campus Facility Locator (canteens, libraries, etc.) |
| Campus information is scattered | Centralized, single-source interactive campus map |

### 2.2 Target User Personas
1. **First-Year Students:** Need quick classroom, lab, and cafeteria discovery without prior campus familiarity.
2. **Visitors & Parents:** Need zero-onboarding, login-free directions from entry gates to administrative offices or auditoriums.
3. **New Faculty & Staff:** Need to locate departments, seminar halls, and campus services quickly.
4. **Campus Administrators (Level 2):** Need an interface to add, update, or deactivate buildings, rooms, and pathway connections.

---

## 3. System Scope & Phased Functional Requirements

Development is strictly phased into three tiers to guarantee a working, demonstrable product before adding complexity. **Level 1 must be 100% complete before beginning Level 2 or Level 3.**

### 3.1 Level 1 — Must-Have Features (MVP)

| ID | Feature | Technical Requirement |
| :--- | :--- | :--- |
| **FR-101** | User-Friendly Home Page | Clean entry screen with immediate access to the interactive map, quick-search bar, and "Get Directions" workflow—usable without login or instructions. |
| **FR-102** | Interactive Campus Map | Pan/zoom map powered by Leaflet.js and OpenStreetMap tiles, bounded to the campus coordinates, displaying clickable markers for all campus POIs (Points of Interest). |
| **FR-103** | Search Buildings & Facilities | Real-time client/server search supporting partial text matching on location name, short code/abbreviation (e.g., `CS Lab`), building block, and keywords. |
| **FR-104** | Building & Location Details | Selecting a marker or search result opens a detail card/drawer showing name, category, building/floor info, description, operating hours, and an action button ("Set as Start" / "Set as Destination"). |
| **FR-105** | Start & Destination Selection | Users can select both a starting point (e.g., `Main Gate`) and a destination (e.g., `Computer Science Laboratory`) via dropdown, search, or direct map marker click, plus a one-click swap button. |
| **FR-106** | Walking Route Rendering | Calculates the shortest walkable path over campus walkways (not vehicular roads) and draws a high-contrast polyline on the Leaflet map with clear Start and Destination pins. |
| **FR-107** | Distance & Time Estimation | Displays total walking distance (in meters / kilometers) and estimated walking duration (in minutes) alongside the rendered route. |

### 3.2 Level 2 — Useful Additional Features (Post-MVP)

| ID | Feature | Technical Requirement |
| :--- | :--- | :--- |
| **FR-201** | Category-Based Filtering | Quick filter chips on the map/search panel (`Libraries`, `Labs`, `Canteen`, `Offices`, `Hostels`, `Classrooms`, `Restrooms`). |
| **FR-202** | Frequently Visited Locations | Quick-access pills or ranked list on the home panel highlighting high-traffic POIs (e.g., Main Gate, Central Library, Admin Block), backed by visit/search counts. |
| **FR-203** | Mobile-Responsive Interface | Adaptive layout: collapsible bottom-sheet drawer on mobile viewports (`< 768px`) and side-panel layout on desktop (`>= 768px`). |
| **FR-204** | Student, Visitor & Admin Auth | Optional login for students (saved favorites/recents) and role-protected login (`JWT`) for Campus Admins; visitors retain full guest access to navigation. |
| **FR-205** | Admin Dashboard (CRUD) | Protected admin UI to create, edit, or delete campus locations, update coordinates via map click, and manage pathway graph edges. |

### 3.3 Level 3 — Advanced Features (Optional / Stretch)

| ID | Feature | Technical Requirement |
| :--- | :--- | :--- |
| **FR-301** | Live GPS User Location | Browser Geolocation API (`navigator.geolocation`) to show a live blue dot on the map and snap the user's current position to the nearest walkable campus graph node. |
| **FR-302** | QR-Code Location Pinning | Deep-link URLs (e.g., `/navigate?start=main-gate`) encoded into physical campus QR signboards so scanning automatically sets the user's starting location. |
| **FR-303** | Accessibility-Friendly Routes | Graph edges tagged with `isAccessible: boolean` (ramps, elevators, step-free paths); toggle filters out stairs/inaccessible edges during pathfinding. |
| **FR-304** | Indoor Navigation | Multi-floor overlays or floor-plan graph nodes for large academic complexes. |
| **FR-305** | Voice-Guided Directions | Turn-by-turn text instructions generated from route node bearings, spoken via the Web Speech API (`window.speechSynthesis`). |

---

## 4. System Architecture & Technology Stack

### 4.1 Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | React.js (Vite) | Component modularity, fast development, wide ecosystem |
| **Styling** | Tailwind CSS | Rapid responsive UI development with utility classes |
| **Interactive Map** | Leaflet.js (`react-leaflet`) | Lightweight, open-source, mobile-friendly map rendering |
| **Base Map Tiles** | OpenStreetMap (OSM) | Free, detailed campus footpaths and building footprints |
| **Backend Runtime** | Node.js + Express.js | Lightweight REST API in JavaScript matching frontend stack |
| **Database** | MongoDB (Mongoose) | Flexible JSON-like document storage for POIs and graph nodes |
| **Pathfinding Engine** | Custom JS Graph Engine (Dijkstra / A\*) | Deterministic shortest-path routing over custom campus walkways |
| **Hosting / Deployment** | Vercel (Frontend) + Render (Backend) + MongoDB Atlas | Free-tier friendly, zero-config CI/CD |

> [!TIP]
> **Rapid MVP Option (Static JSON Mode):** During Week 2 (before backend integration in Week 3), the frontend can load campus locations and walkway graph data directly from a local `campusData.json` file and run Dijkstra/A\* client-side. Once the Express + MongoDB API is ready, data fetching switches cleanly to REST calls via an abstracted data service layer.

### 4.2 High-Level Architecture

```mermaid
flowchart LR
    User["User Browser (Desktop / Mobile)"] --> React["React.js + Tailwind UI"]
    React --> Leaflet["Leaflet.js Map Component"]
    Leaflet --> OSM["OpenStreetMap Tile Server"]
    React -->|MVP Fallback| JSON["Local campusData.json"]
    React -->|REST API / HTTPS| API["Node.js + Express.js API"]
    API --> Router["Pathfinding Service (Dijkstra / A*)"]
    API --> Auth["JWT Auth Middleware (Level 2)"]
    API --> DB[("MongoDB Atlas")]
```

---

## 5. Data Model & Database Schema

To support accurate campus walking navigation, the system maintains two core datasets: **Locations (POIs)** and a **Walkable Pathway Graph (Nodes & Edges)**.

### 5.1 Location Schema (`locations` collection)
Represents searchable buildings, labs, classrooms, offices, and facilities.

```json
{
  "_id": "ObjectId",
  "slug": "cs-lab-1",
  "name": "Computer Science Laboratory",
  "shortName": "CS Lab",
  "category": "laboratory",
  "building": "Academic Block B",
  "floor": "2nd Floor, Room B-204",
  "description": "Main undergraduate computing lab with 80 workstations.",
  "timings": "08:30 AM - 06:00 PM",
  "coordinates": {
    "lat": 28.5450,
    "lng": 77.1926
  },
  "nearestNodeId": "node-b-entrance",
  "visitCount": 142,
  "isActive": true,
  "updatedAt": "2026-12-06T12:00:00Z"
}
```

**Allowed `category` enum values:**
`academic`, `laboratory`, `library`, `office`, `canteen`, `hostel`, `auditorium`, `gate`, `sports`, `medical`, `other`

### 5.2 Pathway Graph Schemas (`graph_nodes` & `graph_edges`)
OpenStreetMap roads often miss interior campus shortcuts, courtyards, and footbridges. Therefore, walking routes are computed over a curated campus walkway graph.

**Graph Node (`graph_nodes`):**
```json
{
  "nodeId": "node-main-gate",
  "lat": 28.5432,
  "lng": 77.1901,
  "label": "Main Gate Junction",
  "isIndoor": false
}
```

**Graph Edge (`graph_edges`):**
```json
{
  "edgeId": "edge-001",
  "from": "node-main-gate",
  "to": "node-central-plaza",
  "distanceMeters": 120.5,
  "bidirectional": true,
  "isAccessible": true,
  "surfaceType": "paved"
}
```

### 5.3 User Schema (`users` collection — Level 2)
```json
{
  "_id": "ObjectId",
  "name": "Campus Admin",
  "email": "admin@campus.edu",
  "passwordHash": "<bcrypt_hash>",
  "role": "admin",
  "favorites": ["cs-lab-1", "central-library"],
  "createdAt": "2026-12-06T12:00:00Z"
}
```

---

## 6. Pathfinding & Distance Calculation Specification

### 6.1 Graph Construction
- On server startup (or when graph data is updated via Admin Dashboard), `graph_nodes` and `graph_edges` are loaded into an in-memory adjacency list:
  `Map<nodeId, Array<{ neighborId, weight, isAccessible }>>`
- If `bidirectional: true`, edges are inserted in both directions (`from -> to` and `to -> from`).
- Edge weights default to exact physical path distance in meters (`distanceMeters`), computed via the **Haversine formula** between node coordinates if not manually measured.

### 6.2 Shortest-Path Algorithm (A\* / Dijkstra)
- **Algorithm:** A\* search using Haversine distance to the destination node as the admissible heuristic `h(n)` (reduces to Dijkstra when `h(n) = 0`).
- **Accessibility Filter (Level 3):** When `accessibleOnly=true` is requested, edges with `isAccessible === false` are skipped during traversal.
- **Location-to-Graph Mapping:** Each `Location` links to a `nearestNodeId` (its building entrance). When navigating from Location A to Location B, the router computes the shortest path from `A.nearestNodeId` to `B.nearestNodeId`, optionally prepending A's coordinates and appending B's coordinates for visual continuity.

### 6.3 Walking Time & Distance Formula
- **Total Distance ($D$):** Sum of `distanceMeters` across all traversed edges in the shortest path.
- **Estimated Walking Time ($T$):**
  $$T_{\text{minutes}} = \lceil \frac{D_{\text{meters}}}{v_{\text{walk}}} \rceil$$
  Where average campus walking speed $v_{\text{walk}} = 80 \text{ meters/minute}$ ($\approx 1.33 \text{ m/s}$ or $4.8 \text{ km/h}$), accounting for typical pedestrian pace and minor intersections. Minimum displayed time for distinct locations is `1 min`.

### 6.4 Edge Cases & Error Handling
- **Same Start & Destination:** Return distance `0 m`, time `0 min`, and an informational UI message (`"You are already at your destination"`).
- **Disconnected Graph / Unreachable Node:** Return HTTP `422 Unprocessable Entity` with a clear fallback message (`"No walking path found between these locations"`).
- **Empty / Invalid Location ID:** Return HTTP `404 Not Found`.

---

## 7. REST API Specification

Base URL: `/api/v1`

### 7.1 Public Navigation Endpoints (Level 1)

| Method | Endpoint | Query / Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | — | Health check for Render uptime monitoring |
| `GET` | `/locations` | `?search=&category=` | List active POIs, optionally filtered by search query or category |
| `GET` | `/locations/:id` | — | Fetch full metadata for a single location (increments `visitCount` optionally) |
| `GET` | `/locations/popular` | `?limit=5` | *(Level 2)* Top frequently visited campus locations |
| `GET` | `/route` | `?from=<id>&to=<id>&accessible=false` | Calculate shortest walking route between two locations |

**Sample `GET /api/v1/route?from=main-gate&to=cs-lab-1` Response (`200 OK`):**
```json
{
  "from": {
    "id": "main-gate",
    "name": "Main Gate",
    "coordinates": { "lat": 28.5432, "lng": 77.1901 }
  },
  "to": {
    "id": "cs-lab-1",
    "name": "Computer Science Laboratory",
    "coordinates": { "lat": 28.5450, "lng": 77.1926 }
  },
  "distanceMeters": 340,
  "estimatedMinutes": 5,
  "pathCoordinates": [
    [28.5432, 77.1901],
    [28.5439, 77.1910],
    [28.5446, 77.1921],
    [28.5450, 77.1926]
  ],
  "nodeSequence": ["node-main-gate", "node-central-plaza", "node-b-junction", "node-b-entrance"]
}
```

### 7.2 Auth & Admin Endpoints (Level 2)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a student/user account |
| `POST` | `/auth/login` | Public | Authenticate user/admin and return JWT |
| `POST` | `/admin/locations` | Admin JWT | Create a new campus POI |
| `PUT` | `/admin/locations/:id` | Admin JWT | Update POI details or coordinates |
| `DELETE` | `/admin/locations/:id` | Admin JWT | Soft-delete or deactivate a POI |
| `POST` | `/admin/graph/edges` | Admin JWT | Add/update pathway nodes and edges and reload in-memory graph |

---

## 8. User Flow & UI Components

### 8.1 Core Application Flow (Example: Main Gate to CS Lab)

```mermaid
sequenceDiagram
    actor Student as First-Year Student
    participant UI as React + Leaflet UI
    participant API as Express Route API

    Student->>UI: Opens Smart Campus Navigation
    UI-->>Student: Displays interactive campus map & search bar
    Student->>UI: Searches "Computer Science Laboratory"
    UI-->>Student: Highlights CS Lab marker & shows details card
    Student->>UI: Clicks "Directions" & selects Start: "Main Gate"
    UI->>API: GET /api/v1/route?from=main-gate&to=cs-lab-1
    API-->>UI: Returns pathCoordinates, 340m, ~5 min
    UI-->>Student: Draws walking polyline + displays "340 m · 5 min walk"
```

### 8.2 Primary UI Views
1. **Main Map View (`/`):**
   - Full-viewport Leaflet map canvas (`100vh` / `100vw` on mobile).
   - Floating top search bar with autocomplete dropdown and category filter chips (Level 2).
   - Route Planner Panel (Start input, Destination input, Swap button, Distance/Time summary banner).
   - Slide-over / Bottom-sheet Location Detail Drawer (Building info, floor/room, hours, "Navigate Here" CTA).
2. **Location Directory View (`/directory` — optional or tab):**
   - Browseable, category-grouped list of all campus facilities for visitors who prefer browsing over map panning.
3. **Admin Dashboard (`/admin` — Level 2):**
   - Protected table of POIs, interactive map picker for setting `lat`/`lng`, and form to manage walkway nodes/edges.

---

## 9. Non-Functional Requirements (NFRs)

| Category | Requirement |
| :--- | :--- |
| **Usability** | A first-time visitor with zero prior training must be able to find a building and generate a route within 3 clicks/taps and under 30 seconds. |
| **Performance** | Search filtering must respond in `< 100 ms`; shortest-path calculation for a campus graph of ~500 nodes must complete in `< 50 ms`; initial page load `< 2.5 s` on 4G mobile. |
| **Responsiveness** | Full usability on viewports from `360px` (mobile) to `1920px` (desktop) without horizontal scrolling or overlapping controls. |
| **Reliability** | If the backend API is cold-starting (e.g., Render free tier sleep) or unreachable, the frontend should gracefully display a loading indicator or fall back to cached/bundled JSON data for read-only navigation. |
| **Security** | Admin routes protected via JWT + `bcrypt` password hashing; request payloads validated (e.g., `zod` or `express-validator`); CORS restricted to deployed frontend domain. |
| **Maintainability** | Campus data separated cleanly from UI logic so updating coordinates or adding a new building requires no code changes to map rendering or pathfinding. |

---

## 10. Data Collection, Testing & Validation Strategy

### 10.1 Pre-Development Field Research (Week 1)
To ensure real-world utility rather than a generic map demo:
- Interview **5–10 first-year students** and campus visitors to identify the top confusing locations.
- Catalog **15–30 high-priority campus POIs** (gates, academic blocks, labs, library, admin offices, hostels, canteens).
- Walk and record **actual pedestrian paths** (coordinates at walkway junctions, gates, and building entrances) using GPS/OSM tools.

### 10.2 Testing Plan
- **Unit Tests:** Verify Haversine distance math, Dijkstra/A\* shortest-path selection across multi-branch test graphs, inaccessible-edge exclusion, and disconnected-graph handling.
- **Integration Tests:** Verify API status codes, query filtering (`?search=`, `?category=`), route endpoint JSON schema, and Admin CRUD auth guards.
- **User Acceptance Testing (UAT):** Conduct live hallway/campus testing with at least 3 individuals unfamiliar with the campus, measuring task completion rate and route accuracy.

---

## 11. 4-Week Implementation Roadmap & Deployment

### 11.1 Development Schedule

| Week | Milestone | Key Deliverables |
| :--- | :--- | :--- |
| **Week 1** | Research, Data & UI Design | Campus interviews, 15–30 POI list, walkway graph coordinates JSON, UI wireframes, Git repo + project setup |
| **Week 2** | Interactive Map & Search (Frontend MVP) | React + Tailwind + Leaflet.js map rendering, POI markers, real-time search, Location Details drawer (backed by JSON) |
| **Week 3** | Routing Engine & Backend | Node.js + Express + MongoDB setup, Dijkstra/A\* route API, connect React UI to live API, render polylines + distance/ETA |
| **Week 4** | Polish, Testing & Deployment | Bug fixes, mobile responsiveness pass, UAT with unfamiliar users, deploy Frontend (Vercel) + Backend (Render) + DB (MongoDB Atlas), finalize documentation |

### 11.2 Deployment Architecture
- **Frontend:** Deployed on **Vercel** with `VITE_API_BASE_URL` environment variable pointing to Render.
- **Backend:** Deployed on **Render** (Web Service) with `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGIN` configured in environment variables.
- **Database:** **MongoDB Atlas** (M0 Free Tier) seeded via a reproducible `seed.js` script.

---

## 12. Locked Scope Decisions (Task 1 Complete)

Confirmed technical scope parameters:

1. **Campus Selection:**
   - [x] **Own college campus** *(Locked — single-campus schema; `campusId` not required for V1)*
   - [ ] Any college campus (demo dataset)
   - [ ] Multi-campus architecture
2. **Available Timeline:**
   - [x] **2 days** *(Locked — Rapid Level 1 MVP via static `campusData.json` + client-side Dijkstra/A\* routing deployed to Vercel; Node.js/Express/MongoDB API & Level 2/3 deferred to post-MVP)*
   - [ ] 2 weeks
   - [ ] 1 month
   - [ ] 2–3 months
3. **Target Deliverable:**
   - [x] **Web application** *(Locked — React.js + Tailwind CSS + Leaflet.js + OpenStreetMap)*
   - [ ] Mobile application (React Native / Flutter)
   - [ ] Both Web and Mobile
