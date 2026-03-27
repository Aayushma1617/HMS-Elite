const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../smart-hms-backend/.env' });

async function check() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    const [rows] = await connection.query('SELECT r.id, r.name, r.email, p.id as payment_id, p.amount, p.status FROM residents r LEFT JOIN payments p ON r.id = p.resident_id WHERE r.email = ?', ['bikash@hostel.com']);
    console.log(JSON.stringify(rows, null, 2));
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await connection.end();
  }
}

check();
