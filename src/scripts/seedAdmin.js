/**
 * Run with: node src/scripts/seedAdmin.js
 * Ensure .env exists and MONGODB_URI is set.
 */
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;
const SALT_ROUNDS = 12;

async function main() {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to DB');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const hostEmail = process.env.HOST_EMAIL || 'host@example.com';
  const adminExists = await User.findOne({ email: adminEmail }).exec();
  if (!adminExists) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'AdminPass123', SALT_ROUNDS);
    const admin = new User({
      username: 'Admin',
      email: adminEmail,
      password: hash,
      role: 'admin',
      points: 1
    });
    await admin.save();
    console.log('Admin created:', admin._id);
  } else {
    console.log('Admin exists');
  }
  const hostExists = await User.findOne({ email: hostEmail }).exec();
  if (!hostExists) {
    const hash = await bcrypt.hash(process.env.HOST_PASSWORD || 'HostPass123', SALT_ROUNDS);
    const host = new User({
      username: 'Host',
      email: hostEmail,
      password: hash,
      role: 'host',
      points: 1
    });
    await host.save();
    console.log('Host created:', host._id);
  } else {
    console.log('Host exists');
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
