// routes/contact.js — POST /api/contact
const express = require('express');
const router = express.Router();
const db = require('../db');

// Simple input sanitiser (no extra deps needed)
function sanitize(str = '', maxLen = 500) {
  return String(str).trim().slice(0, maxLen);
}

// Basic email format check
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * POST /api/contact
 * Body: { name, email, subject, message }
 */
router.post('/', async (req, res) => {
  try {
    const name    = sanitize(req.body.name,    120);
    const email   = sanitize(req.body.email,   200);
    const subject = sanitize(req.body.subject, 250);
    const message = sanitize(req.body.message, 3000);

    // Validation
    const errors = [];
    if (!name)                  errors.push('Name is required.');
    if (!email)                 errors.push('Email is required.');
    else if (!isValidEmail(email)) errors.push('Invalid email address.');
    if (!subject)               errors.push('Subject is required.');
    if (!message)               errors.push('Message is required.');
    if (message.length < 10)    errors.push('Message must be at least 10 characters.');

    if (errors.length) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress || null;

    await db.query(
      `INSERT INTO contact_messages (name, email, subject, message, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [name, email, subject, message, ip]
    );

    return res.status(201).json({ success: true, message: 'Message received. Thank you!' });
  } catch (err) {
    console.error('Contact route error:', err.message);
    return res.status(500).json({ error: 'Internal server error. Please try again later.' });
  }
});

/**
 * GET /api/contact
 * Returns recent messages (protected by API key)
 */
router.get('/', async (req, res) => {
  const key = req.headers['x-api-key'];
  if (!key || key !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }
  try {
    const result = await db.query(
      'SELECT id, name, email, subject, LEFT(message, 100) AS preview, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 50'
    );
    return res.json({ messages: result.rows });
  } catch (err) {
    console.error('Fetch messages error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
