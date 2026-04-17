import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, HeartPulse, Hospital, Bell, UserCircle, LogOut } from 'lucide-react';

const links = [
  { to: '/dashboard',              label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/dashboard/health-input', label: 'Health Input', icon: HeartPulse      },
  { to: '/dashboard/hospitals',    label: 'Hospitals',    icon: Hospital        },
  { to: '/dashboard/alerts',       label: 'Alerts',       icon: Bell            },
  { to: '/dashboard/profile',      label: 'Profile',      icon: UserCircle      },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <aside className="w-64 min-h-screen bg-white shadow-md flex flex-col">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-blue-600">CareNexis</h1>
        <p className="text-xs text-gray-400 mt-0.5">Senior Patient Portal</p>
      </div>
      <div className="px-4 py-4 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-700">{user.name || 'Patient'}</p>
        <p className="text-xs text-gray-400">{user.email || ''}</p>
      </div>
      <nav className="flex-1 px-4 py-5 space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/dashboard'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`
            }
          >
            <Icon size={18} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-5 border-t border-gray-100">
        <button
          onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); }}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}
