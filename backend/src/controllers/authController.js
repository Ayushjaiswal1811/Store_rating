const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { User } = require('../models');
const { registerSchema, loginSchema } = require('../utils/validators');

const jwtSecret = process.env.JWT_SECRET || 'secret';
const SALT_ROUNDS = 10;

async function register(req, res) {
  try {
    console.log("Incoming register body:", req.body);

    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      console.log("Joi validation error:", error.details[0].message);
      return res.status(400).json({ message: error.details[0].message });
    }

    const { name, email, address, password } = value;

    console.log("Validated data:", value);

    const exists = await User.findOne({ where: { email } });
    if (exists) {
      console.log("Email exists:", email);
      return res.status(400).json({ message: "Email already in use" });
    }

    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name,
      email,
      address,
      passwordHash: hash,
      role: "normal",
    });

    console.log("User created:", user.id);

    return res
      .status(201)
      .json({ id: user.id, email: user.email, name: user.name });

  } catch (err) {
    console.log("Server error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
}

async function login(req, res) {
  try {
    console.log("Incoming login body:", req.body);

    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      console.log("Joi login validation error:", error.details[0].message);
      return res.status(400).json({ message: error.details[0].message });
    }

    const { email, password } = value;
    const user = await User.findOne({ where: { email } });

    console.log("User found:", user ? "Yes" : "No");

    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    console.log("Stored hash:", user.passwordHash);
    console.log("Incoming password:", password);

    const ok = await user.verifyPassword(password);

    console.log("Password match result:", ok);

    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      jwtSecret,
      { expiresIn: "8h" }
    );

    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.log("Server login error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
}


module.exports = { register, login };
