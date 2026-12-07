# SIA College — Course Finder PWA

Next.js 16 · TypeScript · Tailwind CSS 4 · TanStack Query · MongoDB (Mongoose)

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values.
3. `npm run seed` loads sample universities and courses and creates the admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
4. `npm run dev` and open http://localhost:3000

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run seed` | Reset universities and courses to sample data, upsert admin |
| `npm run admin:set` | Set the admin password from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local` |
| `npm run typecheck` / `npm run lint` | Type and lint checks |

## Structure

- `src/app/(site)` public pages: home, course finder, compare
- `src/app/admin` admin panel: dashboard, leads, courses, universities
- `src/app/api` route handlers; `/api/admin/*` is protected by `src/proxy.ts` and re-checked in each handler
- `src/lib` models, validation, catalog logic, TanStack Query hooks
- `public/sw.js` service worker: offline pages, cached catalog, static asset cache

## Lead notifications

Set `RESEND_API_KEY` + `NOTIFY_EMAIL` for email, and `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_ID` + `NOTIFY_WHATSAPP` (WhatsApp Cloud API) for WhatsApp. Either is skipped when its keys are empty.

## Deploy (Vercel)

Add the same environment variables in the Vercel project and allow `0.0.0.0/0` in MongoDB Atlas Network Access.
