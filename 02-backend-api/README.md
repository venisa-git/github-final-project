# Smart Campus Navigation — Backend API

Express 4 + MongoDB (Mongoose) REST API for the **Smart Campus Navigation System**.

## What's inside

| Path | Purpose |
| --- | --- |
| `server.js` | Entry point |
| `src/app.js` | Express app + middleware + routes |
| `src/routes/` | `auth`, `locations`, `routes`, `admin` endpoints |
| `src/controllers/` | Request handlers |
| `src/services/` | Campus store, graph cache, pathfinding, location logic |
| `src/models/` | Mongoose schemas: `User`, `Location`, `GraphNode`, `GraphEdge` |
| `src/seed/seedCampus.js` | Seeds MongoDB from `src/data/campusData.json` |
| `tests/api.test.mjs` | API smoke tests (`node --test`) |

## API surface

- `GET  /api/v1/health`
- `GET  /api/v1/locations` — list / filter POIs
- `POST /api/v1/routes/shortest` — walking route (distance, time, steps)
- `POST /api/v1/auth/login`, `/register`
- `POST /api/v1/admin/...` — protected POI + edge management

## Run it locally

```bash
npm install
Copy-Item .env.example .env      # Windows (cp on macOS/Linux)
# edit .env: MONGODB_URI, JWT_SECRET
npm run seed                     # optional: fill MongoDB Atlas
npm test                         # runs with JSON fallback, no DB needed
npm run dev
```

The server runs in **JSON fallback mode** if `MONGODB_URI` is not set, so tests work out of the box.

## Push to your own GitHub

1. Create a **new empty repo** on GitHub. Suggested name: `smart-campus-api`.
2. Then:

```bash
git init -b main
git add .
git commit -m "feat: campus navigation API"
git remote add origin https://github.com/<your-username>/smart-campus-api.git
git push -u origin main
```

3. Set your Git identity so commits count on your profile:

```bash
git config user.name  "Your Name"
git config user.email "you@example.com"   # verified email on your GitHub account
```

> Never commit the real `.env` — only `.env.example` is included.
