const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const router = express.Router();

// Helper: generate JWT token
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// ── POST /auth/register ──────────────────────────────
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Invalid email format').normalizeEmail(),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
      .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
      .matches(/\d/).withMessage('Password must contain a number'),
    body('role')
      .isIn(['ADMIN', 'STAFF']).withMessage('Role must be ADMIN or STAFF'),
  ],
  async (req, res) => {
    // Validate inputs
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { email, password, role } = req.body;

    try {
      // Check if email already exists
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: 'Email already registered.' });
      }

      const user = await User.create({ email, password, role });

      return res.status(201).json({
        message: 'Account created successfully.',
        user: { id: user._id, email: user.email, role: user.role },
      });
    } catch (error) {
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

// ── POST /auth/login ─────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Invalid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = signToken(user._id);

      return res.status(200).json({
        message: 'Login successful.',
        token,
        user: { id: user._id, email: user.email, role: user.role },
      });
    } catch (error) {
      return res.status(500).json({ message: 'Server error. Please try again.' });
    }
  }
);

module.exports = router;
