// Usage:  npm run seeder
// Replaces all issues with the sample data in backend/data/issues.json.
// Needs at least one user in the database (run `npm run create-admin` first).
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', 'config', 'config.env') });

const mongoose = require('mongoose');
const issueData = require('../data/issues.json');
const Issue = require('../models/issueModel');
const User = require('../models/userModel');
const connectDatabase = require('../config/database');

const seedIssues = async () => {
  try {
    await connectDatabase();
    const owner = (await User.findOne({ role: 'admin' })) || (await User.findOne());
    if (!owner) throw new Error('No users found. Run "npm run create-admin" first.');

    await Issue.deleteMany();
    const docs = issueData.map(({ reporterName, reporterMobile, ...issue }) => ({
      ...issue,
      reportedBy: owner._id,
      reporters: [{ user: owner._id, reporterName, reporterMobile }]
    }));
    await Issue.insertMany(docs);
    console.log(`Seeded ${docs.length} issues (reporter: ${owner.email})`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedIssues();
