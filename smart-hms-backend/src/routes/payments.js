const express = require('express');
const db      = require('../config/db');
const auth = require('../middleware/authMiddleware');
const router  = express.Router();

// GET all payments
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, r.name AS resident_name, r.email AS resident_email, rm.room_number
      FROM payments p
      JOIN residents r ON p.resident_id = r.id
      LEFT JOIN rooms rm ON r.room_id = rm.id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET payments for logged-in resident
router.get('/my-payments', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM payments WHERE resident_id=? ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET payments for one resident (Admin/Staff only)
router.get('/resident/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM payments WHERE resident_id=? ORDER BY created_at DESC`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET dues (unpaid)
router.get('/dues', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, r.name AS resident_name, rm.room_number
      FROM payments p
      JOIN residents r ON p.resident_id = r.id
      LEFT JOIN rooms rm ON r.room_id = rm.id
      WHERE p.status = 'pending'
      ORDER BY p.due_date ASC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST add payment
router.post('/', auth, async (req, res) => {
  const { resident_id, amount, payment_type, payment_method, due_date, description } = req.body;
  if (!resident_id || !amount)
    return res.status(400).json({ error: 'Resident ID and amount are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO payments (resident_id, amount, payment_type, payment_method, due_date, description, status)
       VALUES (?,?,?,?,?,?,'pending')`,
      [resident_id, amount, payment_type||'rent', payment_method||'cash', due_date||null, description||null]
    );
    res.status(201).json({ message: 'Payment record created', id: result.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT mark payment as paid
router.put('/:id/pay', auth, async (req, res) => {
  const { payment_method } = req.body;
  try {
    await db.query(
      `UPDATE payments SET status='paid', payment_date=NOW(), payment_method=? WHERE id=?`,
      [payment_method||'cash', req.params.id]
    );
    res.json({ message: 'Payment marked as paid' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE payment
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM payments WHERE id=?', [req.params.id]);
    res.json({ message: 'Payment deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;