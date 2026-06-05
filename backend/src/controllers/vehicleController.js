const pool = require('../config/db');
const syncStatuses = require('../utils/statusSync');

const getAvailable = async (req, res) => {
  try {
    await syncStatuses();
    const [vehicles] = await pool.query(
      "SELECT * FROM vehicles WHERE status = 'available' ORDER BY brand, model"
    );
    res.json(vehicles);
  } catch (error) {
    console.error('Get available vehicles error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAll = async (req, res) => {
  try {
    await syncStatuses();
    const [vehicles] = await pool.query('SELECT * FROM vehicles ORDER BY brand, model');
    res.json(vehicles);
  } catch (error) {
    console.error('Get all vehicles error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const create = async (req, res) => {
  try {
    const { plate_number, brand, model, year, vehicle_type, purchase_price, status } = req.body;

    if (!plate_number || !brand || !model || !year || !vehicle_type || !purchase_price) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    const [existing] = await pool.query('SELECT vehicleId FROM vehicles WHERE plate_number = ?', [plate_number]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Plate number already exists' });
    }

    const [result] = await pool.query(
      'INSERT INTO vehicles (plate_number, brand, model, year, vehicle_type, purchase_price, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [plate_number, brand, model, year, vehicle_type, purchase_price, status || 'available']
    );

    res.status(201).json({
      message: 'Vehicle added successfully',
      vehicleId: result.insertId,
    });
  } catch (error) {
    console.error('Create vehicle error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { plate_number, brand, model, year, vehicle_type, purchase_price, status } = req.body;

    const [vehicle] = await pool.query('SELECT * FROM vehicles WHERE vehicleId = ?', [id]);
    if (vehicle.length === 0) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    await pool.query(
      'UPDATE vehicles SET plate_number = ?, brand = ?, model = ?, year = ?, vehicle_type = ?, purchase_price = ?, status = ? WHERE vehicleId = ?',
      [
        plate_number || vehicle[0].plate_number,
        brand || vehicle[0].brand,
        model || vehicle[0].model,
        year || vehicle[0].year,
        vehicle_type || vehicle[0].vehicle_type,
        purchase_price || vehicle[0].purchase_price,
        status || vehicle[0].status,
        id,
      ]
    );

    res.json({ message: 'Vehicle updated successfully' });
  } catch (error) {
    console.error('Update vehicle error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const [vehicle] = await pool.query('SELECT * FROM vehicles WHERE vehicleId = ?', [id]);
    if (vehicle.length === 0) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    await pool.query('DELETE FROM vehicles WHERE vehicleId = ?', [id]);
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('Delete vehicle error:', error.message);
    if (error.errno === 1451) {
      return res.status(400).json({ message: 'Cannot delete vehicle with active rentals' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAvailable, getAll, create, update, remove };
