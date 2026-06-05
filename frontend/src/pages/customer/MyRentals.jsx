import { useState, useEffect } from 'react';
import api from '../services/api';
import { XCircle } from 'lucide-react';

const statusColor = (status) => {
  switch (status) {
    case 'reserved':
    case 'waiting':
      return 'bg-blue-100 text-blue-800';
    case 'in_use':
    case 'in_progress':
      return 'bg-orange-100 text-orange-800';
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function MyRentals() {
  const [rentals, setRentals] = useState([]);

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    try {
      const res = await api.get('/rentals/my');
      setRentals(res.data);
    } catch (err) {
      console.error('Failed to fetch rentals:', err);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await api.put(`/rentals/my/${id}/cancel`);
      fetchRentals();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel failed');
    }
  };

  const canCancel = (rental) => {
    return rental.rental_status !== 'completed' && rental.rental_status !== 'cancelled';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Rentals</h1>

      <div className="hidden md:block bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Vehicle</th>
                <th className="text-left px-4 py-3 font-medium">Plate #</th>
                <th className="text-left px-4 py-3 font-medium">Start Date</th>
                <th className="text-left px-4 py-3 font-medium">End Date</th>
                <th className="text-left px-4 py-3 font-medium">Return Date</th>
                <th className="text-left px-4 py-3 font-medium">Fee</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rentals.map((r) => (
                <tr key={r.reserveId} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{r.brand} {r.model}</td>
                  <td className="px-4 py-3 font-mono">{r.plate_number}</td>
                  <td className="px-4 py-3">{new Date(r.start_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{new Date(r.end_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{r.return_date ? new Date(r.return_date).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">${Number(r.rental_fee).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(r.rental_status)}`}>
                      {r.rental_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {canCancel(r) && (
                      <button
                        onClick={() => handleCancel(r.reserveId)}
                        className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm transition"
                      >
                        <XCircle size={16} />
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {rentals.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center px-4 py-8 text-gray-400">No rentals found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-3">
        {rentals.map((r) => (
          <div key={r.reserveId} className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-gray-800">{r.brand} {r.model}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(r.rental_status)}`}>
                {r.rental_status}
              </span>
            </div>
            <div className="font-mono text-sm text-gray-500 mb-2">{r.plate_number}</div>
            <div className="grid grid-cols-2 gap-1 text-sm text-gray-600">
              <div><span className="text-gray-400">Start:</span> {new Date(r.start_date).toLocaleDateString()}</div>
              <div><span className="text-gray-400">End:</span> {new Date(r.end_date).toLocaleDateString()}</div>
              <div><span className="text-gray-400">Return:</span> {r.return_date ? new Date(r.return_date).toLocaleDateString() : '-'}</div>
              <div><span className="text-gray-400">Fee:</span> ${Number(r.rental_fee).toFixed(2)}</div>
            </div>
            {canCancel(r) && (
              <button
                onClick={() => handleCancel(r.reserveId)}
                className="flex items-center justify-center gap-1 w-full mt-3 pt-3 border-t border-gray-100 text-red-600 hover:text-red-800 text-sm transition"
              >
                <XCircle size={16} />
                Cancel Reservation
              </button>
            )}
          </div>
        ))}
        {rentals.length === 0 && (
          <div className="text-center py-12 text-gray-400">No rentals found</div>
        )}
      </div>
    </div>
  );
}
