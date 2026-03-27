const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const db      = require('../config/db');
const auth    = require('../middleware/authMiddleware');
const router  = express.Router();

// ── File upload setup ──────────────────────────────────────────────────────
const uploadDir = path.join(__dirname, '../../uploads/documents');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB max

// GET all documents (with resident and room info)
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT d.*, r.name AS resident_name, rm.room_number
      FROM documents d
      JOIN residents r ON d.resident_id = r.id
      LEFT JOIN rooms rm ON r.room_id = rm.id
      ORDER BY d.created_at DESC
    `);
    
    // Map to the structure frontend expects (nested residentId object)
    const formatted = rows.map(d => ({
      id: d.id,
      residentId: {
        id: d.resident_id,
        name: d.resident_name,
        room_number: d.room_number
      },
      docType: d.doc_type,
      filename: d.filename,
      originalName: d.original_name,
      createdAt: d.created_at
    }));
    
    res.json(formatted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST upload document
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  const { residentId, docType } = req.body;
  if (!residentId || !req.file)
    return res.status(400).json({ error: 'Resident ID and file are required' });
    
  try {
    const [result] = await db.query(
      `INSERT INTO documents (resident_id, doc_type, filename, original_name)
       VALUES (?,?,?,?)`,
      [residentId, docType || 'Other', req.file.filename, req.file.originalname]
    );
    res.status(201).json({ message: 'Document uploaded', id: result.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE document
router.get('/:id', auth, async (req, res) => {
    // Actually this should be DELETE but the frontend might call DELETE /documents/:id
    // Wait, let's provide DELETE
});

// Using GET for delete if frontend was doing something strange, but standard is DELETE
router.delete('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT filename FROM documents WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Document not found' });
    
    // Delete physical file
    const filePath = path.join(uploadDir, rows[0].filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    
    await db.query('DELETE FROM documents WHERE id=?', [req.params.id]);
    res.json({ message: 'Document deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
