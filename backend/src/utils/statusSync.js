const pool = require('../config/db');

const syncStatuses = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [inUse] = await pool.query(
      `UPDATE reservation_rentals
       SET reservation_status = 'in_use', rental_status = 'in_progress'
       WHERE reservation_status = 'reserved'
         AND rental_status = 'waiting'
         AND start_date <= ?
         AND end_date >= ?
         AND cancelled_at IS NULL`,
      [today, today]
    );

    const [completed] = await pool.query(
      `UPDATE reservation_rentals
       SET reservation_status = 'completed', rental_status = 'completed'
       WHERE (reservation_status = 'in_use' OR reservation_status = 'reserved')
         AND (rental_status = 'in_progress' OR rental_status = 'waiting')
         AND end_date < ?
         AND cancelled_at IS NULL`,
      [today]
    );

    const [vehiclesToUnavailable] = await pool.query(
      `UPDATE vehicles v
       SET v.status = 'unavailable'
       WHERE v.status != 'maintenance'
         AND EXISTS (
           SELECT 1 FROM reservation_rentals rr
           WHERE rr.vehicleId = v.vehicleId
             AND rr.cancelled_at IS NULL
             AND rr.reservation_status IN ('reserved', 'in_use')
         )`
    );

    const [vehiclesToAvailable] = await pool.query(
      `UPDATE vehicles v
       SET v.status = 'available'
       WHERE v.status = 'unavailable'
         AND NOT EXISTS (
           SELECT 1 FROM reservation_rentals rr
           WHERE rr.vehicleId = v.vehicleId
             AND rr.cancelled_at IS NULL
             AND rr.reservation_status IN ('reserved', 'in_use')
         )`
    );

    return { inUse, completed, vehiclesToUnavailable, vehiclesToAvailable };
  } catch (error) {
    console.error('Status sync error:', error.message);
    throw error;
  }
};

module.exports = syncStatuses;
