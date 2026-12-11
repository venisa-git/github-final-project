# System Architecture Document: Smart Campus Navigation System

## 1. Architectural Overview

| Attribute | Specification |
| :--- | :--- |
| **System Name** | Smart Campus Navigation System |
| **Architecture Style** | Decoupled Client-Server SPA + REST API + In-Memory Graph Routing Engine |
| **Document Version** | 1.0 |
| **Date** | December 6, 2026 |
| **Companion Docs** | [PROJECT.TXT](file:///D:/PROJECT/PROJECT.TXT) · [PRD.md](file:///D:/PROJECT/PRD.md) · [TRD.md](file:///D:/PROJECT/TRD.md) |

### 1.1 Architectural Goals & Principles
1. **Pedestrian-First Wayfinding:** Standard map routing engines optimize for vehicular roads and miss campus courtyards, footbridges, and building entrances. The architecture separates **visual map tiles** (OpenStreetMap via Leaflet.js) from **navigable campus geometry** (a custom walkable node-edge graph).
2. **Progressive Backend Adoption (JSON-First -> Full Stack):** The frontend communicates with a unified data/routing service interface. In Week 2 (or a 2-week sprint), this interface reads from a static `campusData.json` bundle and computes paths client-side. In Week 3+, it switches seamlessly to the Node.js/Express + MongoDB API without UI rewrites.
3. **Zero-Friction Public Access:** Read-only navigation (map, search, location details, walking routes) requires no authentication; auth boundaries apply only to Level 2 personalization and Admin CRUD operations.
4. **Low-Latency Routing:** Campus pathway graphs (typically 50–500 nodes) are cached in an in-memory adjacency list on the server so shortest-path queries execute in single-digit milliseconds without repeated database traversals.

---

## 2. System Context & Container Architecture

### 2.1 High-Level System Context

```mermaid
flowchart TB
    Visitor["Students, Visitors & New Faculty"]
    Admin["Campus Administrator (Level 2)"]

    subgraph ClientTier["Frontend Tier (Vercel)"]
        SPA["React.js + Tailwind CSS SPA"]
        MapLib["Leaflet.js Map Engine"]
        Fallback["Static campusData.json + Client Router (MVP Fallback)"]
    end

    subgraph External["External Services"]
        OSM["OpenStreetMap Tile Servers"]
    end

    subgraph ServerTier["Backend Tier (Render)"]
        API["Node.js + Express.js REST API"]
        GraphEngine["In-Memory Graph & Pathfinding Engine (Dijkstra / A*)"]
    end

    subgraph DataTier["Persistence Tier"]
        Mongo[("MongoDB Atlas")]
    end

    Visitor --> SPA
    Admin --> SPA
    SPA --> MapLib
    MapLib -->|HTTPS Tile Requests| OSM
    SPA -.->|Offline / MVP Mode| Fallback
    SPA -->|HTTPS / JSON REST| API
    API --> GraphEngine
    API --> Mongo
    GraphEngine -->|Boot & Cache Refresh| Mongo
```

---

## 3. Frontend Architecture (React.js + Tailwind CSS + Leaflet.js)

### 3.1 Proposed Directory Structure
```text
client/
├── public/
├── src/
│   ├── assets/
│   ├── data/
│   │   └── campusData.json          # MVP static POIs + walkway graph fallback
│   ├── components/
│   │   ├── map/
│   │   │   ├── CampusMap.jsx        # Leaflet MapContainer, OSM TileLayer, bounds
│   │   │   ├── LocationMarkers.jsx  # Category-styled pins + active highlight
│   │   │   └── RoutePolyline.jsx    # Walking path polyline + start/end markers
│   │   ├── navigation/
│   │   │   ├── SearchBar.jsx        # Instant search + autocomplete dropdown
│   │   │   ├── CategoryChips.jsx    # Level 2 category filters
│   │   │   ├── RoutePlanner.jsx     # Start/Destination selectors, swap, distance/ETA
│   │   │   └── LocationDrawer.jsx   # Building/room details + "Navigate Here" CTA
│   │   ├── admin/                   # Level 2 protected admin views
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── LocationFormModal.jsx
│   │   └── common/
│   │       ├── Header.jsx
│   │       └── Loader.jsx
│   ├── services/
│   │   ├── apiClient.js             # Fetch/Axios wrapper with timeout & fallback
│   │   ├── locationService.js       # POI fetch & client search fallback
│   │   └── routingService.js        # Calls /api/v1/route or local Dijkstra/A*
│   ├── utils/
│   │   └── pathfinder.js            # Shared Haversine + A*/Dijkstra logic (MVP mode)
│   ├── context/
│   │   └── NavigationContext.jsx    # Selected start, destination, active POI, route state
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── DirectoryPage.jsx
│   │   └── AdminPage.jsx
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── tailwind.config.js
```

### 3.2 Component Responsibilities & State Flow
- **`NavigationContext`:** Single source of truth for `locations[]`, `selectedLocation`, `startLocation`, `destinationLocation`, `activeRoute` (`pathCoordinates`, `distanceMeters`, `estimatedMinutes`), `selectedCategory`, and `isLoadingRoute`.
- **`CampusMap`:** Renders the `react-leaflet` `MapContainer` locked to `maxBounds` around the campus perimeter so users cannot pan into unrelated cities. Auto-fits bounds (`map.fitBounds`) whenever a new route polyline is drawn.
- **`RoutePlanner` & `LocationDrawer`:** Responsive overlay components—anchored as a left side panel on desktop (`md:` and up) and a collapsible bottom sheet on mobile viewports (`< 768px`).
- **Deep-Linking Support (Level 3 Ready):** `HomePage` inspects URL query parameters (`?start=<slug>&to=<slug>`) on mount to support QR-code scans and shareable route links.

---

## 4. Backend Architecture (Node.js + Express.js)

### 4.1 Proposed Directory Structure
```text
server/
├── src/
│   ├── config/
│   │   ├── db.js                    # MongoDB connection setup
│   │   └── env.js                   # Validated environment configuration
│   ├── models/
│   │   ├── Location.js              # Mongoose schema for campus POIs
│   │   ├── GraphNode.js             # Mongoose schema for walkway intersections
│   │   ├── GraphEdge.js             # Mongoose schema for walkable segments
│   │   └── User.js                  # Mongoose schema for Student/Admin auth (Level 2)
│   ├── services/
│   │   ├── graphCacheService.js     # Builds & caches in-memory adjacency list
│   │   ├── pathfindingService.js    # Dijkstra / A* + Haversine + ETA calculation
│   │   └── locationService.js       # Search, category filtering, popularity counters
│   ├── controllers/
│   │   ├── locationController.js
│   │   ├── routeController.js
│   │   ├── authController.js        # Level 2
│   │   └── adminController.js       # Level 2
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification + role guard ('admin')
│   │   ├── validateRequest.js       # Input validation
│   │   └── errorHandler.js          # Centralized JSON error responses
│   ├── routes/
│   │   ├── locationRoutes.js
│   │   ├── routeRoutes.js
│   │   ├── authRoutes.js
│   │   └── adminRoutes.js
│   ├── seed/
│   │   └── seedCampus.js            # Idempotent seeding script from campusData.json
│   └── app.js                       # Express app initialization & middleware chain
├── server.js                        # HTTP server boot + graph cache warm-up
└── package.json
```

### 4.2 Middleware & Request Pipeline
1. **Security & Transport:** `helmet`, `cors` (restricted to Vercel frontend origin), and `express.json()`.
2. **Public Routes (`/api/v1/locations`, `/api/v1/route`):** Bypass auth middleware for instant guest/visitor access.
3. **Protected Admin Routes (`/api/v1/admin/*`):** Pass through `verifyJWT` -> `requireRole('admin')` -> `validateRequest` -> Controller.
4. **Error Handling:** All async errors propagate to `errorHandler`, returning structured `{ error: { code, message } }` payloads.

---

## 5. Pathfinding & Graph Engine Architecture

### 5.1 Spatial Data Modeling
Because campus walkways do not always align with public OpenStreetMap roads, navigation relies on a lightweight topological graph:
- **`GraphNode`:** Placed at walkway junctions, campus gates, staircases/ramps, and building entrances.
- **`GraphEdge`:** Connects two `GraphNode` records along straight or segmented footpath lines, carrying `distanceMeters`, `bidirectional`, and `isAccessible` attributes.
- **`Location` (POI):** Stores human-readable metadata (`name`, `building`, `floor`, `category`) and maps to the graph via `nearestNodeId`.

### 5.2 Graph Execution Pipeline
1. **Warm-Up:** On server start, `graphCacheService.loadGraph()` reads all `GraphNode` and `GraphEdge` documents from MongoDB and constructs:
   - `nodesMap: Map<string, { lat, lng, isIndoor }>`
   - `adjacencyList: Map<string, Array<{ to, distanceMeters, isAccessible }>>`
2. **Route Resolution (`pathfindingService.findShortestPath(fromLoc, toLoc, options)`):**
   - Resolves `startNodeId = fromLoc.nearestNodeId` and `endNodeId = toLoc.nearestNodeId`.
   - Runs **A\* Search** using a min-heap priority queue with Haversine distance to `endNodeId` as the heuristic `h(n)` (guaranteed admissible; degrades cleanly to Dijkstra when heuristic is `0`).
   - Filters out edges where `isAccessible === false` if `options.accessibleOnly === true` (Level 3).
   - Reconstructs `nodeSequence[]`, converts nodes to `[lat, lng]` `pathCoordinates[]` (prepending `fromLoc.coordinates` and appending `toLoc.coordinates` if offset from the entrance node).
   - Computes total `distanceMeters` and `estimatedMinutes = Math.max(1, Math.ceil(distanceMeters / 80))` (based on `80 m/min` pedestrian speed).
3. **Cache Invalidation:** Whenever an Admin adds or updates a `GraphNode` or `GraphEdge` via `/api/v1/admin/graph/*`, the controller triggers `graphCacheService.reloadGraph()` synchronously so subsequent route queries immediately reflect the change.

---

## 6. Data & Persistence Architecture

### 6.1 Entity Relationship Diagram

```mermaid
erDiagram
    LOCATION {
        ObjectId _id PK
        string slug UK
        string name
        string shortName
        string category
        string building
        string floor
        string timings
        number lat
        number lng
        string nearestNodeId FK
        number visitCount
        boolean isActive
    }

    GRAPH_NODE {
        string nodeId PK
        number lat
        number lng
        string label
        boolean isIndoor
    }

    GRAPH_EDGE {
        string edgeId PK
        string fromNodeId FK
        string toNodeId FK
        number distanceMeters
        boolean bidirectional
        boolean isAccessible
    }

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role
        array favorites
    }

    GRAPH_NODE ||--o{ LOCATION : "serves entrance for"
    GRAPH_NODE ||--o{ GRAPH_EDGE : "originates (from)"
    GRAPH_NODE ||--o{ GRAPH_EDGE : "terminates (to)"
    USER }o--o{ LOCATION : "saves favorites (Level 2)"
```

### 6.2 Database Indexing Strategy (MongoDB)
- `locations`:
  - Unique index on `slug`
  - Text index on `{ name: "text", shortName: "text", building: "text", description: "text" }` for fast search
  - Compound index on `{ isActive: 1, category: 1 }` for Level 2 filtered queries
- `graph_nodes`: Unique index on `nodeId`
- `graph_edges`: Compound index on `{ from: 1, to: 1 }`
- `users`: Unique index on `email`

---

## 7. Key Runtime Sequence Flows

### 7.1 Walking Route Calculation Flow (Main Gate -> CS Lab)

```mermaid
sequenceDiagram
    actor User
    participant UI as React + Leaflet UI
    participant Svc as routingService.js
    participant API as Express RouteController
    participant Cache as graphCacheService
    participant Algo as pathfindingService (A*)

    User->>UI: Selects Start ("Main Gate") & Dest ("CS Lab")
    UI->>Svc: getRoute("main-gate", "cs-lab-1")
    Svc->>API: GET /api/v1/route?from=main-gate&to=cs-lab-1
    API->>Cache: Fetch POI records & in-memory graph
    Cache-->>API: Nodes + Adjacency List
    API->>Algo: findShortestPath(startNode, endNode)
    Algo-->>API: { nodeSequence, pathCoordinates, distanceMeters, estimatedMinutes }
    API-->>Svc: 200 OK JSON Payload
    Svc-->>UI: Route Data
    UI->>UI: Render Polyline + Fit Map Bounds + Show "340 m · 5 min"
```

### 7.2 Admin Location & Pathway Update Flow (Level 2)

```mermaid
sequenceDiagram
    actor Admin
    participant AdminUI as Admin Dashboard
    participant API as Express AdminController
    participant Auth as JWT + Role Middleware
    participant DB as MongoDB Atlas
    participant Cache as graphCacheService

    Admin->>AdminUI: Submits updated POI or new pathway edge
    AdminUI->>API: POST /api/v1/admin/graph/edges (Bearer JWT)
    API->>Auth: Verify token & role === 'admin'
    Auth-->>API: Authorized
    API->>DB: Insert/Update GraphEdge document
    DB-->>API: Saved Document
    API->>Cache: reloadGraph()
    Cache->>DB: Re-read nodes & edges
    Cache-->>API: In-memory graph refreshed
    API-->>AdminUI: 201 Created
```

---

## 8. Cross-Cutting Concerns & Extensibility

### 8.1 Resilience & Offline/Cold-Start Handling
- **Render Free-Tier Cold Starts:** Render web services spin down after inactivity. On initial load, `apiClient.js` can show a non-blocking banner while waking the backend, or serve read-only `campusData.json` immediately so first-year students are never blocked by a 30-second server wake-up.
- **Map Tile Availability:** OpenStreetMap tile requests are cached by browser HTTP caching; custom campus markers and polylines remain interactive even on slow campus Wi-Fi.

### 8.2 Security Controls
- **No Unauthenticated Writes:** All `POST`, `PUT`, and `DELETE` endpoints under `/api/v1/admin/*` require a valid signed JWT with `role: 'admin'`.
- **Password Security:** Passwords hashed with `bcrypt` (cost factor >= 10).
- **Input Sanitization:** Query parameters (`search`, `from`, `to`) are sanitized and validated to prevent NoSQL operator injection (e.g., stripping `$` keys).

### 8.3 Future Extensibility Hooks
| Extension | Architectural Hook |
| :--- | :--- |
| **Multi-Campus Support** | Add `campusId` field to `Location`, `GraphNode`, and `GraphEdge` schemas and scope `graphCacheService` per `campusId`. |
| **Live GPS Tracking (Level 3)** | Add a `findNearestNode(lat, lng)` helper in `utils/pathfinder.js` to snap `navigator.geolocation` coordinates onto the campus graph. |
| **Indoor Multi-Floor Routing (Level 3)** | Use existing `isIndoor: true` flag + add `floor` attribute to `GraphNode` and `edgeType: "stairs" \| "elevator"` to `GraphEdge`. |
| **Mobile App (React Native / Flutter)** | Reuse the exact `/api/v1/*` Express REST API and MongoDB schema with zero backend re-architecture. |

---

## 9. Deployment Topology

```mermaid
flowchart LR
    Repo["GitHub Repository"] -->|Auto Deploy /client| Vercel["Vercel (React Static Bundle + CDN)"]
    Repo -->|Auto Deploy /server| Render["Render Web Service (Node.js + Express)"]
    Render -->|TLS Connection| Atlas[("MongoDB Atlas (M0 Cluster)")]
```

| Environment | Service | Key Environment Variables |
| :--- | :--- | :--- |
| **Frontend (Vercel)** | Static React/Vite App | `VITE_API_BASE_URL`, `VITE_USE_STATIC_FALLBACK`, `VITE_CAMPUS_CENTER_LAT`, `VITE_CAMPUS_CENTER_LNG` |
| **Backend (Render)** | Node.js + Express API | `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `WALK_SPEED_MPM=80` |
| **Database (Atlas)** | MongoDB Managed Cluster | Network access restricted / TLS enabled; seeded via `node src/seed/seedCampus.js` |
