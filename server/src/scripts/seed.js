import dotenv from 'dotenv';
import { connect } from '../lib/mongo.js';
import { User } from '../models/User.js';

dotenv.config();

async function run() {
  await connect();
  const adminEmail = 'admin@example.com';
  const userEmail = 'user@example.com';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      passwordHash: await User.hashPassword('admin123'),
      role: 'admin',
    });
    console.log('Created admin:', admin.email);
  } else {
    console.log('Admin exists:', admin.email);
  }

  let user = await User.findOne({ email: userEmail });
  if (!user) {
    user = await User.create({
      name: 'User',
      email: userEmail,
      passwordHash: await User.hashPassword('user123'),
      role: 'user',
    });
    console.log('Created user:', user.email);
  } else {
    console.log('User exists:', user.email);
  }

  console.log('Done. Admin password: admin123, User password: user123');
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });


