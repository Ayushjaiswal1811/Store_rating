const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { updatePassword } = require('../controllers/userController');

router.post('/change-password', auth, updatePassword);

module.exports = router;
