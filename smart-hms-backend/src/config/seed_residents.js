const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  console.log('Clearing old data and seeding 10 residents...');
  await connection.query('SET FOREIGN_KEY_CHECKS = 0');
  await connection.query('DELETE FROM payments');
  await connection.query('DELETE FROM residents');
  await connection.query('UPDATE rooms SET status = "available"');
  await connection.query('SET FOREIGN_KEY_CHECKS = 1');

  try {
    const password = await bcrypt.hash('12345678', 10);
    
    // Get some rooms to assign
    const [rooms] = await connection.query('SELECT id FROM rooms LIMIT 10');
    
    const residents = [
      ['Aayusha Sharma', 'aayusha@hostel.com', '9841000001'],
      ['Binita Thapa', 'binita@hostel.com', '9841000002'],
      ['Chitra Rai', 'chitra@hostel.com', '9841000003'],
      ['Deepa Jha', 'deepa@hostel.com', '9841000004'],
      ['Esha KC', 'esha@hostel.com', '9841000005'],
      ['Farah Khan', 'farah@hostel.com', '9841000006'],
      ['Gita Gurung', 'gita@hostel.com', '9841000007'],
      ['Hema Lama', 'hema@hostel.com', '9841000008'],
      ['Isha Sah', 'isha@hostel.com', '9841000009'],
      ['Jyoti Pandey', 'jyoti@hostel.com', '9841000010']
    ];

    for (let i = 0; i < residents.length; i++) {
      const [name, email, phone] = residents[i];
      const roomId = rooms[i % rooms.length]?.id || null;
      
      const [result] = await connection.query(
        'INSERT INTO residents (name, email, phone, password, room_id, status, check_in_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, email, phone, password, roomId, 'active', new Date()]
      );

      if (roomId) {
        await connection.query('UPDATE rooms SET status = "occupied" WHERE id = ?', [roomId]);
      }
      const residentId = result.insertId;

      // Seed 2 sample payments for each
      await connection.query(
        'INSERT INTO payments (resident_id, amount, payment_type, payment_method, status, due_date) VALUES (?, ?, ?, ?, ?, ?)',
        [residentId, 5000, 'rent', 'cash', 'paid', new Date()]
      );
      await connection.query(
        'INSERT INTO payments (resident_id, amount, payment_type, payment_method, status, due_date) VALUES (?, ?, ?, ?, ?, ?)',
        [residentId, 500, 'utility', 'online', 'pending', new Date(Date.now() + 7*24*60*60*1000)]
      );

      console.log(`✅ Seeded: ${name} (${email}) with 2 payments`);
    }

    console.log('\n✨ All 10 residents seeded successfully!');
    console.log('Login credentials for testing:');
    console.log('Email: aayusha@hostel.com');
    console.log('Password: 12345678');

  } catch (err) {
    console.error('❌ Error seeding residents:', err.message);
  } finally {
    await connection.end();
  }
}

seed();
