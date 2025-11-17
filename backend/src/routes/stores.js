const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roles');
const { listStores, getStore, submitOrUpdateRating } = require('../controllers/storeController');
const { dashboard, listUsers, addStore, addUser } = require('../controllers/adminController');

// Public store list (but shows user's submitted rating if logged in)
router.get('/', authOptional, listStores);
router.get('/:id', authOptional, getStore);

// rating endpoints require auth and normal role
router.post('/:storeId/rate', auth, requireRole('normal'), submitOrUpdateRating);

// admin endpoints
router.get('/admin/dashboard', auth, requireRole('admin'), dashboard);
router.get('/admin/users', auth, requireRole('admin'), listUsers);
router.post('/admin/stores', auth, requireRole('admin'), addStore);
router.post('/admin/users', auth, requireRole('admin'), addUser);

module.exports = router;

// helper: authOptional middleware
async function authOptional(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return next();
  try {
    const jwt = require('jsonwebtoken');
    const token = authHeader.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const { User } = require('../models');
    const user = await User.findByPk(payload.id);
    if (user) req.user = user;
  } catch (err) {
    // ignore invalid token for public endpoints
  }
  return next();
}
