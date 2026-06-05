import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, Search } from 'lucide-react';

export default function CustomerDashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [booking, setBooking] = useState(null);
  const [dates, setDates] = useState({ start_date: '', end_date: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/vehicles/available');
      setVehicles(res.data);
    } catch (err) {
      console.error('Failed to fetch vehicles:', err);
    }
  };

  const filtered = vehicles.filter((v) =>
    !search || `${v.brand} ${v.model} ${v.vehicle_type}`.toLowerCase().includes(search.toLowerCase())
  );

  const openBooking = (vehicle) => {
    setBooking(vehicle);
    setDates({ start_date: '', end_date: '' });
    setMessage('');
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await api.post('/rentals', {
        vehicleId: booking.vehicleId,
        start_date: dates.start_date,
        end_date: dates.end_date,
      });
      setMessage(`Booked successfully! Rental fee: $${res.data.rentalFee}`);
      setBooking(null);
      fetchVehicles();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Booking failed');
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Available Vehicles</h1>
        <button
          onClick={() => navigate('/my-rentals')}
          className="flex items-center justify-center gap-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-4 py-2 rounded-lg transition w-full sm:w-auto"
        >
          <Calendar size={18} />
          My Rentals
        </button>
      </div>

      <div className="relative mb-6">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by brand, model, or type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
        />
      </div>

      {message && (
        <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${
          message.includes('successfully') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
        }`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((v) => (
          <div key={v.vehicleId} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800">{v.brand} {v.model}</h3>
              <span className="bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">
                Available
              </span>
            </div>
            <div className="space-y-1.5 text-sm text-gray-600 mb-4">
              <p>Year: {v.year}</p>
              <p>Type: {v.vehicle_type}</p>
              <p>Plate: {v.plate_number}</p>
              <p>Rate: ~${(v.purchase_price * 0.005).toFixed(2)}/day</p>
            </div>
            <button
              onClick={() => openBooking(v)}
              className="w-full bg-indigo-700 hover:bg-indigo-800 text-white py-2 rounded-lg transition text-sm font-medium"
            >
              Rent Now
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">
            No available vehicles found
          </div>
        )}
      </div>

      {booking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold mb-2">Book {booking.brand} {booking.model}</h2>
            <p className="text-sm text-gray-500 mb-4">Plate: {booking.plate_number}</p>

            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Start Date</label>
                <input
                  type="date"
                  value={dates.start_date}
                  min={today}
                  onChange={(e) => setDates({ ...dates, start_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Return Date</label>
                <input
                  type="date"
                  value={dates.end_date}
                  min={dates.start_date || today}
                  onChange={(e) => setDates({ ...dates, end_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>

              {dates.start_date && dates.end_date && (
                <div className="bg-indigo-50 rounded-lg p-3 text-sm text-indigo-700">
                  Estimated fee: ${(
                    Math.max(1, Math.ceil(
                      (new Date(dates.end_date) - new Date(dates.start_date)) / (1000 * 60 * 60 * 24)
                    )) * booking.purchase_price * 0.005
                  ).toFixed(2)}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button type="submit"
                  className="flex-1 bg-indigo-700 hover:bg-indigo-800 text-white py-2 rounded-lg font-medium transition">
                  Confirm Booking
                </button>
                <button type="button" onClick={() => setBooking(null)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
