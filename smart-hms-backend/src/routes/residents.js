const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const db      = require('../config/db');
const auth = require('../middleware/authMiddleware');
const router  = express.Router();

// ── File upload setup ──────────────────────────────────────────────────────
const uploadDir = path.join(__dirname, '../../uploads/residents');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB max

// GET authenticated resident's room info
router.get('/my-room', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT rm.* 
      FROM residents r
      JOIN rooms rm ON r.room_id = rm.id
      WHERE r.id = ?`, [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'No room assigned' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET all residents
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, rm.room_number, rm.room_type
      FROM residents r
      LEFT JOIN rooms rm ON r.room_id = rm.id
      ORDER BY r.created_at DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET single resident
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, rm.room_number, rm.room_type
      FROM residents r
      LEFT JOIN rooms rm ON r.room_id = rm.id
      WHERE r.id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Resident not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST create resident
router.post('/', auth, upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'id_proof', maxCount: 1 }
]), async (req, res) => {
  const { name, email, phone, room_id, check_in_date, emergency_contact, address } = req.body;
  if (!name || !email || !phone)
    return res.status(400).json({ error: 'Name, email and phone are required' });
  try {
    const photo    = req.files?.photo?.[0]?.filename    || null;
    const id_proof = req.files?.id_proof?.[0]?.filename || null;
    const [result] = await db.query(
      `INSERT INTO residents (name, email, phone, room_id, check_in_date, emergency_contact, address, photo, id_proof)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [name, email, phone, room_id || null, check_in_date || null, emergency_contact || null, address || null, photo, id_proof]
    );
    // Mark room as occupied
    if (room_id) await db.query(`UPDATE rooms SET status='occupied' WHERE id=?`, [room_id]);
    res.status(201).json({ message: 'Resident added', id: result.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT update resident
router.put('/:id', auth, upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'id_proof', maxCount: 1 }
]), async (req, res) => {
  const { name, email, phone, room_id, check_in_date, check_out_date, emergency_contact, address, status, role } = req.body;
  try {
    const [existing] = await db.query('SELECT * FROM residents WHERE id=?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ error: 'Resident not found' });

    const photo    = req.files?.photo?.[0]?.filename    || existing[0].photo;
    const id_proof = req.files?.id_proof?.[0]?.filename || existing[0].id_proof;

    await db.query(
      `UPDATE residents SET name=?,email=?,phone=?,room_id=?,check_in_date=?,check_out_date=?,
       emergency_contact=?,address=?,status=?,role=?,photo=?,id_proof=? WHERE id=?`,
      [name, email, phone, room_id||null, check_in_date||null, check_out_date||null,
       emergency_contact||null, address||null, status||'active', role||existing[0].role, photo, id_proof, req.params.id]
    );

    // Handle room status changes
    if (existing[0].room_id && existing[0].room_id !== parseInt(room_id))
      await db.query(`UPDATE rooms SET status='available' WHERE id=?`, [existing[0].room_id]);
    if (room_id) await db.query(`UPDATE rooms SET status='occupied' WHERE id=?`, [room_id]);
    if (status === 'checked_out' && existing[0].room_id)
      await db.query(`UPDATE rooms SET status='available' WHERE id=?`, [existing[0].room_id]);

    res.json({ message: 'Resident updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE resident
router.delete('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT room_id FROM residents WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Resident not found' });
    if (rows[0].room_id)
      await db.query(`UPDATE rooms SET status='available' WHERE id=?`, [rows[0].room_id]);
    await db.query('DELETE FROM residents WHERE id=?', [req.params.id]);
    res.json({ message: 'Resident deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;