const express = require('express');
const db      = require('../config/db');
const auth = require('../middleware/authMiddleware');
const router  = express.Router();

// GET /api/dashboard — all summary stats in one call
router.get('/', auth, async (req, res) => {
  try {
    const [[{ total_residents }]]   = await db.query(`SELECT COUNT(*) AS total_residents FROM residents WHERE status='active'`);
    const [[{ total_rooms }]]       = await db.query(`SELECT COUNT(*) AS total_rooms FROM rooms`);
    const [[{ available_rooms }]]   = await db.query(`SELECT COUNT(*) AS available_rooms FROM rooms WHERE status='available'`);
    const [[{ occupied_rooms }]]    = await db.query(`SELECT COUNT(*) AS occupied_rooms FROM rooms WHERE status='occupied'`);
    const [[{ pending_payments }]]  = await db.query(`SELECT COUNT(*) AS pending_payments FROM payments WHERE status='pending'`);
    const [[{ total_collected }]]   = await db.query(`SELECT COALESCE(SUM(amount),0) AS total_collected FROM payments WHERE status='paid'`);
    const [[{ open_complaints }]]   = await db.query(`SELECT COUNT(*) AS open_complaints FROM complaints WHERE status='open'`);
    const [[{ total_notices }]]     = await db.query(`SELECT COUNT(*) AS total_notices FROM notices`);

    // Recent activity
    const [recent_residents] = await db.query(
      `SELECT id, name, email, created_at FROM residents ORDER BY created_at DESC LIMIT 5`
    );
    const [recent_payments] = await db.query(`
      SELECT p.amount, p.status, p.created_at, r.name AS resident_name
      FROM payments p JOIN residents r ON p.resident_id=r.id
      ORDER BY p.created_at DESC LIMIT 5
    `);

    res.json({
      stats: {
        total_residents, total_rooms, available_rooms, occupied_rooms,
        pending_payments, total_collected, open_complaints, total_notices
      },
      recent_residents,
      recent_payments
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;