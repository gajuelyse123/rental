const express = require('express');
const router = express.Router();
const {
  create, getMy, cancel, getAllRentals, getReport, getStats,
} = require('../controllers/rentalController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.post('/', requireAuth, create);
router.get('/my', requireAuth, getMy);
router.put('/my/:id/cancel', requireAuth, cancel);
router.get('/admin', requireAuth, requireAdmin, getAllRentals);
router.get('/admin/report', requireAuth, requireAdmin, getReport);
router.get('/admin/stats', requireAuth, requireAdmin, getStats);

module.exports = router;
