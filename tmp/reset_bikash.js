const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: __dirname + '/../smart-hms-backend/.env' });

async function reset() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    const hashed = await bcrypt.hash('12345678', 10);
    const [result] = await connection.query('UPDATE residents SET password = ? WHERE email = ?', [hashed, 'bikash@hostel.com']);
    console.log(`✅ Updated ${result.affectedRows} rows. Bikash password is now: 12345678`);
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await connection.end();
  }
}

reset();
