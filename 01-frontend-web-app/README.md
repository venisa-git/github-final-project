# Smart Campus Navigation — Frontend Web App

React 18 + Vite + Tailwind CSS + Leaflet map client for the **Smart Campus Navigation System** (AIET, Mijar).

## What's inside

| Path | Purpose |
| --- | --- |
| `src/pages/HomePage.jsx` | Main map screen |
| `src/components/map/` | Leaflet campus map + route polyline |
| `src/components/navigation/` | Search, route planner, category chips, QR share, indoor floors |
| `src/components/admin/` | Admin dashboard for editing POIs and walkways |
| `src/components/auth/` | Login / signup modal |
| `src/services/` | API clients (`routingService`, `authService`, `locationService`) |
| `src/utils/` | Pathfinding graph + turn-by-turn directions |
| `src/data/campusData.json` | Campus POIs, nodes, edges (local fallback) |
| `scripts/` | Data validator + pathfinder unit tests |

## Run it locally

```bash
npm install
npm run validate:campus   # checks campusData.json
npm test                  # pathfinding tests
npm run dev               # http://localhost:5173
```

Optional: copy `.env.example` to `.env` and set `VITE_API_BASE_URL` (e.g. `http://localhost:5000`) to talk to the Express backend. Without it the app uses the bundled campus data.

## Push to your own GitHub

1. Create a **new empty repo** on GitHub (no README, no .gitignore). Suggested name: `smart-campus-frontend`.
2. In this folder run:

```bash
git init -b main
git add .
git commit -m "feat: campus navigation frontend"
git remote add origin https://github.com/<your-username>/smart-campus-frontend.git
git push -u origin main
```

3. Before committing, make sure Git uses **your** GitHub email so the commits count on your profile:

```bash
git config user.name  "Your Name"
git config user.email "you@example.com"   # must match a verified email on your GitHub account
```

> Tip: keep this repo public and push a commit or two of your own (docs tweak, small fix) so the contribution graph shows activity.

## Notes

- Do **not** commit real `.env` files or API keys.
- The `dist/` build output and `node_modules/` are intentionally not included.
