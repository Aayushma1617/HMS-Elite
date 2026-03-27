const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });
  const [rows] = await connection.query('SELECT name, email, role FROM residents ORDER BY created_at DESC LIMIT 5');
  console.log('Last 5 residents:');
  console.table(rows);
  await connection.end();
}
check();
