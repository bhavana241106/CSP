const { pool } = require('./tidb');
const { findByEmailWithPassword, createUser, updateRoleById } = require('../models/tidbUser');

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

const seedTiDBUsers = async () => {
  try {
    console.log('[TiDB Seed] Checking demo users...');
    for (const u of defaultUsers) {
      const existing = await findByEmailWithPassword(u.email);
      if (!existing) {
        await createUser(u);
        console.log(`[TiDB Seed] Created ${u.role}: ${u.email}`);
      } else if (existing.role !== u.role) {
        await updateRoleById(existing.id, u.role);
        console.log(`[TiDB Seed] Updated role to ${u.role} for: ${u.email}`);
      }
    }
    console.log('[TiDB Seed] Demo users ready.');
  } catch (err) {
    console.error('[TiDB Seed Error]', err.message);
    throw err;
  }
};

if (require.main === module) {
  seedTiDBUsers()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async () => {
      await pool.end();
      process.exit(1);
    });
}

module.exports = seedTiDBUsers;
