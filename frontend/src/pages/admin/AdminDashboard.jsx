import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Car, Users, ClipboardList, DollarSign, Activity, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/rentals/admin/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      }
    };
    fetchStats();
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-700"></div>
      </div>
    );
  }

  const cards = [
    { label: 'Total Vehicles', value: stats.totalVehicles, icon: Car, color: 'bg-blue-500' },
    { label: 'Available Vehicles', value: stats.availableVehicles, icon: Car, color: 'bg-green-500' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'bg-purple-500' },
    { label: 'Active Rentals', value: stats.activeRentals, icon: Activity, color: 'bg-orange-500' },
    { label: 'Completed Rentals', value: stats.completedRentals, icon: CheckCircle, color: 'bg-teal-500' },
    { label: 'Total Revenue', value: `$${Number(stats.totalRevenue).toLocaleString()}`, icon: DollarSign, color: 'bg-indigo-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-md p-6 flex items-center gap-4">
            <div className={`${card.color} p-3 rounded-lg`}>
              <card.icon size={24} className="text-white" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">{card.label}</p>
              <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
