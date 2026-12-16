import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import {
  LayoutDashboard, Calendar, Users, FileText, FlaskConical,
  CreditCard, Pill, Bell, BarChart3, Settings, LogOut, Menu, X, Heart, Stethoscope, ClipboardList
} from 'lucide-react';

const navItems = {
  admin: [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/appointments', icon: Calendar, label: 'Appointments' },
    { path: '/doctors', icon: Stethoscope, label: 'Doctors' },
    { path: '/patients', icon: Users, label: 'Patients' },
    { path: '/records', icon: FileText, label: 'Medical Records' },
    { path: '/prescriptions', icon: ClipboardList, label: 'Prescriptions' },
    { path: '/lab-reports', icon: FlaskConical, label: 'Lab Reports' },
    { path: '/billing', icon: CreditCard, label: 'Billing' },
    { path: '/pharmacy', icon: Pill, label: 'Pharmacy' },
    { path: '/notifications', icon: Bell, label: 'Notifications' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ],
  doctor: [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/appointments', icon: Calendar, label: 'Appointments' },
    { path: '/patients', icon: Users, label: 'Patients' },
    { path: '/records', icon: FileText, label: 'Medical Records' },
    { path: '/prescriptions', icon: ClipboardList, label: 'Prescriptions' },
    { path: '/lab-reports', icon: FlaskConical, label: 'Lab Reports' },
    { path: '/notifications', icon: Bell, label: 'Notifications' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ],
  patient: [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/appointments', icon: Calendar, label: 'My Appointments' },
    { path: '/records', icon: FileText, label: 'Medical Records' },
    { path: '/prescriptions', icon: ClipboardList, label: 'Prescriptions' },
    { path: '/lab-reports', icon: FlaskConical, label: 'Lab Reports' },
    { path: '/billing', icon: CreditCard, label: 'Billing' },
    { path: '/notifications', icon: Bell, label: 'Notifications' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const items = navItems[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-4 left-4 z-50 lg:hidden bg-blue-800 text-white p-2 rounded-lg"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {open && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Sidebar */}
      <aside className={`care-sidebar fixed top-0 left-0 h-full w-64 text-white z-40 flex flex-col transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        
        {/* Logo */}
        <div className="care-brand flex items-center gap-3 px-6 py-5">
          <div className="care-brand-icon">
            <Heart size={20} className="text-white" />
          </div>
          <div>
            <h1>CareSync</h1>
            <p>Smart Healthcare</p>
          </div>
        </div>

        {/* User info */}
        <div className="care-profile px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="care-avatar care-sidebar-avatar">
              {user?.avatar
                ? <img src={user.avatar} alt="" className="h-full w-full rounded-full object-cover" />
                : user?.name?.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-blue-200 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="care-navigation flex-1 overflow-y-auto py-4 px-3" aria-label="Main navigation">
          {items.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setOpen(false)}
                className={`care-nav-link flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition-colors
                  ${active ? 'bg-blue-600 text-white' : 'text-blue-200 hover:bg-blue-900 hover:text-white'}`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="care-logout p-4">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
