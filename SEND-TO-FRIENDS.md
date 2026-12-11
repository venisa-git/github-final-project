# Send-to-Friends Kit — 5 GitHub Contribution Folders

Five self-contained folders split from the **Smart Campus Navigation** project.
Give one folder to each friend. Each friend zips it (optional), creates their own
GitHub repo, and pushes — their commit squares then appear on their profile.

## Folder allocation

| Folder | Suggested repo name | What the friend gets | Rough size |
| --- | --- | --- | --- |
| `01-frontend-web-app` | `smart-campus-frontend` | Full React + Vite + Tailwind + Leaflet client | ~40 files |
| `02-backend-api` | `smart-campus-api` | Express + MongoDB REST API with tests | ~25 files |
| `03-campus-data-tools` | `smart-campus-data-tools` | Campus dataset, pathfinder, validator + tests | ~6 files |
| `04-project-docs` | `smart-campus-docs` | PRD, TRD, architecture, wireframes, checklist | ~9 files |
| `05-deployment-blueprints` | `smart-campus-deploy` | Render/Vercel configs, env templates, deploy runbook | ~6 files |

Every folder already contains its own `README.md` (with push instructions) and a
`.gitignore`. `node_modules/`, build output and real `.env` files are excluded.

## Message to send each friend

> Hey! Here's a folder from our Smart Campus project. Open `README.md`, follow the
> **"Push to your own GitHub"** section, and create a new **empty** repo with the
> suggested name. Make sure `git config user.email` is the email verified on your
> GitHub account, otherwise the commits won't count on your profile.

## Exact commands (same for every folder)

```bash
cd <the-folder-they-received>

git init -b main
git config user.name  "Their Name"
git config user.email "their-verified-email@example.com"
git add .
git commit -m "feat: initial import"
git remote add origin https://github.com/<their-username>/<repo-name>.git
git push -u origin main
```

## Why the squares show up (and when they don't)

GitHub counts a commit toward the profile graph only if **all** of these are true:

1. The commit email matches an email **verified** on that friend's GitHub account.
2. The repo is a **standalone repo they own** — commits in a *fork* do not count.
3. The commit is on the **default branch** (or `gh-pages`).

So: each friend must create their **own new repo** (not fork yours) and push to
`main`. If a name/email mismatch already happened, they can fix it with:

```bash
git config user.email "correct@email.com"
git commit --amend --reset-author --no-edit
git push --force-with-lease
```

## Optional: zip them before sending

On Windows PowerShell:

```powershell
Get-ChildItem 'D:\PROJECT\contribution-packs' -Directory |
  ForEach-Object { Compress-Archive -Path $_.FullName -DestinationPath "$($_.FullName).zip" -Force }
```

The five `.zip` files land next to their folders and are ready to email / share.

## Notes

- Keep the original `D:\PROJECT` as the master copy; these packs are snapshots.
- The two `campusData.json` copies (frontend + data-tools) are intentionally
  identical so each folder works on its own.
- Want friends to look like real contributors? Ask each to add one small
  improvement and commit it separately (docs tweak, extra test, new POI).
