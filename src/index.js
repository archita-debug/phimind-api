require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const inventoryRoutes = require('./routes/inventory');

const app = express();

app.get('/debug', (req, res) => {
  res.json({
    hasMongoUri: !!process.env.MONGODB_URI,
    uriStart: process.env.MONGODB_URI?.substring(0, 20) + '...',
    nodeEnv: process.env.NODE_ENV,
  });
});

// ── Middleware ───────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── DB connection middleware ─────────────────────────
// Connect per-request so Vercel serverless always has a live connection.
// The cached connection in db.js means this is instant on warm invocations.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB connection failed:', err.message);
    return res.status(500).json({ message: 'Database connection failed. Please try again.' });
  }
});

// ── Routes ───────────────────────────────────────────
app.use('/auth', authRoutes);
app.use('/inventory', inventoryRoutes);

// ── Health check ─────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'PhiMind API is running 🚀' });
});

// ── 404 handler ──────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` });
});

// ── Global error handler ─────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

// ── Local dev only ───────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

// ── Export for Vercel ────────────────────────────────
module.exports = app;
