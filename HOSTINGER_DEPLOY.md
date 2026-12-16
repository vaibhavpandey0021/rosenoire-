# Deploying ROSENOIRE on Hostinger

ROSENOIRE is a full-stack Node.js (Express) + React (Vite) application. Use **Hostinger Node.js Web Hosting** (Business/Cloud plans) or a **Hostinger VPS**.

## 1. Environment Variables
Create a `.env` file (or configure variables in Hostinger hPanel -> Environment Variables):

- `NODE_ENV=production`
- `PORT=3000` (or the port assigned by Hostinger)
- `APP_URL=https://yourdomain.com`
- `ALLOWED_ORIGINS=https://www.yourdomain.com` (optional, comma-separated)
- `ADMIN_PASSCODE=<your-strong-passcode>` (optional; if omitted, claim it on first visit to `/admin`)
- `DATA_DIR=/path/to/persistent-data` (optional; defaults to `./data` in the project root)

## 2. Option A — Hostinger Node.js Web App (hPanel / Git)
1. Select **Node.js >= 20** (Node 22 recommended).
2. **Build command**: `npm run build`
   - Builds the Vite frontend to `dist/` and compiles the production server to `dist/server.mjs`.
3. **Start command**: `npm run start:hostinger` (or `npm start` on Node 22.6+).
4. **Entry file** (if requested by hPanel): `dist/server.mjs`.

## 3. Option B — Hostinger VPS (PM2 + Nginx)
1. Upload the project or pull from Git, then run:
   ```bash
   npm install
   npm run build
   pm2 start ecosystem.config.cjs
   pm2 save
   ```
2. Configure Nginx as a reverse proxy forwarding `https://yourdomain.com` to `http://127.0.0.1:3000` with standard `Host`, `X-Forwarded-Host`, and `X-Forwarded-Proto` headers.

## 4. Enable Google Sign-In on Your Custom Domain
In **Firebase Console -> Authentication -> Settings -> Authorized domains**, add `yourdomain.com` and `www.yourdomain.com`.
