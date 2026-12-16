import { useEffect, useState } from 'react';
import { Bell, Search, CalendarDays } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function Topbar() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const [today] = useState(() => new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }));

  useEffect(() => {
    api.get('/notifications').then(({ data }) => {
      setUnread(data.filter(n => !n.read).length);
    }).catch(() => {});
  }, [user?._id]);

  return (
    <header className="care-topbar">
      <div className="care-search">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search records..."
          aria-label="Search records"
        />
      </div>
      <div className="care-topbar-actions">
        <span className="care-date"><CalendarDays size={16} />{today}</span>
        <Link to="/notifications" className="care-notification-link" aria-label={`${unread} unread notifications`}>
          <Bell size={20} />
          {unread > 0 && (
            <span className="care-notification-count">
              {unread}
            </span>
          )}
        </Link>
        <div className="care-topbar-user">
          <div className="care-avatar">
            {user?.avatar
              ? <img src={user.avatar} alt="" className="h-full w-full rounded-full object-cover" />
              : user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="care-user-copy">
            <span>{user?.name}</span>
            <small>{user?.role}</small>
          </div>
        </div>
      </div>
    </header>
  );
}
