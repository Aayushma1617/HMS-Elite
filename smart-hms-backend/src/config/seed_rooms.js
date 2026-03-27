const mysql = require('mysql2/promise');
require('dotenv').config();

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    console.log('Clearing old rooms...');
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    await connection.query('TRUNCATE TABLE rooms');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    const rooms = [];
    const types = ['single', 'double', 'triple', 'dormitory'];
    const rents = { single: 8000, double: 6000, triple: 4500, dormitory: 3000 };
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
            'WiFi, fan, bed, study table, cupboard',
            status
        ]);
    }

    await connection.query(
      'INSERT INTO rooms (room_number, room_type, floor, capacity, monthly_rent, amenities, status) VALUES ?',
      [rooms]
    );

    console.log('✅ 20 Rooms seeded successfully! (11 occupied, 9 available)');
  } catch (err) {
    console.error('❌ Error seeding rooms:', err.message);
  } finally {
    await connection.end();
  }
}

seed();
