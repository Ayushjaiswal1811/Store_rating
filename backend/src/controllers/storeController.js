const { Store, Rating, User, sequelize } = require('../models');
const { Op } = require('sequelize');

async function listStores(req, res) {
  // supports search by name & address
  const { q, page = 1, size = 20 } = req.query;
  const where = {};
  if (q) {
    where[Op.or] = [
      { name: { [Op.like]: `%${q}%` } },
      { address: { [Op.like]: `%${q}%` } }
    ];
  }
  const stores = await Store.findAll({ where, include: [{ model: Rating }] });
  // map to required fields
  const result = stores.map(s => {
    const ratings = s.Ratings || [];
    const avg = ratings.length ? (ratings.reduce((a,b) => a + b.rating, 0) / ratings.length) : 0;
    const userRating = ratings.find(r => r.userId === (req.user ? req.user.id : -1));
    return {
      id: s.id,
      name: s.name,
      address: s.address,
      email: s.email,
      averageRating: Number(avg.toFixed(2)),
      userRating: userRating ? userRating.rating : null
    };
  });
  res.json(result);
}

async function getStore(req, res) {
  const { id } = req.params;
  const store = await Store.findByPk(id, { include: [{ model: Rating, include: [User] }, { model: User, as: 'owner' }] });
  if (!store) return res.status(404).json({ message: 'Store not found' });
  const ratings = store.Ratings || [];
  const avg = ratings.length ? (ratings.reduce((a,b) => a + b.rating, 0) / ratings.length) : 0;
  res.json({
    id: store.id,
    name: store.name,
    address: store.address,
    email: store.email,
    owner: store.owner ? { id: store.owner.id, name: store.owner.name, email: store.owner.email } : null,
    averageRating: Number(avg.toFixed(2)),
    ratings: ratings.map(r => ({ id: r.id, rating: r.rating, comment: r.comment, user: { id: r.User.id, name: r.User.name } }))
  });
}

async function submitOrUpdateRating(req, res) {
  const { storeId } = req.params;
  const { rating, comment } = req.body;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: 'rating must be integer 1-5' });
  const store = await Store.findByPk(storeId);
  if (!store) return res.status(404).json({ message: 'Store not found' });
  // either create or update
  const [r, created] = await Rating.findOrCreate({
    where: { userId: req.user.id, storeId: storeId },
    defaults: { rating, comment }
  });
  if (!created) {
    r.rating = rating;
    r.comment = comment;
    await r.save();
  }
  return res.json({ id: r.id, rating: r.rating, comment: r.comment, created });
}

module.exports = { listStores, getStore, submitOrUpdateRating };
