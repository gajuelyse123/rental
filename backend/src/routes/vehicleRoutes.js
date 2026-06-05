const express = require('express');
const router = express.Router();
const { getAvailable, getAll, create, update, remove } = require('../controllers/vehicleController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/available', getAvailable);
router.get('/', requireAuth, requireAdmin, getAll);
router.post('/', requireAuth, requireAdmin, create);
router.put('/:id', requireAuth, requireAdmin, update);
router.delete('/:id', requireAuth, requireAdmin, remove);

module.exports = router;
