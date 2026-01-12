const User = require('../model/User');

const ensureAdminExists = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';

    const admin = await User.findOne({ email: adminEmail });

    if (admin) {
      console.log('ℹ️ Admin already exists');
      return;
    }

    await User.create({
      name: 'Admin User',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'admin123',
      phone: '+1234567890',
      role: 'admin',
    });

    console.log('✅ Admin user auto-created');
  } catch (err) {
    console.error('❌ Failed to ensure admin:', err.message);
  }
};

module.exports = ensureAdminExists;
