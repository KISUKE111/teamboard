// Run once with "npm run seed". Register can never create an admin, so this does.
const bcrypt = require('bcrypt');
const sequelize = require('./database');
const { User } = require('../models');
const { readText, readEmail, readPassword } = require('../services/validation');

async function seedAdmin() {
  try {
    const name = readText(process.env.ADMIN_NAME, 'ADMIN_NAME', 50);
    const email = readEmail(process.env.ADMIN_EMAIL);
    const password = readPassword(process.env.ADMIN_PASSWORD);

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      console.log('This email already exists, nothing was changed');
    } else {
      const passwordHash = await bcrypt.hash(password, 10);
      await User.create({ name, email, password: passwordHash, role: 'admin' });
      console.log(`Admin created: ${email}`);
    }
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

seedAdmin();
