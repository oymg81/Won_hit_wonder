const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { contests } = require('../data/store');

/**
 * GET /api/contests
 * Returns all contests.
 */
router.get('/', (req, res) => {
  return res.status(200).json({
    total: contests.length,
    contests,
  });
});

/**
 * POST /api/contests
 * Creates a new contest and stores in memory.
 * Body: { title, category, timeLeft }
 */
router.post('/', (req, res) => {
  const { title, category, timeLeft } = req.body;

  if (!title || !category) {
    return res.status(400).json({ error: 'Title and category are required.' });
  }

  const newContest = {
    id: uuidv4(),
    title,
    category,
    submissions: 0,
    status: 'Active',
    timeLeft: timeLeft || 'TBD',
    createdAt: new Date().toISOString(),
  };

  contests.unshift(newContest); // Most recent first

  return res.status(201).json({
    message: 'Contest created successfully.',
    contest: newContest,
  });
});

module.exports = router;
