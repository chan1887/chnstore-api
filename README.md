# CH$NSTORE API

Zero-dependency full-stack Node.js e-commerce API and frontend.

## Features
- **Persistent JSON Database** (`data/db.json` via `src/config/db.js`) — products and orders persist across restarts. On Render, point `DB_PATH` to a Persistent Disk (e.g., `/var/data/db.json`), or swap `src/config/db.js` for PostgreSQL/MongoDB.
- **JWT Admin Auth** (`POST /api/auth/login`) — HMAC-SHA256 signed tokens protecting `POST`/`PUT`/`DELETE /api/products` and `GET /api/orders`.
- **Real Orders & Stock Deduction** (`POST /api/orders`) — validates stock and hourly gift code server-side, saves the order, decrements product `qty`, and records `paymentMethod` (`cod`, `khqr`, `stripe`).
- **Optimized Images (CDN)** — upload compressed product images to **Cloudinary** or **AWS S3** and save their `https://` URL in each product's `image` field.
- **Automated Tests** — run `npm test` (uses Node's built-in `node:test` runner).

## Environment Variables
See `.env.example`:
- `PORT` (default `3000`)
- `JWT_SECRET` (set a long random secret in production)
- `ADMIN_EMAIL` (default `admin@chnstore.com`)
- `ADMIN_PASSWORD` (default `admin1234`)
- `DB_PATH` (optional custom path for `db.json`)

## Scripts
```powershell
npm start   # Start server
npm run dev # Auto-reload in development
npm test    # Run automated API tests
```
