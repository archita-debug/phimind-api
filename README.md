# PhiMind API

REST API for the PhiMind Inventory Management system built with **Node.js**, **Express**, and **MongoDB**.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (via Mongoose) |
| Auth | JWT (jsonwebtoken) |
| Password | bcryptjs |
| Validation | express-validator |

---

## Project Structure

```
phimind-api/
├── src/
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   ├── middleware/
│   │   └── auth.js         # JWT protect + role guard
│   ├── models/
│   │   ├── User.js         # User schema
│   │   └── Item.js         # Inventory item schema
│   ├── routes/
│   │   ├── auth.js         # /auth/register, /auth/login
│   │   └── inventory.js    # /inventory/items + stock routes
│   └── index.js            # App entry point
├── .env.example
├── package.json
└── README.md
```

---

## Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **OR** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cloud cluster

### 2. Install dependencies
```bash
cd phimind-api
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/phimind   # local
# OR for Atlas:
# MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/phimind
JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRES_IN=7d
```

### 4. Run the server

**Development (auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server starts at: `http://localhost:5000`

---

## API Endpoints

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login and get JWT token |

### Inventory

All inventory routes require: `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/inventory/items` | ADMIN + STAFF | Get all items |
| POST | `/inventory/items` | ADMIN only | Create new item |
| POST | `/inventory/items/:id/stock-in` | ADMIN only | Add stock |
| POST | `/inventory/items/:id/stock-out` | ADMIN + STAFF | Use stock |

---

## Example Requests

### Register
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"Admin123","role":"ADMIN"}'
```

### Login
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"Admin123"}'
```

### Get Items (with token)
```bash
curl http://localhost:5000/inventory/items \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Item
```bash
curl -X POST http://localhost:5000/inventory/items \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"name":"USB Cable","quantity":25}'
```

### Stock In
```bash
curl -X POST http://localhost:5000/inventory/items/ITEM_ID/stock-in \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"quantity":10}'
```

### Stock Out
```bash
curl -X POST http://localhost:5000/inventory/items/ITEM_ID/stock-out \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"quantity":5}'
```

---

## Response Format

### Success (Login)
```json
{
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1...",
  "user": { "id": "...", "email": "admin@test.com", "role": "ADMIN" }
}
```

### Item object
```json
{
  "_id": "64f...",
  "name": "USB Cable",
  "quantity": 25,
  "status": "IN_STOCK",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Error
```json
{ "message": "Invalid email or password." }
```

---

## Status Logic

| Quantity | Status |
|---|---|
| > 10 | `IN_STOCK` |
| 1–10 | `LOW_STOCK` |
| 0 | `OUT_OF_STOCK` |

---

## Connecting to the Frontend

In your frontend `.env` or config, set:
```
API_BASE = http://localhost:5000
```

Then in the PhiMind frontend widget, update:
```js
const API_BASE = 'http://localhost:5000';
```
