# GitHub Upload Notes

This folder is ready to upload as `nous-health-360-poc-3.0`.

## Do Upload

- `backend/`
- `frontend/`
- `database/`
- `data/`
- `docs/`
- `docker-compose.yml`
- `.env.example`
- `.gitignore`
- `README.md`

## Do Not Upload

These are excluded by `.gitignore`:

- `.env`
- `node_modules/`
- `dist/`
- `__pycache__/`
- `*.zip`
- logs, dumps, backups, local virtualenvs, editor settings

## Run

```powershell
docker compose up -d --build
```

Open:

```text
http://localhost:13080
```

Swagger:

```text
http://localhost:18080/docs
```

DBeaver:

```text
Host: localhost
Port: 15432
Database: nous_health
Username: nous_user
Password: change_me
```

Default host ports:

```text
FRONTEND_HOST_PORT=13080
BACKEND_HOST_PORT=18080
POSTGRES_HOST_PORT=15432
```

## First GitHub Push

```powershell
git init
git add .
git status
git commit -m "Initial Nous Health 360 POC 3.0"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```
