# UI/UX Wireframes: Smart Campus Navigation System (AIET Mijar)

**Target Platform:** Responsive Web Application (Desktop & Mobile)  
**Design Principle:** Zero login wall. A first-year student or visitor should locate a facility and view a walking route in under 30 seconds.

---

## 1. Desktop Layout — Home Map View & Route Planner (`/`)

```text
+-----------------------------------------------------------------------------------+
|  [Logo] Smart Campus Navigation — AIET, Mijar            [Campus Info] [Reset]    |
+----------------------------------+------------------------------------------------+
|                                  |                                                |
|  +----------------------------+  |              OPENSTREETMAP / LEAFLET           |
|  | Q  Search buildings, labs  |  |                  CAMPUS CANVAS                 |
|  +----------------------------+  |                                                |
|                                  |         [Main Gate]                            |
|  -- ROUTE PLANNER -------------  |              \                                 |
|  (A) Start: [Main Gate      v]   |               \  (highlighted walking route)   |
|              [Swap ^v]           |                o---o                           |
|  (B) Dest:  [CS Laboratory  v]   |                     \                          |
|                                  |                      [Central Library]         |
|  +----------------------------+  |                          |                     |
|  | 340 m  |  ~5 min walk      |  |                      [CS Lab *]                |
|  | Main Gate -> CS Laboratory |  |                                                |
|  +----------------------------+  |                                                |
|                                  |                                                |
|  -- LOCATION DETAILS ----------  |                                                |
|  Computer Science Laboratory     |                                                |
|  [Laboratory]  Academic Block B  |                                                |
|  Floor: 2nd Floor, Room B-204    |                                                |
|  Hours: 08:30 AM - 05:30 PM      |                                                |
|  [Set as Start] [Set as Dest]    |                               [ + ] [ - ] [Fit]  |
+----------------------------------+------------------------------------------------+
```

---

## 2. Search Autocomplete Interaction

```text
+----------------------------------+
| Q  cs                            |
+----------------------------------+
| > Computer Science Laboratory    |
|   CS Lab · Academic Block B      |
|----------------------------------|
| > CSE & ISE Academic Block       |
|   Academic · Block B             |
+----------------------------------+
```
- Matches `name`, `shortName`, `building`, and `category`.
- Clicking a result flies the Leaflet map to the marker and opens the **Location Detail Drawer**.

---

## 3. Location Detail Drawer / Card

```text
+----------------------------------+
| Computer Science Laboratory  [X] |
| Category: Laboratory             |
|----------------------------------|
| Building: Academic Block B       |
| Location: 2nd Floor              |
| Hours:    08:30 AM - 05:30 PM    |
|                                  |
| Main undergraduate computing lab |
| for CSE & allied branches.       |
|                                  |
| [ Set as Start ] [ Set as Dest ] |
+----------------------------------+
```

---

## 4. Mobile Layout (`< 768px` Viewport)

```text
+----------------------------------+
| AIET Campus Map                  |
| [ Q  Search buildings, labs... ] |
+----------------------------------+
|                                  |
|                                  |
|      FULL-SCREEN LEAFLET MAP     |
|        (Route + Markers)         |
|                                  |
|                                  |
|                          [Fit]   |
+----------------------------------+
| ===  Route: 340 m · 5 min  ===   |  <- Collapsible Bottom Sheet
| From: [Main Gate            v]   |
| To:   [CS Laboratory        v]   |
| [ Swap ]        [ Clear Route ]  |
+----------------------------------+
```

---

## 5. Key UI States & Edge Cases
- **Empty / Initial State:** Shows all 16+ campus POI pins centered on AIET Shobhavana Campus (`13.0236, 74.9676`).
- **Same Start & Destination:** Route banner displays `"You are already at this location (0 m · 0 min)"` instead of an error.
- **No Results Found:** Search dropdown displays `"No campus locations matched your query"` with a quick `"Reset search"` action.
