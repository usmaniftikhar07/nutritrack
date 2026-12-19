// Run once:  npm run seed-admin
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/db');

(async () => {
  const email = 'admin@nutritrack.com';
  const hash = await bcrypt.hash('admin123', 10);
  await db.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin'`, [email, hash]);
  console.log('Admin ready -> email: admin@nutritrack.com  password: admin123');
  process.exit(0);
})();
