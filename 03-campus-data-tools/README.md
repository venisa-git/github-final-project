# Smart Campus — Data & Pathfinding Tools

The data layer of the Smart Campus Navigation System: the campus dataset, the
A*-style pathfinder used by both frontend and backend, and the scripts that keep
the data honest.

## What's inside

| Path | Purpose |
| --- | --- |
| `src/data/campusData.json` | Campus center, POIs, graph nodes, walkway edges, accessibility flags |
| `src/utils/pathfinder.js` | Graph build, nearest-node lookup, shortest path, walking route, haversine distance |
| `src/utils/directions.js` | Turn-by-turn instruction generation |
| `scripts/validateCampusData.mjs` | Structural + referential-integrity checks on the dataset |
| `scripts/testPathfinder.mjs` | `node:test` suite for distance, routing and directions |

## Run it

```bash
npm install      # no dependencies needed, but keeps npm scripts consistent
npm run validate # validate campusData.json
npm test         # run pathfinding tests
```

Node 18+ is required. There are no runtime dependencies — pure Node ESM.

## Dataset shape (short version)

```jsonc
{
  "campus": { "center": { "lat": 13.02, "lng": 74.96 } },
  "locations": [ { "locationId": "cs-lab", "name": "...", "lat": 0, "lng": 0, ... } ],
  "nodes":     [ { "nodeId": "n1", "lat": 0, "lng": 0 } ],
  "edges":     [ { "from": "n1", "to": "n2", "accessible": true, "distance": 0 } ]
}
```

## Push to your own GitHub

1. Create a **new empty repo** on GitHub. Suggested name: `smart-campus-data-tools`.
2. Then:

```bash
git init -b main
git add .
git commit -m "feat: campus dataset + pathfinding tools"
git remote add origin https://github.com/<your-username>/smart-campus-data-tools.git
git push -u origin main
```

3. Set your Git identity so commits count on your profile:

```bash
git config user.name  "Your Name"
git config user.email "you@example.com"   # verified email on your GitHub account
```

> Good first contributions: add a missing POI, fix a coordinate, add a test case,
> or improve the accessibility flags on an edge.
