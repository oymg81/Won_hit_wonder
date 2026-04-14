/**
 * Won Hit Wonder — Express API Server
 * Phase 1: In-Memory prototype
 *
 * Start:  node server.js
 * Dev:    npm run dev  (requires nodemon)
 */

const express = require('express');
const cors    = require('cors');

const authRoutes        = require('./routes/auth.routes');
const contestsRoutes    = require('./routes/contests.routes');
const submissionsRoutes = require('./routes/submissions.routes');
const reportsRoutes     = require('./routes/reports.routes');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Global Middleware ──────────────────────────────
app.use(cors({
  origin: '*',            // Allow all origins for Phase 1
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// ── Health Check ───────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Won Hit Wonder API',
    version: '1.0.0-alpha',
    timestamp: new Date().toISOString(),
  });
});

// ── Routes ─────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/contests',    contestsRoutes);
app.use('/api/submissions', submissionsRoutes);
app.use('/api/reports',     reportsRoutes);

// ── 404 Handler ────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// ── Global Error Handler ───────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: 'Internal server error.' });
});

// ── Start Server ───────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎤  Won Hit Wonder API running on http://localhost:${PORT}`);
  console.log(`    Health check: http://localhost:${PORT}/api/health\n`);
  console.log('  Available endpoints:');
  console.log('    POST   /api/auth/login');
  console.log('    POST   /api/auth/register');
  console.log('    GET    /api/contests');
  console.log('    POST   /api/contests');
  console.log('    GET    /api/submissions');
  console.log('    POST   /api/submissions');
  console.log('    POST   /api/submissions/:id/vote');
  console.log('    GET    /api/reports');
  console.log('    DELETE /api/reports/:id\n');
});
