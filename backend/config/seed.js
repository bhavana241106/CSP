const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const defaultUsers = [
  {
    name: 'Municipal Admin Lead',
    email: 'admin@smartwaste.demo',
    phone: '9800000001',
    password: 'password123',
    role: 'ADMIN'
  },
  {
    name: 'Field Worker Demo',
    email: 'worker@smartwaste.demo',
    phone: '9800000002',
    password: 'password123',
    role: 'WORKER'
  },
  {
    name: 'Citizen Demo',
    email: 'citizen@smartwaste.demo',
    phone: '9800000003',
    password: 'password123',
    role: 'CITIZEN'
  },
  {
    name: 'Ramesh Kumar',
    email: 'ramesh.kumar@smartwaste.demo',
    phone: '9811001101',
    password: 'password123',
    role: 'WORKER'
  },
  {
    name: 'Suresh Nair',
    email: 'suresh.nair@smartwaste.demo',
    phone: '9811001102',
    password: 'password123',
    role: 'WORKER'
  },
  {
    name: 'Anita Patel',
    email: 'anita.patel@smartwaste.demo',
    phone: '9811001103',
    password: 'password123',
    role: 'WORKER'
  },
  {
    name: 'David Raj',
    email: 'david.raj@smartwaste.demo',
    phone: '9811001104',
    password: 'password123',
    role: 'WORKER'
  }
];

const seedUsers = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartwaste';
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(mongoUri);
    }

    console.log('[Seed] Seeding demo users...');
    for (const u of defaultUsers) {
      const existing = await User.findOne({ email: u.email.toLowerCase() });
      if (!existing) {
        await User.create(u);
        console.log(`[Seed] Created ${u.role}: ${u.email}`);
      } else {
        // Ensure role is correct if it was previously registered as CITIZEN
        if (existing.role !== u.role) {
          existing.role = u.role;
          await existing.save();
          console.log(`[Seed] Updated role to ${u.role} for: ${u.email}`);
        }
      }
    }
    console.log('[Seed] Demo users seeded successfully.');
  } catch (err) {
    console.error('[Seed Error]', err);
  }
};

if (require.main === module) {
  seedUsers().then(() => {
    mongoose.disconnect();
    process.exit(0);
  });
}

module.exports = seedUsers;
