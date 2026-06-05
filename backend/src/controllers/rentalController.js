const pool = require('../config/db');
const syncStatuses = require('../utils/statusSync');

const create = async (req, res) => {
  try {
    const { vehicleId, start_date, end_date } = req.body;

    if (!vehicleId || !start_date || !end_date) {
      return res.status(400).json({ message: 'Vehicle, start date, and end date are required' });
    }

    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }
    if (endDate <= startDate) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    await syncStatuses();

    const [customers] = await pool.query(
      'SELECT * FROM customers WHERE userId = ?',
      [req.session.userId]
    );
    if (customers.length === 0) {
      return res.status(400).json({ message: 'Customer profile not found' });
    }
    const customerId = customers[0].customerId;

    const [vehicles] = await pool.query(
      "SELECT * FROM vehicles WHERE vehicleId = ? AND status = 'available'",
      [vehicleId]
    );
    if (vehicles.length === 0) {
      return res.status(400).json({ message: 'Vehicle is not available' });
    }
    const vehicle = vehicles[0];

    const [existingRentals] = await pool.query(
      `SELECT * FROM reservation_rentals
       WHERE vehicleId = ?
         AND cancelled_at IS NULL
         AND reservation_status IN ('reserved', 'in_use')
         AND (
           (start_date <= ? AND end_date >= ?)
         )`,
      [vehicleId, end_date, start_date]
    );
    if (existingRentals.length > 0) {
      return res.status(400).json({ message: 'Vehicle is already booked for these dates' });
    }

    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const dailyRate = vehicle.purchase_price * 0.005;
    const rentalFee = Math.round(dailyRate * diffDays * 100) / 100;

    await pool.query(
      `INSERT INTO reservation_rentals
       (customerId, vehicleId, recordedBy, start_date, end_date, return_date, rental_fee)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [customerId, vehicleId, req.session.userId, start_date, end_date, end_date, rentalFee]
    );

    await syncStatuses();

    res.status(201).json({
      message: 'Vehicle reserved successfully',
      rentalFee,
    });
  } catch (error) {
    console.error('Create rental error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMy = async (req, res) => {
  try {
    await syncStatuses();

    const [customers] = await pool.query(
      'SELECT * FROM customers WHERE userId = ?',
      [req.session.userId]
    );
    if (customers.length === 0) {
      return res.status(400).json({ message: 'Customer profile not found' });
    }
    const customerId = customers[0].customerId;

    const [rentals] = await pool.query(
      `SELECT rr.*, v.brand, v.model, v.plate_number, v.year, v.vehicle_type
       FROM reservation_rentals rr
       JOIN vehicles v ON rr.vehicleId = v.vehicleId
       WHERE rr.customerId = ?
       ORDER BY rr.reservation_date DESC`,
      [customerId]
    );

    res.json(rentals);
  } catch (error) {
    console.error('Get my rentals error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const cancel = async (req, res) => {
  try {
    const { id } = req.params;

    const [customers] = await pool.query(
      'SELECT * FROM customers WHERE userId = ?',
      [req.session.userId]
    );
    if (customers.length === 0) {
      return res.status(400).json({ message: 'Customer profile not found' });
    }
    const customerId = customers[0].customerId;

    const [rentals] = await pool.query(
      'SELECT * FROM reservation_rentals WHERE reserveId = ? AND customerId = ?',
      [id, customerId]
    );
    if (rentals.length === 0) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    const rental = rentals[0];
    if (rental.rental_status === 'completed' || rental.rental_status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot cancel a completed or cancelled rental' });
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const startDate = new Date(rental.start_date);
    if (startDate < now) {
      return res.status(400).json({ message: 'Cannot cancel a rental that has already started' });
    }

    await pool.query(
      `UPDATE reservation_rentals
       SET reservation_status = 'cancelled', rental_status = 'cancelled', cancelled_at = NOW()
       WHERE reserveId = ?`,
      [id]
    );

    await syncStatuses();

    res.json({ message: 'Rental cancelled successfully' });
  } catch (error) {
    console.error('Cancel rental error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllRentals = async (req, res) => {
  try {
    await syncStatuses();

    const [rentals] = await pool.query(
      `SELECT rr.*, v.brand, v.model, v.plate_number, v.year, v.vehicle_type,
              u.username AS recorded_by_username, c.full_name, c.national_ID, c.phone, c.email
       FROM reservation_rentals rr
       JOIN vehicles v ON rr.vehicleId = v.vehicleId
       JOIN customers c ON rr.customerId = c.customerId
       JOIN users u ON rr.recordedBy = u.userId
       ORDER BY rr.reservation_date DESC`
    );

    res.json(rentals);
  } catch (error) {
    console.error('Get all rentals error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getReport = async (req, res) => {
  try {
    await syncStatuses();

    const { status, startDate, endDate } = req.query;

    let query = `
      SELECT
        c.full_name,
        c.national_ID,
        c.phone,
        c.email,
        rr.reservation_date,
        rr.start_date,
        rr.end_date,
        rr.return_date,
        rr.reservation_status,
        rr.rental_fee,
        rr.rental_status,
        v.plate_number,
        v.brand,
        v.model,
        v.year,
        v.vehicle_type
      FROM reservation_rentals rr
      JOIN vehicles v ON rr.vehicleId = v.vehicleId
      JOIN customers c ON rr.customerId = c.customerId
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND rr.reservation_status = ?';
      params.push(status);
    }
    if (startDate) {
      query += ' AND rr.start_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND rr.end_date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY rr.reservation_date DESC';

    const [report] = await pool.query(query, params);
    res.json(report);
  } catch (error) {
    console.error('Get report error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getStats = async (req, res) => {
  try {
    await syncStatuses();

    const [totalVehicles] = await pool.query('SELECT COUNT(*) AS count FROM vehicles');
    const [availableVehicles] = await pool.query("SELECT COUNT(*) AS count FROM vehicles WHERE status = 'available'");
    const [totalCustomers] = await pool.query('SELECT COUNT(*) AS count FROM customers');
    const [activeRentals] = await pool.query(
      "SELECT COUNT(*) AS count FROM reservation_rentals WHERE rental_status = 'in_progress'"
    );
    const [totalRevenue] = await pool.query(
      "SELECT COALESCE(SUM(rental_fee), 0) AS total FROM reservation_rentals WHERE rental_status = 'completed'"
    );
    const [completedRentals] = await pool.query(
      "SELECT COUNT(*) AS count FROM reservation_rentals WHERE rental_status = 'completed'"
    );

    res.json({
      totalVehicles: totalVehicles[0].count,
      availableVehicles: availableVehicles[0].count,
      totalCustomers: totalCustomers[0].count,
      activeRentals: activeRentals[0].count,
      totalRevenue: totalRevenue[0].total,
      completedRentals: completedRentals[0].count,
    });
  } catch (error) {
    console.error('Get stats error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { create, getMy, cancel, getAllRentals, getReport, getStats };
