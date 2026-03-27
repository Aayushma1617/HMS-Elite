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
    console.log('Clearing old notices...');
    await connection.query('DELETE FROM notices');

    console.log('Seeding 2 notices...');
    const notices = [
      [
        1, // admin_id
        'Welcome to HMS Elite Girls Hostel! 🌸',
        'We are thrilled to have you here. Please make sure to read the security guidelines and reach out to the warden for any assistance. Our community is built on mutual respect and safety.',
        'high',
        new Date(Date.now() + 30*24*60*60*1000) // 30 days expiry
      ],
      [
        1, // admin_id
        'Maintenance Alert: Water Supply 🚿',
        'Routine maintenance is scheduled for this Sunday. Water supply across all floors will be temporarily suspended between 10:00 AM and 01:00 PM. Please plan accordingly.',
        'normal',
        new Date(Date.now() + 2*24*60*60*1000) // 2 days expiry
      ]
    ];

    await connection.query(
      'INSERT INTO notices (admin_id, title, content, priority, expiry_date) VALUES ?',
      [notices]
    );

    console.log('✅ Notices posted successfully!');
  } catch (err) {
    console.error('❌ Error seeding notices:', err.message);
  } finally {
    await connection.end();
  }
}

seed();
