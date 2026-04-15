const express = require('express');
const router = express.Router();
const { reports } = require('../data/store');

/**
 * GET /api/reports
 * Returns all pending reports ordered by urgency.
 */
router.get('/', (req, res) => {
  const urgencyOrder = { high: 0, medium: 1, low: 2 };
  const sorted = [...reports].sort(
    (a, b) => (urgencyOrder[a.urgency] ?? 3) - (urgencyOrder[b.urgency] ?? 3)
  );

  return res.status(200).json({
    total: sorted.length,
    reports: sorted,
  });
});

/**
 * DELETE /api/reports/:id
 * Dismisses (removes) a report by ID.
 */
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = reports.findIndex(r => r.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Report not found.' });
  }

  const removed = reports.splice(index, 1)[0];

  return res.status(200).json({
    message: `Report "${removed.submissionTitle}" dismissed successfully.`,
    removed,
  });
});

module.exports = router;
