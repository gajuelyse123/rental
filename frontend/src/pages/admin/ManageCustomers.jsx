import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Mail, Phone, User } from 'lucide-react';

export default function ManageCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get('/customers');
        setCustomers(res.data);
      } catch (err) {
        console.error('Failed to fetch customers:', err);
      }
    };
    fetchCustomers();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Customers</h1>

      <div className="hidden md:block bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Full Name</th>
                <th className="text-left px-4 py-3 font-medium">Username</th>
                <th className="text-left px-4 py-3 font-medium">National ID</th>
                <th className="text-left px-4 py-3 font-medium">Phone</th>
                <th className="text-left px-4 py-3 font-medium">Email</th>
                <th className="text-left px-4 py-3 font-medium">Gender</th>
                <th className="text-left px-4 py-3 font-medium">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.customerId} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{c.full_name}</td>
                  <td className="px-4 py-3">{c.username}</td>
                  <td className="px-4 py-3">{c.national_ID}</td>
                  <td className="px-4 py-3">{c.phone}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3 capitalize">{c.gender}</td>
                  <td className="px-4 py-3">{new Date(c.registered_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center px-4 py-8 text-gray-400">No customers found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-3">
        {customers.map((c) => (
          <div key={c.customerId} className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center gap-2 mb-1">
              <User size={16} className="text-indigo-500" />
              <span className="font-semibold text-gray-800">{c.full_name}</span>
              <span className="text-xs text-gray-400 capitalize">({c.gender})</span>
            </div>
            <div className="text-sm text-gray-500 mb-1">@{c.username}</div>
            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
              <div><span className="text-gray-400">ID:</span> {c.national_ID}</div>
              <div className="flex items-center gap-1"><Phone size={12} className="text-gray-400" /> {c.phone}</div>
              <div className="col-span-2 flex items-center gap-1 truncate"><Mail size={12} className="text-gray-400" /> {c.email}</div>
              <div className="col-span-2"><span className="text-gray-400">Registered:</span> {new Date(c.registered_at).toLocaleDateString()}</div>
            </div>
          </div>
        ))}
        {customers.length === 0 && (
          <div className="text-center py-12 text-gray-400">No customers found</div>
        )}
      </div>
    </div>
  );
}
