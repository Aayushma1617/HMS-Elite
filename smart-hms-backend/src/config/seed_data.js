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

  try {
    console.log('Clearing old data...');
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    await connection.query('TRUNCATE TABLE rooms');
    await connection.query('TRUNCATE TABLE residents');
    await connection.query('TRUNCATE TABLE payments');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('Seeding 20 rooms...');
    const rooms = [];
    const types = ['single', 'double', 'triple', 'dormitory'];
    const rents = { single: 8500, double: 6500, triple: 5000, dormitory: 3500 };
    const capacities = { single: 1, double: 2, triple: 3, dormitory: 6 };

    for (let i = 1; i <= 20; i++) {
        const floor = Math.ceil(i / 5);
        const roomNum = `${floor}0${(i % 5 === 0 ? 5 : i % 5)}`;
        const type = types[i % 4];
        const status = i <= 11 ? 'occupied' : 'available';
        
        rooms.push([
            roomNum,
            type,
            floor,
            capacities[type],
            rents[type],
            'WiFi, fan, double bed, study table, wooden cupboard',
            status
        ]);
    }

    await connection.query(
      'INSERT INTO rooms (room_number, room_type, floor, capacity, monthly_rent, amenities, status) VALUES ?',
      [rooms]
    );

    // Get the IDs of the first 11 rooms (which are occupied)
    const [roomRows] = await connection.query('SELECT id FROM rooms WHERE status = "occupied" LIMIT 11');
    const roomIds = roomRows.map(r => r.id);

    console.log('Seeding 11 residents into rooms...');
    const hashed = await bcrypt.hash('12345678', 10);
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
      ['Jyoti Pandey', 'jyoti@hostel.com', '9841000010'],
      ['Kiran Rana', 'kiran@hostel.com', '9841000011']
    ];

    for (let i = 0; i < residents.length; i++) {
      const [name, email, phone] = residents[i];
      const roomId = roomIds[i];
      const [res] = await connection.query(
        'INSERT INTO residents (name, email, phone, password, room_id, status, check_in_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, email, phone, hashed, roomId, 'active', new Date()]
      );
      
      const resId = res.insertId;
      // Rent payment logic: 1-7 are paid, 8-11 are pending
      const rentStatus = i < 7 ? 'paid' : 'pending';
      const rentDate = i < 7 ? new Date() : null;
      
      await connection.query(
        'INSERT INTO payments (resident_id, amount, payment_type, payment_method, status, payment_date, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [resId, 6500, 'rent', 'cash', rentStatus, rentDate, new Date()]
      );

      // Add a mandatory utility bill (Pending for everyone)
      await connection.query(
        'INSERT INTO payments (resident_id, amount, payment_type, payment_method, status, due_date) VALUES (?, ?, ?, ?, ?, ?)',
        [resId, 800, 'utility', 'online', 'pending', new Date(Date.now() + 5*24*60*60*1000)]
      );
    }

    console.log('✅ Final Data Synced: 20 Rooms (11 Occupied) and 11 Residents assigned.');
  } catch (err) {
    console.error('❌ Error during final seeding:', err.message);
  } finally {
    await connection.end();
  }
}

seed();
