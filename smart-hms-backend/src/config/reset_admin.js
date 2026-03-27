const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function reset() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    const hashed = await bcrypt.hash('admin123', 10);
    await connection.query('UPDATE admins SET password = ? WHERE email = ?', [hashed, 'admin@hostel.com']);
    console.log('✅ Admin password reset to: admin123');
  } catch (err) {
    console.error('❌ Error resetting admin password:', err.message);
  } finally {
    await connection.end();
  }
}

reset();
