const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { submissions, contests } = require('../data/store');

/**
 * GET /api/submissions
 * Returns all submissions. Optionally filter by contestId.
 * Query: ?contestId=<id>
 */
router.get('/', (req, res) => {
  const { contestId } = req.query;

  const filtered = contestId
    ? submissions.filter(s => s.contestId === contestId)
    : submissions;

  return res.status(200).json({
    total: filtered.length,
    submissions: filtered,
  });
});

/**
 * POST /api/submissions
 * Creates a new submission linked to a contest.
 * Body: { contestId, user, title, description, media }
 */
router.post('/', (req, res) => {
  const { contestId, user, title, description, media } = req.body;

  if (!contestId || !user || !title) {
    return res.status(400).json({ error: 'contestId, user, and title are required.' });
  }

  // Validate contest exists
  const contest = contests.find(c => c.id === contestId);
  if (!contest) {
    return res.status(404).json({ error: 'Contest not found.' });
  }

  const newSubmission = {
    id: uuidv4(),
    contestId,
    user,
    title,
    description: description || '',
    votes: 0,
    media: media || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=300&fit=crop',
    createdAt: new Date().toISOString(),
  };

  submissions.unshift(newSubmission);

  // Increment the contest submission counter
  contest.submissions = (contest.submissions || 0) + 1;

  return res.status(201).json({
    message: 'Submission published successfully.',
    submission: newSubmission,
  });
});

/**
 * POST /api/submissions/:id/vote
 * Toggles a vote on a submission.
 */
router.post('/:id/vote', (req, res) => {
  const submission = submissions.find(s => s.id === req.params.id);

  if (!submission) {
    return res.status(404).json({ error: 'Submission not found.' });
  }

  submission.votes += 1;

  return res.status(200).json({
    message: 'Vote registered.',
    votes: submission.votes,
  });
});

module.exports = router;
