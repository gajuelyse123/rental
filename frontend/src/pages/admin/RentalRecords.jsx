import { useState, useEffect } from 'react';
import api from '../../services/api';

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

export default function RentalRecords() {
  const [rentals, setRentals] = useState([]);

  useEffect(() => {
    const fetchRentals = async () => {
      try {
        const res = await api.get('/rentals/admin');
        setRentals(res.data);
      } catch (err) {
        console.error('Failed to fetch rentals:', err);
      }
    };
    fetchRentals();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Rental Records</h1>

      <div className="hidden md:block bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Customer</th>
                <th className="text-left px-4 py-3 font-medium">Vehicle</th>
                <th className="text-left px-4 py-3 font-medium">Plate #</th>
                <th className="text-left px-4 py-3 font-medium">Start</th>
                <th className="text-left px-4 py-3 font-medium">End</th>
                <th className="text-left px-4 py-3 font-medium">Return</th>
                <th className="text-left px-4 py-3 font-medium">Fee</th>
                <th className="text-left px-4 py-3 font-medium">Res Status</th>
                <th className="text-left px-4 py-3 font-medium">Rental Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rentals.map((r) => (
                <tr key={r.reserveId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{r.full_name}</td>
                  <td className="px-4 py-3">{r.brand} {r.model}</td>
                  <td className="px-4 py-3 font-mono">{r.plate_number}</td>
                  <td className="px-4 py-3">{new Date(r.start_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{new Date(r.end_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{r.return_date ? new Date(r.return_date).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">${Number(r.rental_fee).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(r.reservation_status)}`}>
                      {r.reservation_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(r.rental_status)}`}>
                      {r.rental_status}
                    </span>
                  </td>
                </tr>
              ))}
              {rentals.length === 0 && (
                <tr>
                  <td colSpan="9" className="text-center px-4 py-8 text-gray-400">No rentals found</td>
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
              <span className="font-semibold text-gray-800">{r.full_name}</span>
              <div className="flex gap-1">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(r.reservation_status)}`}>
                  {r.reservation_status}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(r.rental_status)}`}>
                  {r.rental_status}
                </span>
              </div>
            </div>
            <div className="text-sm text-gray-600 mb-1">{r.brand} {r.model} <span className="font-mono text-gray-400">({r.plate_number})</span></div>
            <div className="grid grid-cols-2 gap-1 text-sm text-gray-600">
              <div><span className="text-gray-400">Start:</span> {new Date(r.start_date).toLocaleDateString()}</div>
              <div><span className="text-gray-400">End:</span> {new Date(r.end_date).toLocaleDateString()}</div>
              <div><span className="text-gray-400">Return:</span> {r.return_date ? new Date(r.return_date).toLocaleDateString() : '-'}</div>
              <div><span className="text-gray-400">Fee:</span> ${Number(r.rental_fee).toFixed(2)}</div>
            </div>
          </div>
        ))}
        {rentals.length === 0 && (
          <div className="text-center py-12 text-gray-400">No rentals found</div>
        )}
      </div>
    </div>
  );
}
