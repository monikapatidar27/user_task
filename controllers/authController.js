const jwt = require('jsonwebtoken');
require('dotenv').config();

const ADMIN_EMAIL = 'admin@codesfortomorrow.com';
const ADMIN_PASSWORD = 'Admin123!@#';
const secret = process.env.JWT_SECRET || 'supersecret_here';
const expiresIn = process.env.JWT_EXPIRES_IN || '1d';

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'email and password required' });

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ email }, secret, { expiresIn });
    return res.json({ token, expiresIn });
  }
  return res.status(401).json({ message: 'Invalid credentials' });
};
