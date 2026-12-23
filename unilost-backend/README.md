# UniLost Backend API (`unilost-backend/`)

A complete, secure, modular REST API backend for **UniLost – Smart Campus Lost & Found Platform**, kept strictly separate from the standalone frontend (`unilost-frontend/`).

## Tech Stack

- Node.js, Express, TypeScript
- MongoDB & Mongoose (with indexes, references, and transaction support)
- JWT (Access + Rotating Refresh Tokens stored hashed in DB + HttpOnly cookie)
- bcrypt password hashing
- Zod request validation
- Cloudinary + Multer image uploads (multi-image, format/size/count validation)
- Socket.IO real-time notifications
- Nodemailer email verification & password reset
- Helmet, CORS, Express Rate Limit, custom NoSQL-injection & XSS sanitization
- Vitest + Supertest testing

## Folder Separation

```text
unilost-frontend/   # Standalone React + TypeScript + pure CSS frontend (port 5173)
unilost-backend/    # Complete Node + Express + TypeScript + MongoDB API (port 5000)
```

## API Prefix

All endpoints are versioned under **`/api/v1/`**:

- `GET /api/v1/health`
- **Auth**: `/api/v1/auth/{register,login,logout,refresh-token,forgot-password,reset-password,verify-email,change-password}`
- **Users**: `/api/v1/users/{me,me/avatar,:id}`
- **Categories**: `/api/v1/categories`
- **Lost Items**: `/api/v1/lost-items` (`GET /`, `POST /`, `GET /my-items`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `PATCH /:id/status`, `PATCH /:id/archive`, `DELETE /:id/images`)
- **Found Items**: `/api/v1/found-items` (same complete CRUD + filter + upload endpoints)
- **Smart Matching**: `/api/v1/matching` (`GET /`, `GET /weights`, `POST /run`, `PATCH /:id/status`)
- **Claims**: `/api/v1/claims` (`POST /`, `GET /my-claims`, `GET /received`, `GET /:id`, `PATCH /:id/approve`, `PATCH /:id/reject`, `PATCH /:id/cancel`)
- **Notifications**: `/api/v1/notifications` (`GET /`, `PATCH /mark-all-read`, `PATCH /:id/read`, `PATCH /:id/unread`, `DELETE /:id`)
- **Reports**: `/api/v1/reports`
- **Admin**: `/api/v1/admin` (`analytics`, `users`, `users/:id/suspend`, `users/:id/role`, `lost-items`, `found-items`, `claims`, `activity-logs`)

## Setup & Commands

```powershell
cd unilost-backend
copy .env.example .env
npm install
npm run dev      # Start dev server on http://localhost:5000/api/v1
npm run build    # Compile TypeScript to dist/
npm test         # Run unit + integration tests (uses local MongoDB unilost_test DB)
```

Import `UniLost.postman_collection.json` into Postman to explore every endpoint.

## Smart Matching Weights (Configurable in `.env`)

- Category Similarity: `30%` (`MATCH_WEIGHT_CATEGORY`)
- Title Similarity: `25%` (`MATCH_WEIGHT_TITLE`)
- Description Similarity: `20%` (`MATCH_WEIGHT_DESCRIPTION`)
- Location Similarity: `15%` (`MATCH_WEIGHT_LOCATION`)
- Date Proximity: `10%` (`MATCH_WEIGHT_DATE`)

> Note: Matching produces weighted candidate similarity scores (0–100) with explanations, not proof that two items are identical.

## Transactions Note

Claim approval updates the claim, sets the item status to `Returned`, and rejects competing pending claims inside a MongoDB transaction. If running against a standalone local MongoDB instance (non-replica set), it cleanly falls back to atomic sequential operations.
