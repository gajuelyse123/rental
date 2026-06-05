const express = require('express');
const router = express.Router();
const { getAll } = require('../controllers/customerController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/', requireAuth, requireAdmin, getAll);

module.exports = router;
