// Usage:  ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='strong-pass' npm run create-admin
// Creates a verified admin account, or promotes/updates the existing one with that email.
// Use this to get the first admin; further admins can be promoted from the admin dashboard.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', 'config', 'config.env') });

const mongoose = require('mongoose');
const User = require('../models/userModel');
const connectDatabase = require('../config/database');

const run = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  try {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables.');
    }
    await connectDatabase();
    let user = await User.findOne({ email: ADMIN_EMAIL }).select('+password');
    if (!user) user = new User({ email: ADMIN_EMAIL, name: ADMIN_NAME || 'Admin' });
    user.password = ADMIN_PASSWORD;
    user.role = 'admin';
    user.isVerified = true;
    await user.save();
    console.log(`Admin ready: ${ADMIN_EMAIL}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
