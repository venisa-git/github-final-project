# Smart Campus Navigation — Deployment Blueprints

Infrastructure-as-code and environment templates for the **Smart Campus
Navigation System**: MongoDB Atlas + Render (API) + Vercel (frontend).

## What's inside

| File | Purpose |
| --- | --- |
| `render.yaml` | Render Blueprint for the Express API web service |
| `vercel.json` | Vercel config with SPA rewrites (`/admin`, deep links) |
| `client.env.example` | Frontend env template (`VITE_API_BASE_URL`) |
| `server.env.example` | Backend env template (MongoDB, JWT, CORS, walk speed) |
| `DEPLOYMENT.md` | Step-by-step deploy runbook + env var reference |

Read `DEPLOYMENT.md` first — it is the complete runbook.

## Push to your own GitHub

```bash
git init -b main
git add .
git commit -m "ops: deployment blueprints for smart campus navigation"
git remote add origin https://github.com/<your-username>/smart-campus-deploy.git
git push -u origin main
```

Create the empty repo on GitHub first (suggested name: `smart-campus-deploy`).
Set your identity so commits show on your profile:

```bash
git config user.name  "Your Name"
git config user.email "you@example.com"
```

> `render.yaml` and `vercel.json` are the copies that normally live in the
> backend and frontend repos respectively; this repo keeps them together as a
> reference. Never commit real secrets — use the platform dashboards.
