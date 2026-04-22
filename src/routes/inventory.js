const express = require('express');
const { body, param, validationResult } = require('express-validator');
const Item = require('../models/Item');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// All inventory routes require a valid JWT
router.use(protect);

// ── GET /inventory/items ─────────────────────────────
// Get all inventory items (ADMIN + STAFF)
router.get('/items', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch items.' });
  }
});

// ── POST /inventory/items ────────────────────────────
// Create a new item (ADMIN only)
router.post(
  '/items',
  restrictTo('ADMIN'),
  [
    body('name').trim().notEmpty().withMessage('Item name is required'),
    body('quantity')
      .isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name, quantity } = req.body;

    try {
      const item = await Item.create({ name, quantity, createdBy: req.user._id });
      return res.status(201).json({ message: 'Item created.', item });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to create item.' });
    }
  }
);

// ── POST /inventory/items/:id/stock-in ───────────────
// Add stock to an item (ADMIN only)
router.post(
  '/items/:id/stock-in',
  restrictTo('ADMIN'),
  [
    param('id').isMongoId().withMessage('Invalid item ID'),
    body('quantity')
      .isInt({ min: 1 }).withMessage('Quantity to add must be at least 1'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    try {
      const item = await Item.findById(req.params.id);
      if (!item) return res.status(404).json({ message: 'Item not found.' });

      item.quantity += Number(req.body.quantity);
      await item.save();

      return res.status(200).json({ message: `Added ${req.body.quantity} units.`, item });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to update stock.' });
    }
  }
);

// ── POST /inventory/items/:id/stock-out ──────────────
// Remove stock from an item (ADMIN + STAFF)
router.post(
  '/items/:id/stock-out',
  [
    param('id').isMongoId().withMessage('Invalid item ID'),
    body('quantity')
      .isInt({ min: 1 }).withMessage('Quantity to use must be at least 1'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    try {
      const item = await Item.findById(req.params.id);
      if (!item) return res.status(404).json({ message: 'Item not found.' });

      const qty = Number(req.body.quantity);
      if (qty > item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock. Available: ${item.quantity}, requested: ${qty}.`,
        });
      }

      item.quantity -= qty;
      await item.save();

      return res.status(200).json({ message: `Used ${qty} units.`, item });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to update stock.' });
    }
  }
);

module.exports = router;
