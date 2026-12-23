# UniLost

UniLost is a lost-and-found application with a React/Vite frontend and an
Express/TypeScript backend.

## Run locally

1. Make sure MongoDB is running. The backend defaults to
   `mongodb://127.0.0.1:27017/unilost`.
2. Install dependencies once with `npm install` in both `unilost-backend/` and
   `unilost-frontend/`.
3. Run `.\start.ps1` from this folder, or start each app in its own terminal:

   ```powershell
   cd unilost-backend
   npm run dev
   ```

   ```powershell
   cd unilost-frontend
   npm run dev
   ```

The backend health check is at `http://localhost:5000/api/v1/health`. The
frontend is normally at `http://localhost:5173`; if that port is occupied, Vite
selects another available port. Development CORS permits localhost frontend
ports.
