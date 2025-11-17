const { sequelize, User, Store, Rating } = require('../models');
const bcrypt = require('bcrypt');

async function seed() {
  await sequelize.sync({ force: true });
  const hash = await bcrypt.hash('Admin@123', 10);
  const admin = await User.create({ name: 'Administrator of Platform ABCDEFGHIJ', email: 'admin@example.com', passwordHash: hash, role: 'admin', address: 'HQ' });
  const ownerHash = await bcrypt.hash('Owner@123', 10);
  const owner = await User.create({ name: 'Store Owner VERY LONG NAME ABC', email: 'owner@example.com', passwordHash: ownerHash, role: 'store_owner', address: 'Owner Address' });
  const normalHash = await bcrypt.hash('User@12345A!', 10);
  const normal = await User.create({ name: 'Normal User With Long Name 123456', email: 'user@example.com', passwordHash: normalHash, role: 'normal', address: 'Some Address' });

  const s1 = await Store.create({ name: 'Alpha Store', email: 'alpha@store.com', address: '123 Market Road', ownerId: owner.id });
  const s2 = await Store.create({ name: 'Beta Mart', email: 'beta@store.com', address: '456 High Street', ownerId: owner.id });

  await Rating.create({ userId: normal.id, storeId: s1.id, rating: 4, comment: 'Nice' });
  await Rating.create({ userId: normal.id, storeId: s2.id, rating: 5, comment: 'Excellent' });

  console.log('Seed complete');
  process.exit(0);
}

seed();
