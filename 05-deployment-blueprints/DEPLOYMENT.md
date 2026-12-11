# Deployment Runbook — Smart Campus Navigation

Target stack:

```
Browser ──► Vercel (React/Vite)  ──► Render (Express API) ──► MongoDB Atlas
```

---

## 1. MongoDB Atlas (free M0)

1. Create a free cluster.
2. Create a database user (username + password).
3. Network Access → allow `0.0.0.0/0` for Render's dynamic egress IPs (or
   whitelist Render's static outbound IPs on paid plans).
4. Copy the connection string:

```
mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smart-campus-nav?retryWrites=true&w=majority
```

5. Seed the cluster from the backend repo:

```bash
npm --prefix server run seed
```

## 2. Render — backend web service

- **Root directory:** `server`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Health check path:** `/api/v1/health`

Environment variables:

| Key | Value |
| --- | --- |
| `PORT` | `5000` |
| `MONGODB_URI` | Atlas connection string |
| `CORS_ORIGIN` | your Vercel URL, e.g. `https://smart-campus.vercel.app` |
| `WALK_SPEED_MPM` | `80` |
| `JWT_SECRET` | long random string (Blueprint can generate it) |
| `ADMIN_SETUP_KEY` | private key used to bootstrap the admin account |

`render.yaml` in this repo is the Blueprint version of the above and can be
pointed at with **New → Blueprint** on Render.

## 3. Vercel — frontend

- **Root directory:** `client`
- **Build command:** `npm run build`
- **Output directory:** `dist`

Environment variables:

| Key | Value |
| --- | --- |
| `VITE_API_BASE_URL` | your Render URL, e.g. `https://smart-campus-api.onrender.com` |

`vercel.json` already rewrites SPA routes (`/admin`, QR deep links such as
`?start=main-gate&to=cs-lab`) back to `index.html`.

## 4. Post-deploy smoke test

1. `GET https://<render-url>/api/v1/health` → `{ "status": "ok" }`
2. Open the Vercel URL, search `CS Lab`, set a destination, confirm the route,
   distance and walking time render.
3. Toggle **Accessible Route Only** and confirm the path changes.
4. Sign in as admin and add a POI; verify it appears on the map after refresh.

## 5. Common issues

| Symptom | Cause | Fix |
| --- | --- | --- |
| CORS error in console | `CORS_ORIGIN` missing the Vercel domain | update env var, redeploy API |
| API returns JSON fallback data | `MONGODB_URI` unset or Atlas IP not whitelisted | set URI / fix Network Access |
| 404 on `/admin` refresh | SPA rewrite missing | ensure `vercel.json` is in the client root |
| `npm run seed` fails | bad credentials or DB name | re-check URI, special characters must be URL-encoded |
