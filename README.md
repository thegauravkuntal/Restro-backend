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

## Modules
Auth & roles, users, categories, menu, tables, orders (auto bill generation, KOT status, waiter-view), customers, inventory, suppliers, purchases, reservations, settings, dashboard summary & reports.
