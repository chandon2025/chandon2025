# UniLost — Standalone Frontend Design

A frontend-only campus lost & found web application built with **HTML, CSS, JavaScript, React 19, and TypeScript** (bundled with Vite).

No backend, database, Tailwind, or router library required — everything runs locally with sample data, pure CSS design tokens, and hash-based React routing.

## Pages Included

- **Overview (`#/`)** — Hero banner, metric cards, SVG community activity chart, recent activity feed, and recently reported items
- **Lost items (`#/lost-items`)** & **Found items (`#/found-items`)** — Live search, category filter chips, status tabs, favorite toggles, and item cards
- **Item details (`#/items/UL-2048`)** — Large artwork pedestal, metadata, reporter card, claim preview toggle, and save button
- **Smart matches (`#/matches`)** — Side-by-side lost/found suggestions with "Mark reviewed" state
- **Claim requests (`#/claims`)** — Searchable, filterable table with local Approve/Reject status updates
- **Notifications (`#/notifications`)** — Unread indicators, mark-all-as-read, and item deletion
- **My profile (`#/profile`)** — Editable profile fields, live initials avatar, activity stats, and notification toggle switch
- **Campus admin (`#/admin`)** — Metrics, 6-month CSS bar chart, review queue, and community members table
- **Report an item (`#/report-item`)** — Lost/found switcher, photo preview uploader, form validation, and completion state

## Run Locally

```powershell
cd unilost-frontend
npm install
npm run dev
```

Build for production:

```powershell
npm run build
npm run preview
```
