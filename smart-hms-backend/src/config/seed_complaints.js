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
    console.log('Clearing old complaints...');
    await connection.query('DELETE FROM complaints');

    console.log('Seeding 3 complaints...');
    const complaints = [
      [
        1, // Aayusha
        'maintenance',
        'Ceiling Fan Noise',
        'The fan in Room 101 is creating a clicking sound when running at full speed. Please check the motor.',
        'open'
      ],
      [
        2, // Binita
        'other',
        'Weak Wi-Fi Signal',
        'The Wi-Fi is barely reachable in the corner of Room 102. Streaming lectures is becoming difficult.',
        'in_progress'
      ],
      [
        3, // Chitra
        'maintenance',
        'Bathroom Tap Leakage',
        'The tap in the shared bathroom of the 1st floor is leaking water continuously. Highly wasteful!',
        'open'
      ]
    ];

    await connection.query(
      'INSERT INTO complaints (resident_id, category, subject, description, status) VALUES ?',
      [complaints]
    );

    console.log('✅ Complaints seeded successfully!');
  } catch (err) {
    console.error('❌ Error seeding complaints:', err.message);
  } finally {
    await connection.end();
  }
}

seed();
