const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [customers] = await pool.query(
      `SELECT c.*, u.username, u.gender, u.createdAt AS registered_at
       FROM customers c
       JOIN users u ON c.userId = u.userId
       WHERE u.role = 'customer'
       ORDER BY c.full_name`
    );
    res.json(customers);
  } catch (error) {
    console.error('Get customers error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAll };
