# Deployment Guide

This app deploys as a single Node.js service:

- Express serves API routes at `/api/*`
- In production, Express also serves the Vite build from `client/dist`

## Required Environment Variables

- `MONGODB_URI`: MongoDB connection string
- `NODE_ENV=production`
- `CORS_ORIGIN`: comma-separated allowlist of frontend origins
- `PORT`: platform-provided in most environments
- `TRUST_PROXY=true`: required behind Render/Heroku/Fly/nginx

Optional but recommended:

- `REQUIRE_DB_CONNECTION=true`

## Pre-Deploy Local Verification

From repository root:

```bash
npm install
npm run client:install
npm run build
npm run start:prod
```

Verify:

- App loads at `http://localhost:3001`
- `GET http://localhost:3001/api/health` returns `status: "ok"`

## Platform Config

### Render

- Preferred: deploy via Blueprint using the root `render.yaml`.
- Build Command:
  - `npm ci && npm --prefix client ci && npm run build`
- Start Command:
  - `npm run start:prod`
- Env Vars:
  - `NODE_ENV=production`
  - `MONGODB_URI=<your-uri>`
  - `CORS_ORIGIN=https://<your-service>.onrender.com`
  - `TRUST_PROXY=true`

#### Render Blueprint Quick Start

1. Push this repo (including `render.yaml`) to GitHub.
2. In Render, create a new Blueprint instance from the repo.
3. When prompted for unsynced values, set:
   - `MONGODB_URI`
   - `CORS_ORIGIN` (for example `https://<your-service>.onrender.com`)
4. Deploy and verify `GET /api/health`.

### Railway

- Build Command:
  - `npm install && npm run client:install && npm run build`
- Start Command:
  - `npm run start:prod`
- Env Vars:
  - `NODE_ENV=production`
  - `MONGODB_URI=<your-uri>`

### Replit Deployments

- Build Command:
  - `npm install && npm run client:install && npm run build`
- Run Command:
  - `npm run start:prod`
- Secrets:
  - `NODE_ENV=production`
  - `MONGODB_URI=<your-uri>`

### Heroku

```bash
heroku login
heroku create <your-app-name>
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=<your-uri>
git push heroku main
heroku open
```

If your branch is `master`, push `master` instead of `main`.

## Common Production Issues

### API returns DB errors

- `MONGODB_URI` is missing/invalid
- MongoDB network access rules block your host

### Frontend not updating

- Build step was skipped
- Ensure deployment build command runs `npm run build`

### Deep route refresh gives 404

- Start command is wrong (must run Node server)
- Use `npm run start:prod`

## Recommended Hardening

- Restrict CORS origins to trusted domains
- Add request schema validation
- Add rate limiting and request logging
- Add CI checks for `npm run build` and API smoke tests
