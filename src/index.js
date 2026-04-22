require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const inventoryRoutes = require('./routes/inventory');

const app = express();

// ── Connect to MongoDB ───────────────────────────────
connectDB();

// ── Middleware ───────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || '*', // set your frontend URL in production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

// ── Start server (local dev) ──────────────────────────
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

// ── Export for Vercel serverless ──────────────────────
module.exports = app;
