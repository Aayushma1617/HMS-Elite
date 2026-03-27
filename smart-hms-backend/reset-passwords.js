const bcrypt = require('bcryptjs');
const db = require('./src/config/db');

async function resetPasswords() {
  const hash = await bcrypt.hash('resident123', 10);
  await db.query('UPDATE users SET password_hash = ?', [hash]);
  console.log('All passwords reset to: resident123');
  console.log('Hash used:', hash);
  process.exit();
}

resetPasswords();