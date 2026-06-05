import { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import { FileDown, Printer } from 'lucide-react';

export default function Reports() {
  const [report, setReport] = useState([]);
  const [filters, setFilters] = useState({ status: '', startDate: '', endDate: '' });
  const printRef = useRef();

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async (appliedFilters = {}) => {
    try {
      const params = {};
      if (appliedFilters.status) params.status = appliedFilters.status;
      if (appliedFilters.startDate) params.startDate = appliedFilters.startDate;
      if (appliedFilters.endDate) params.endDate = appliedFilters.endDate;
      const res = await api.get('/rentals/admin/report', { params });
      setReport(res.data);
    } catch (err) {
      console.error('Failed to fetch report:', err);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    fetchReport(filters);
  };

  const resetFilters = () => {
    setFilters({ status: '', startDate: '', endDate: '' });
    fetchReport({});
  };

  const exportCSV = () => {
    if (report.length === 0) return;
    const headers = [
      'Full Name', 'National ID', 'Phone', 'Email',
      'Reservation Date', 'Rental Start', 'Rental End', 'Return Date',
      'Reservation Status', 'Rental Fee', 'Rental Status',
      'Plate Number', 'Brand', 'Model', 'Year', 'Vehicle Type',
    ];
    const csvRows = [headers.join(',')];
    report.forEach((r) => {
      const row = [
        `"${r.full_name}"`, `"${r.national_ID}"`, `"${r.phone}"`, `"${r.email}"`,
        new Date(r.reservation_date).toLocaleDateString(),
        new Date(r.start_date).toLocaleDateString(),
        new Date(r.end_date).toLocaleDateString(),
        r.return_date ? new Date(r.return_date).toLocaleDateString() : '',
        r.reservation_status,
        r.rental_fee,
        r.rental_status,
        `"${r.plate_number}"`, `"${r.brand}"`, `"${r.model}"`,
        r.year, `"${r.vehicle_type}"`,
      ];
      csvRows.push(row.join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vrs_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
        <div className="flex gap-3 w-full sm:w-auto">
          <button onClick={exportCSV}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition text-sm">
            <FileDown size={16} />
            CSV
          </button>
          <button onClick={handlePrint}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition text-sm">
            <Printer size={16} />
            Print / PDF
          </button>
        </div>
      </div>

      <form onSubmit={handleFilter} className="bg-white rounded-xl shadow-md p-4 mb-6 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 items-stretch sm:items-end">
        <div className="flex-1 min-w-0">
          <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
          <select name="status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
            <option value="">All</option>
            <option value="reserved">Reserved</option>
            <option value="in_use">In Use</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="flex-1 min-w-0">
          <label className="block text-sm font-medium text-gray-600 mb-1">From</label>
          <input type="date" name="startDate" value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>
        <div className="flex-1 min-w-0">
          <label className="block text-sm font-medium text-gray-600 mb-1">To</label>
          <input type="date" name="endDate" value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>
        <div className="flex gap-2 sm:gap-3">
          <button type="submit"
            className="flex-1 sm:flex-none bg-indigo-700 hover:bg-indigo-800 text-white px-6 py-2 rounded-lg transition">
            Filter
          </button>
          <button type="button" onClick={resetFilters}
            className="flex-1 sm:flex-none bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg transition">
            Reset
          </button>
        </div>
      </form>

      <div ref={printRef} className="hidden md:block print:block bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Customer</th>
                <th className="text-left px-4 py-3 font-medium">National ID</th>
                <th className="text-left px-4 py-3 font-medium">Phone</th>
                <th className="text-left px-4 py-3 font-medium">Reservation</th>
                <th className="text-left px-4 py-3 font-medium">Rental Start</th>
                <th className="text-left px-4 py-3 font-medium">Rental End</th>
                <th className="text-left px-4 py-3 font-medium">Return</th>
                <th className="text-left px-4 py-3 font-medium">Res Status</th>
                <th className="text-left px-4 py-3 font-medium">Fee</th>
                <th className="text-left px-4 py-3 font-medium">Rental Status</th>
                <th className="text-left px-4 py-3 font-medium">Vehicle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {report.map((r, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{r.full_name}</td>
                  <td className="px-4 py-3">{r.national_ID}</td>
                  <td className="px-4 py-3">{r.phone}</td>
                  <td className="px-4 py-3">{new Date(r.reservation_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{new Date(r.start_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{new Date(r.end_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{r.return_date ? new Date(r.return_date).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(r.reservation_status)}`}>
                      {r.reservation_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">${Number(r.rental_fee).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(r.rental_status)}`}>
                      {r.rental_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">{r.brand} {r.model} ({r.plate_number})</td>
                </tr>
              ))}
              {report.length === 0 && (
                <tr>
                  <td colSpan="11" className="text-center px-4 py-8 text-gray-400">No records found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden print:hidden space-y-3">
        {report.map((r, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-gray-800">{r.full_name}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(r.reservation_status)}`}>
                {r.reservation_status}
              </span>
            </div>
            <div className="text-sm text-gray-600 mb-2">{r.brand} {r.model} <span className="font-mono text-gray-400">({r.plate_number})</span></div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm text-gray-600">
              <div className="col-span-2"><span className="text-gray-400">National ID:</span> {r.national_ID}</div>
              <div><span className="text-gray-400">Phone:</span> {r.phone}</div>
              <div><span className="text-gray-400">Rental Status:</span> <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${statusColor(r.rental_status)}`}>{r.rental_status}</span></div>
              <div><span className="text-gray-400">Reservation:</span> {new Date(r.reservation_date).toLocaleDateString()}</div>
              <div><span className="text-gray-400">Fee:</span> ${Number(r.rental_fee).toFixed(2)}</div>
              <div><span className="text-gray-400">Start:</span> {new Date(r.start_date).toLocaleDateString()}</div>
              <div><span className="text-gray-400">End:</span> {new Date(r.end_date).toLocaleDateString()}</div>
              <div className="col-span-2"><span className="text-gray-400">Return:</span> {r.return_date ? new Date(r.return_date).toLocaleDateString() : '-'}</div>
            </div>
          </div>
        ))}
        {report.length === 0 && (
          <div className="text-center py-12 text-gray-400">No records found</div>
        )}
      </div>
    </div>
  );
}
