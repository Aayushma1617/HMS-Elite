const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../config/db');
const router   = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt:', email);
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });
  try {
    // 1. Check admins
    let [rows] = await db.query('SELECT * FROM admins WHERE email = ?', [email]);
    let user = rows[0];
    let role = 'admin';

    // 2. If not admin, check residents
    if (!user) {
      [rows] = await db.query('SELECT * FROM residents WHERE email = ? AND status="active"', [email]);
      if (rows.length) {
        user = rows[0];
        role = 'resident';
      }
    }

    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role || role },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '24h' }
    );
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role || role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register (for residents)
router.post('/register', async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  if (!name || !email || !password || !phone)
    return res.status(400).json({ error: 'All fields required' });
  try {
    const [exists] = await db.query('SELECT id FROM residents WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO residents (name, email, phone, password, status, role) VALUES (?,?,?,?,?,?)',
      [name, email, phone, hashed, 'active', 'visitor']);
    res.status(201).json({ message: 'Visitor registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/auth/change-password (requires auth)
router.put('/change-password', require('../middleware/authMiddleware'), async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: 'Both old and new password required' });
  }

  try {
    // 1. Find user in admins & residents
    let [rows] = await db.query('SELECT password FROM admins WHERE id = ? AND email = ?', [req.user.id, req.user.email]);
    let table = 'admins';

    if (!rows.length) {
      [rows] = await db.query('SELECT password FROM residents WHERE id = ? AND email = ?', [req.user.id, req.user.email]);
      table = 'residents';
    }

    if (!rows.length) return res.status(404).json({ error: 'User not found' });

    const user = rows[0];

    // 2. Check old password
    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) return res.status(401).json({ error: 'Current password incorrect' });

    // 3. Hash & update
    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query(`UPDATE ${table} SET password = ? WHERE id = ?`, [hashed, req.user.id]);

    res.json({ message: 'Password updated successfully' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;