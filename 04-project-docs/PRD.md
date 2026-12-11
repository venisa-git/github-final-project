# Product Requirements Document (PRD): Smart Campus Navigation System

## 1. Product Overview

| Field | Details |
| :--- | :--- |
| **Product Name** | Smart Campus Navigation System |
| **Document Version** | 1.0 |
| **Date** | December 6, 2026 |
| **Product Type** | Web-Based Campus Wayfinding Platform |
| **Related Documents** | [PROJECT.TXT](file:///D:/PROJECT/PROJECT.TXT) · [TRD.md](file:///D:/PROJECT/TRD.md) |

### 1.1 Vision & Positioning
Large educational campuses are dense environments with academic blocks, laboratories, libraries, administrative offices, hostels, cafeterias, and auditoriums. Standard mapping apps focus on public roads and vehicle routing, often missing pedestrian shortcuts, building entrances, and room/facility-level details.

**Smart Campus Navigation System** is *not* a generic Google Maps clone. It is a purpose-built, zero-confusion campus wayfinding product designed so that any first-year student, visiting parent, or new faculty member can locate any campus facility and follow accurate walking directions without asking for help.

### 1.2 Objective & Expected Outcome
- **Objective:** Deliver a centralized, web-based navigation platform enabling students, faculty, and visitors to find campus buildings and facilities via an interactive map, fast search, and shortest-path walking routes.
- **Expected Outcome:** A responsive campus navigation experience that measurably reduces search time, late arrivals, and dependence on physical signboards or bystanders.

---

## 2. Problem Statement & Value Proposition

### 2.1 Why Existing Solutions Fail
- **Outdated physical maps & signboards:** Static boards at gates cannot reflect room changes, new facilities, or personalized step-by-step routes from a user's current position.
- **Scattered campus information:** Timings, block names, and facility locations live across PDFs, notice boards, and word of mouth.
- **Generic map apps:** Consumer map tools lack granular campus walkways, specific labs/classrooms, and internal campus landmarks.

### 2.2 Problem-to-Solution Mapping

| Real-World Problem | Product Solution | User Benefit |
| :--- | :--- | :--- |
| New students cannot find classrooms | Search classrooms, labs, and buildings | Arrive on time without asking strangers |
| Visitors struggle to find offices | Centralized Campus Location Directory | Immediate confidence when visiting campus |
| Students waste time finding buildings | Shortest-path walking directions + ETA | Predictable travel time between classes |
| People don't know available facilities | Categorized Campus Facility Locator | Discover libraries, canteens, medical, and labs |
| Campus information is scattered | Single interactive campus map | One unified source of truth for campus navigation |

---

## 3. Target Users & Personas

| Persona | Profile | Primary Needs | Key Pain Points |
| :--- | :--- | :--- | :--- |
| **First-Year Student** | Newly enrolled student unfamiliar with blocks and labs | Find classrooms, labs, library, and canteen quickly between lectures | Complex building codes, tight transition times, embarrassment asking repeatedly |
| **Visitor / Parent** | Guest attending admissions, events, or faculty meetings | Navigate from Main Gate to Admin Office or Auditorium with zero login | No institutional account, unfamiliar terminology, outdated entrance signs |
| **New Faculty / Staff** | Recently joined lecturer or staff member | Locate department offices, seminar halls, and campus services | Scattered directory info across departments |
| **Campus Admin** *(Level 2)* | Campus operations or student-affairs maintainer | Add new rooms/buildings and update facility info | Static maps become obsolete every semester |

---

## 4. Product Goals & Success Metrics

| Goal | Target Metric | Validation Method |
| :--- | :--- | :--- |
| **Zero-Assistance Usability** | >= 90% of first-time users find a destination and generate a route without help | Unmoderated UAT with 3+ people unfamiliar with the campus |
| **Speed to Route** | User can search, pick start/end, and view a walking route in under 30 seconds | Timed usability test (Main Gate -> CS Lab scenario) |
| **Campus Coverage** | 15–30 high-priority campus locations & real pedestrian walkways mapped at launch | Week 1 field audit & student interviews |
| **MVP Delivery Discipline** | 100% of Level 1 features live before any Level 2/3 work begins | Sprint/milestone review at end of Week 3 |

---

## 5. Product Scope & Phased Feature Requirements

To ensure timely delivery and a reliable demo, features are prioritized into three strict release levels.

### 5.1 Level 1 — Must-Have Features (MVP)

| Feature | User Story | Acceptance Criteria |
| :--- | :--- | :--- |
| **User-Friendly Home Page** | *As a first-time visitor*, I want an immediately understandable entry screen so I can start navigating without instructions or sign-up. | Map and search are immediately accessible on load; no login wall. |
| **Interactive Campus Map** | *As a user*, I want to pan, zoom, and tap buildings on an interactive map so I can visually understand the campus layout. | Map loads centered on campus with clickable pins for all mapped POIs. |
| **Search Buildings & Facilities** | *As a student*, I want to search by building name, lab name, or room/short code so I can quickly locate my destination. | Partial/keyword search returns matching locations with instant highlight on map. |
| **Building & Location Details** | *As a visitor*, I want to view details about a selected place (block, floor, timings, description) so I know I found the right facility. | Clicking a pin or search result opens a detail card with metadata and navigation actions. |
| **Start & Destination Selection** | *As a user*, I want to pick any starting point and destination so I get directions tailored to where I am standing. | Supports setting Start and Destination via search, dropdown, or map click, plus swap. |
| **Walking Route Display** | *As a pedestrian*, I want to see the shortest route along actual campus walkways so I don't get sent along external vehicle roads. | Clear route line rendered on the map connecting Start and Destination along campus paths. |
| **Distance & Walking Time** | *As a student running late*, I want to see approximate walking distance and travel time so I know when I will arrive. | Displays distance (e.g., meters) and estimated walking time (minutes) alongside the route. |

### 5.2 Level 2 — Useful Additional Features (Recommended)

| Feature | User Story | Acceptance Criteria |
| :--- | :--- | :--- |
| **Category-Based Search** | *As a visitor*, I want to filter by categories (`Library`, `Labs`, `Canteen`, `Offices`) so I can discover facilities without knowing exact names. | One-tap category chips filter both the list and visible map markers. |
| **Frequently Visited Locations** | *As a new student*, I want quick shortcuts to popular spots (Main Gate, Library, Cafeteria) so I don't have to type common destinations. | Home/search panel surfaces top 5 frequently visited locations. |
| **Mobile-Responsive Interface** | *As a student walking outdoors*, I want the map and route panel to fit cleanly on my phone screen. | Usable on mobile browsers with collapsible drawer/bottom sheet and touch-friendly controls. |
| **Student & Visitor Login** | *As a student*, I want to sign in optionally to save favorite locations, while visitors can continue using guest mode. | Guest mode remains unrestricted; authenticated users can save favorites. |
| **Admin Dashboard** | *As an admin*, I want a dashboard to add, edit, or remove campus locations so map data stays accurate over time. | Role-restricted CRUD interface reflected live on the user map. |

### 5.3 Level 3 — Advanced Features (Optional / Future Roadmap)
- **Indoor Navigation:** Floor-by-floor room guidance inside multi-story academic blocks.
- **QR-Code Location Identification:** Physical QR boards at gates/junctions that pre-fill the user's current location when scanned.
- **Live GPS-Based User Location:** Real-time "You are here" indicator using device GPS.
- **Accessibility-Friendly Routes:** Step-free, ramp-only route option for wheelchair users and mobility needs.
- **Voice-Guided Directions:** Spoken turn-by-turn walking prompts for hands-free navigation.

### 5.4 Explicit MVP Non-Goals (Out of Scope for Level 1)
To prevent scope creep and missed deadlines, Level 1 explicitly excludes:
- Indoor GPS / Wi-Fi / Bluetooth beacon positioning
- AI chatbots or conversational assistants
- Live crowd tracking or real-time shuttle telemetry
- Native iOS/Android app store builds

---

## 6. Core User Journeys

### 6.1 Primary Application Flow
1. **Open App:** User lands on Smart Campus Navigation and sees the interactive campus map.
2. **Search Destination:** User types a building, lab, office, or facility name.
3. **Inspect Location:** User views the location pin and details (block, floor, timings).
4. **Select Starting Point:** User selects their current campus location (e.g., via landmark, gate, or map click).
5. **Calculate & View Route:** System computes the shortest campus walkway path.
6. **Follow Guidance:** Map displays the highlighted walking route, total distance, and estimated walking time.

### 6.2 Hero Use Case: First-Year Student Finding CS Lab
- **Scenario:** A new student arrives on campus for their first lab session and does not know where the Computer Science Laboratory is located.
- **Starting Point:** `Main Gate`
- **Destination:** `Computer Science Laboratory`
- **Product Behavior:**
  1. Student searches `"Computer Science"` and selects `Computer Science Laboratory`.
  2. App highlights the destination pin and displays building/floor details.
  3. Student sets Starting Point to `Main Gate`.
  4. App calculates the shortest pedestrian route using campus pathways and displays the route polyline along with approximate distance (e.g., `340 m`) and walking time (e.g., `5 min`).

---

## 7. Pre-Build Discovery & Validation Plan

Before writing application code, conduct lightweight field research to ensure real-world accuracy:
1. **Student Interviews:** Talk to **5–10 first-year students** about which rooms, labs, or offices were hardest to find during their first week.
2. **Visitor Feedback:** Ask **visitors/parents** at campus entry points where they commonly get lost or need directions.
3. **POI Inventory:** Compile **15–30 essential campus locations** with accurate names, common nicknames/abbreviations, categories, and hours.
4. **Pathway Mapping:** Walk the campus and record **actual pedestrian paths** (footpaths, gates, courtyards, building entrances).
5. **Blind Usability Test:** Have someone unfamiliar with the campus test the MVP end-to-end before final presentation.

---

## 8. Product Delivery Timeline (4 Weeks)

| Week | Focus Area | Product Milestones |
| :--- | :--- | :--- |
| **Week 1** | Discovery & Design | Complete student/visitor interviews, finalize 15–30 POIs & walkway paths, approve UI wireframes, lock open scope decisions |
| **Week 2** | Core Map & Discovery | Launch interactive campus map, location search, and building detail cards (using local JSON dataset) |
| **Week 3** | Routing & Persistence | Integrate shortest-path walking directions, distance/ETA display, and live backend + database |
| **Week 4** | Validation & Launch | Conduct UAT with unfamiliar users, refine mobile UX, deploy live web app, finalize demo & documentation |

---

## 9. Locked Scope Decisions (Task 1 Complete)

Confirmed product scope parameters:

1. **Campus Selection:**
   - [x] **Own college campus** *(Locked — single-campus dataset built for real-world testing and presentation)*
   - [ ] Any college campus (Demo project)
   - [ ] Multiple colleges
2. **Available Timeline:**
   - [x] **2 days** *(Locked — Rapid Level 1 MVP using static `campusData.json` + client-side Dijkstra/A\*, deployed on Vercel; Express/MongoDB & Level 2/3 deferred post-MVP)*
   - [ ] 2 weeks
   - [ ] 1 month
   - [ ] 2–3 months
3. **Target Platform:**
   - [x] **Web application** *(Locked — React.js + Tailwind CSS + Leaflet.js + OpenStreetMap)*
   - [ ] Mobile application
   - [ ] Both web and mobile
