const bcrypt = require('bcrypt');
const pool = require('../config/db');

const register = async (req, res) => {
  try {
    const { username, password, gender, full_name, national_ID, phone, email, address } = req.body;

    if (!username || !password || !gender || !full_name || !national_ID || !phone || !email) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    const [existing] = await pool.query('SELECT userId FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [userResult] = await pool.query(
      'INSERT INTO users (username, password, gender, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, gender, 'customer']
    );

    const userId = userResult.insertId;

    await pool.query(
      'INSERT INTO customers (userId, full_name, national_ID, phone, email, address) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, full_name, national_ID, phone, email, address || null]
    );

    req.session.userId = userId;
    req.session.username = username;
    req.session.role = 'customer';

    res.status(201).json({
      message: 'Registration successful',
      user: { userId, username, role: 'customer', gender },
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    req.session.userId = user.userId;
    req.session.username = user.username;
    req.session.role = user.role;

    res.json({
      message: 'Login successful',
      user: {
        userId: user.userId,
        username: user.username,
        role: user.role,
        gender: user.gender,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMe = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    let userData = {
      userId: req.session.userId,
      username: req.session.username,
      role: req.session.role,
    };

    if (req.session.role === 'customer') {
      const [customers] = await pool.query(
        'SELECT * FROM customers WHERE userId = ?',
        [req.session.userId]
      );
      if (customers.length > 0) {
        userData.customer = customers[0];
      }
    }

    res.json({ user: userData });
  } catch (error) {
    console.error('Get me error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
};

module.exports = { register, login, getMe, logout };
