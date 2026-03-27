const express = require('express');
const db      = require('../config/db');
const auth = require('../middleware/authMiddleware');
const router  = express.Router();

// GET all rooms
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT rm.*, 
        COUNT(r.id) AS current_occupants,
        GROUP_CONCAT(r.name SEPARATOR ', ') AS resident_names
      FROM rooms rm
      LEFT JOIN residents r ON r.room_id = rm.id AND r.status = 'active'
      GROUP BY rm.id
      ORDER BY rm.room_number
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET available rooms only
router.get('/available', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM rooms WHERE status='available' ORDER BY room_number`);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET single room
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM rooms WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Room not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST add room
router.post('/', auth, async (req, res) => {
  const { room_number, room_type, floor, capacity, monthly_rent, amenities } = req.body;
  if (!room_number || !room_type)
    return res.status(400).json({ error: 'Room number and type are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO rooms (room_number, room_type, floor, capacity, monthly_rent, amenities, status)
       VALUES (?,?,?,?,?,?,'available')`,
      [room_number, room_type, floor||1, capacity||1, monthly_rent||0, amenities||null]
    );
    res.status(201).json({ message: 'Room added', id: result.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT update room
router.put('/:id', auth, async (req, res) => {
  const { room_number, room_type, floor, capacity, monthly_rent, amenities, status } = req.body;
  try {
    await db.query(
      `UPDATE rooms SET room_number=?,room_type=?,floor=?,capacity=?,monthly_rent=?,amenities=?,status=? WHERE id=?`,
      [room_number, room_type, floor||1, capacity||1, monthly_rent||0, amenities||null, status||'available', req.params.id]
    );
    res.json({ message: 'Room updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE room
router.delete('/:id', auth, async (req, res) => {
  try {
    const [occupied] = await db.query(`SELECT id FROM residents WHERE room_id=? AND status='active'`, [req.params.id]);
    if (occupied.length) return res.status(400).json({ error: 'Cannot delete an occupied room' });
    await db.query('DELETE FROM rooms WHERE id=?', [req.params.id]);
    res.json({ message: 'Room deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST book room (for visitors)
router.post('/book', auth, async (req, res) => {
  const { room_id } = req.body;
  if (!room_id) return res.status(400).json({ error: 'Room ID is required' });
  
  try {
    // 1. Check room exists and is available
    const [rooms] = await db.query('SELECT * FROM rooms WHERE id = ? AND status = "available"', [room_id]);
    if (!rooms.length) return res.status(400).json({ error: 'Room is not available' });
    const room = rooms[0];

    // 2. Assign user (as resident with pending status)
    await db.query(`UPDATE residents SET room_id = ?, status = "pending_approval", role = "resident" WHERE id = ?`, [room_id, req.user.id]);
    
    // 3. Mark room as occupied or booked (we'll use occupied to prevent others)
    await db.query(`UPDATE rooms SET status = "occupied" WHERE id = ?`, [room_id]);

    // 4. Create a payment record for the rent
    const [payResult] = await db.query(
      `INSERT INTO payments (resident_id, amount, payment_type, status, due_date, description)
       VALUES (?, ?, 'rent', 'pending', ?, ?)`,
      [req.user.id, room.monthly_rent, new Date(), `Initial booking for Room ${room.room_number}`]
    );

    res.json({ 
      message: 'Room booked! Please complete the payment to finalize your stay.', 
      payment_id: payResult.insertId,
      amount: room.monthly_rent
    });

  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;