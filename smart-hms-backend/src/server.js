const express = require('express');
const cors    = require('cors');
const path    = require('path');
const esewaRoutes = require('./routes/esewaRoutes');
const khaltiRoutes = require('./routes/khaltiRoutes');
require('dotenv').config();

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/residents',   require('./routes/residents'));
app.use('/api/rooms',       require('./routes/rooms'));
app.use('/api/payments',    require('./routes/payments'));
app.use('/api/complaints',  require('./routes/complaints'));
app.use('/api/notices',     require('./routes/notices'));
app.use('/api/dashboard',   require('./routes/dashboard'));
app.use('/api/esewa', esewaRoutes);
app.use('/api/khalti', khaltiRoutes);
app.use('/api/documents',   require('./routes/documents'));

// ── Health check ─────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Smart Hostel API running' }));

// ── Start ────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('╔══════════════════════════════════════════╗');
  console.log(`║  Smart Hostel API → http://localhost:${PORT}  ║`);
  console.log('╚══════════════════════════════════════════╝');
});