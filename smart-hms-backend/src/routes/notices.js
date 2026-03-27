const express = require('express');
const db      = require('../config/db');
const auth = require('../middleware/authMiddleware');
const router  = express.Router();

// GET all notices (public - no auth needed for residents to view)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT n.*, a.name AS posted_by_name
      FROM notices n
      LEFT JOIN admins a ON n.admin_id = a.id
      ORDER BY n.created_at DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST add notice (admin only)
router.post('/', auth, async (req, res) => {
  const { title, content, priority, expiry_date } = req.body;
  if (!title || !content)
    return res.status(400).json({ error: 'Title and content are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO notices (admin_id, title, content, priority, expiry_date)
       VALUES (?,?,?,?,?)`,
      [req.user.id, title, content, priority||'normal', expiry_date||null]
    );
    res.status(201).json({ message: 'Notice posted', id: result.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT update notice
router.put('/:id', auth, async (req, res) => {
  const { title, content, priority, expiry_date } = req.body;
  try {
    await db.query(
      `UPDATE notices SET title=?,content=?,priority=?,expiry_date=? WHERE id=?`,
      [title, content, priority||'normal', expiry_date||null, req.params.id]
    );
    res.json({ message: 'Notice updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE notice
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM notices WHERE id=?', [req.params.id]);
    res.json({ message: 'Notice deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;