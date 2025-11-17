const { User, Store, Rating } = require('../models');
const { Op } = require('sequelize');

async function dashboard(req, res) {
  const totalUsers = await User.count();
  const totalStores = await Store.count();
  const totalRatings = await Rating.count();
  res.json({ totalUsers, totalStores, totalRatings });
}

async function listUsers(req, res) {
  const { q } = req.query;
  const where = {};
  if (q) {
    where[Op.or] = [
      { name: { [Op.like]: `%${q}%` } },
      { email: { [Op.like]: `%${q}%` } },
      { address: { [Op.like]: `%${q}%` } }
    ];
  }
  const users = await User.findAll({ where, attributes: ['id','name','email','address','role']});
  res.json(users);
}

async function addStore(req, res) {
  const { name, email, address, ownerId } = req.body;
  const store = await Store.create({ name, email, address, ownerId: ownerId || null });
  res.status(201).json(store);
}

async function addUser(req, res) {
  const { name, email, address, password, role } = req.body;
  // minimal checks
  if (!name || !email || !password) return res.status(400).json({ message: 'name, email, password required' });
  const bcrypt = require('bcrypt');
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, address, passwordHash: hash, role: role || 'normal' });
  res.status(201).json({ id: user.id, email: user.email });
}

module.exports = { dashboard, listUsers, addStore, addUser };
