import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, LogOut, User, LayoutDashboard, Users, ClipboardList, FileText, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/vehicles', label: 'Vehicles', icon: Car },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/rentals', label: 'Rentals', icon: ClipboardList },
    { to: '/admin/reports', label: 'Reports', icon: FileText },
  ];

  const customerLinks = [
    { to: '/dashboard', label: 'Browse', icon: Car },
    { to: '/my-rentals', label: 'My Rentals', icon: ClipboardList },
  ];

  const links = user.role === 'admin' ? adminLinks : customerLinks;

  return (
    <nav className="bg-indigo-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl" onClick={() => setOpen(false)}>
            <Car size={28} />
            <span>VRS</span>
          </Link>

          <button
            className="md:hidden p-2 hover:bg-indigo-600 rounded-lg transition"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="hidden md:flex items-center gap-6">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="flex items-center gap-1 hover:text-indigo-200 transition">
                <l.icon size={18} />
                <span>{l.label}</span>
              </Link>
            ))}
            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-indigo-500">
              <span className="flex items-center gap-1 text-sm">
                <User size={16} />
                {user.username}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 bg-indigo-800 hover:bg-indigo-900 px-3 py-1.5 rounded text-sm transition"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>

        {open && (
          <div className="md:hidden pb-4 space-y-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-indigo-600 transition"
              >
                <l.icon size={18} />
                <span>{l.label}</span>
              </Link>
            ))}
            <div className="border-t border-indigo-500 pt-2 mt-2 space-y-1">
              <div className="flex items-center gap-2 px-3 py-2 text-sm text-indigo-200">
                <User size={16} />
                {user.username}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-indigo-600 transition w-full text-left"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
