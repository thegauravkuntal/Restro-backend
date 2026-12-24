# Restrosoft — Backend

Express + Mongoose + JWT API for **Restrosoft** (AIVENSYS Software Solutions).

## Run locally

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env
# edit .env: MONGO_URI, JWT_SECRET
npm run seed           # optional: load demo data (npm run seed -- --clear to reset)
npm run dev            # or npm start
```

Runs on `http://localhost:5000`. MongoDB must be running locally or via Atlas.

Requires the companion frontend: https://github.com/thegauravkuntal/Resto-frontend

## Environment variables (`.env`, gitignored)
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/restrosoft
CLIENT_URL=http://localhost:5173
JWT_SECRET=change_this_secret
```

## Deploy on Vercel
1. Create a free **MongoDB Atlas** cluster (Network Access → `0.0.0.0/0`), get the `mongodb+srv://...` URI.
2. Import `thegauravkuntal/Restro-backend` in Vercel (Root Directory: repo root).
3. Add Environment Variables: `MONGO_URI` (Atlas URI), `JWT_SECRET` (any long random string), `CLIENT_URL` (your frontend Vercel URL).
4. Deploy, then seed the deployed DB once by temporarily setting `MONGO_URI` to the Atlas URI in your local `.env` and running `npm run seed` (then restore local URI).

## Modules
Auth & roles, users, categories, menu, tables, orders (auto bill generation, KOT status, waiter-view), customers, inventory, suppliers, purchases, reservations, settings, dashboard summary & reports.
