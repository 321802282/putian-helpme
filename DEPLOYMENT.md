# Deployment Notes

## What changed

- HTML form: `/ui`
- Health check: `/health`

## Vercel / Cloudflare feasibility

### Static frontend

The HTML page in `public/index.html` can be hosted on:

- Vercel
- Cloudflare Pages

### Current backend

The current backend is **not a good fit** for:

- Vercel Serverless Functions
- Cloudflare Workers

Reasons:

- It launches Puppeteer and depends on a browser runtime.
- It may run for a long time across many target URLs.
- It keeps in-memory task state.
- It is closer to a worker process than a short-lived request handler.

## Recommended deployment shape

### Option A: simplest

- Deploy the Node.js backend to a VM or container host.
- Access the HTML page from the same backend at `/ui`.

Good targets:

- Railway
- Render
- Fly.io
- Docker on a VPS

### Option B: split frontend and backend

- Host the HTML page on Vercel or Cloudflare Pages.
- Host the Node.js backend on a container/VM platform.
- Point the frontend `fetch(...)` requests at the backend base URL.

## If you insist on Vercel

You would need to redesign the backend:

- Replace local Puppeteer launch with `puppeteer-core`.
- Use a remote browser service or dedicated browser runtime.
- Move task execution to a queue/worker system.
- Persist task state outside process memory.

That is no longer a small deployment tweak. It is an architecture change.
