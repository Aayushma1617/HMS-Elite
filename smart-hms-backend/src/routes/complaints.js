const express = require('express');
const db      = require('../config/db');
const auth = require('../middleware/authMiddleware');
const router  = express.Router();

// GET all complaints
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, r.name AS resident_name, r.email, rm.room_number
      FROM complaints c
      JOIN residents r ON c.resident_id = r.id
      LEFT JOIN rooms rm ON r.room_id = rm.id
      ORDER BY c.created_at DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST file a complaint
router.post('/', auth, async (req, res) => {
  const { resident_id, category, subject, description } = req.body;
  if (!resident_id || !subject || !description)
    return res.status(400).json({ error: 'Resident ID, subject and description are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO complaints (resident_id, category, subject, description, status)
       VALUES (?,?,?,?,'open')`,
      [resident_id, category||'general', subject, description]
    );
    res.status(201).json({ message: 'Complaint filed', id: result.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT update complaint status
router.put('/:id/status', auth, async (req, res) => {
  const { status, admin_response } = req.body;
  const validStatuses = ['open','in_progress','resolved','closed'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ error: 'Invalid status' });
  try {
    await db.query(
      `UPDATE complaints SET status=?, admin_response=?, updated_at=NOW() WHERE id=?`,
      [status, admin_response||null, req.params.id]
    );
    res.json({ message: 'Complaint status updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE complaint
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM complaints WHERE id=?', [req.params.id]);
    res.json({ message: 'Complaint deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
