/**
 * Won Hit Wonder — In-Memory Data Store
 * Shared state for all routes during Phase 1.
 * Replace with DB queries (PostgreSQL) in Phase 2.
 */

const { v4: uuidv4 } = require('uuid');

// ── Users ──────────────────────────────────────────
const users = [
  {
    id: uuidv4(),
    name: 'Admin User',
    email: 'admin@wonhitwonder.com',
    password: 'admin123',   // plaintext for prototype only
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: 'Demo Artist',
    email: 'user@example.com',
    password: 'password123',
    role: 'consumer',
    createdAt: new Date().toISOString(),
  },
];

// ── Contests ───────────────────────────────────────
const contests = [
  {
    id: uuidv4(),
    title: 'Summer Hits 2024',
    category: 'Pop / Electronic',
    submissions: 342,
    status: 'Active',
    timeLeft: '5 days',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: 'Underground Rap Battle',
    category: 'Hip-Hop',
    submissions: 856,
    status: 'Active',
    timeLeft: '12 hours',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: 'Acoustic Soul Sessions',
    category: 'R&B / Soul',
    submissions: 124,
    status: 'Active',
    timeLeft: '14 days',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: 'Indie Rock Anthems',
    category: 'Rock',
    submissions: 89,
    status: 'Draft',
    timeLeft: null,
    createdAt: new Date().toISOString(),
  },
];

// ── Submissions ────────────────────────────────────
const submissions = [
  {
    id: uuidv4(),
    contestId: contests[0].id,
    user: 'johndoe_beats',
    title: 'Midnight Lo-Fi',
    description: 'Late night vibes.',
    votes: 124,
    media: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=300&fit=crop',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    contestId: contests[0].id,
    user: 'sarah_music',
    title: 'Acoustic Cover - Shape of You',
    description: 'My take on a classic.',
    votes: 89,
    media: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=300&fit=crop',
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    contestId: contests[1].id,
    user: 'dj_nexus',
    title: 'Cyberpunk Drop',
    description: 'Futuristic bass drop.',
    votes: 342,
    media: 'https://images.unsplash.com/photo-1520038410233-7141be7b6f97?w=400&h=300&fit=crop',
    createdAt: new Date().toISOString(),
  },
];

// ── Reports ────────────────────────────────────────
const reports = [
  {
    id: 1,
    submissionTitle: 'Urban Flow - Track 01',
    user: 'mc_urban',
    reporter: 'user_4821',
    reason: 'Copyright Violation',
    urgency: 'high',
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    submissionTitle: 'Bass King Remix',
    user: 'dj_bass',
    reporter: 'user_9043',
    reason: 'Inappropriate Content',
    urgency: 'medium',
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    submissionTitle: 'R&B Nights Vol. 2',
    user: 'rnb_nova',
    reporter: 'user_3371',
    reason: 'Spam / Fake Entry',
    urgency: 'low',
    createdAt: new Date().toISOString(),
  },
];

module.exports = { users, contests, submissions, reports };
