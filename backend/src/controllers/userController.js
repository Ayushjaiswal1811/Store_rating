const { User } = require('../models');
const bcrypt = require('bcrypt');

async function updatePassword(req, res) {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) return res.status(400).json({ message: 'Provide old and new password' });
  const user = await User.findByPk(req.user.id);
  const match = await user.verifyPassword(oldPassword);
  if (!match) return res.status(400).json({ message: 'Old password incorrect' });
  const hash = await bcrypt.hash(newPassword, 10);
  user.passwordHash = hash;
  await user.save();
  res.json({ message: 'Password updated' });
}

module.exports = { updatePassword };
