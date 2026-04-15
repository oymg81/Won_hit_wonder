const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { users } = require('../data/store');

/**
 * POST /api/auth/login
 * Validates email + password against in-memory users.
 */
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  // Simulate a JWT token (string UUID for Phase 1)
  const token = `mock-token-${uuidv4()}`;

  return res.status(200).json({
    message: 'Login successful.',
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

/**
 * POST /api/auth/register
 * Creates a new user and stores in memory.
 */
router.post('/register', (req, res) => {
  const { name, email, password, phone, dateOfBirth } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  const existing = users.find(u => u.email === email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: uuidv4(),
    name,
    email,
    password,
    phone:       phone       || null,
    dateOfBirth: dateOfBirth || null,
    role: 'consumer',
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  const token = `mock-token-${uuidv4()}`;

  return res.status(201).json({
    message: 'Account created successfully.',
    token,
    user: {
      id:    newUser.id,
      name:  newUser.name,
      email: newUser.email,
      role:  newUser.role,
    },
  });
});

module.exports = router;
