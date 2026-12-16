import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Plus, Edit2, Trash2 } from 'lucide-react';
import { Modal, Input, Select, Btn } from '../components/UI';
import api from '../api/axios';

const typeColors = {
  appointment: 'bg-blue-100 text-blue-600',
  lab: 'bg-green-100 text-green-600',
  billing: 'bg-amber-100 text-amber-600',
  general: 'bg-gray-100 text-gray-600',
};

const typeIcons = {
  appointment: '📅',
  lab: '🧪',
  billing: '💳',
  general: '🔔',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({ message: '', type: 'general' });

  const load = () => api.get('/notifications')
    .then(r => setNotifications(r.data))
    .catch(error => setSaveError(error.response?.data?.message || 'Unable to load notifications.'));
  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setSaveError('');
    setForm({ message: '', type: 'general' });
    setShowModal(true);
  };

  const openEdit = (notification) => {
    setEditing(notification._id);
    setSaveError('');
    setForm({ message: notification.message, type: notification.type });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    try {
      if (editing) await api.put(`/notifications/${editing}`, form);
      else await api.post('/notifications', form);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to save the notification. Please try again.');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this notification?')) return;
    try {
      await api.delete(`/notifications/${id}`);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to delete the notification. Please try again.');
    }
  };

  const markAllRead = async () => {
    setSaveError('');
    try {
      await api.put('/notifications/mark-all-read');
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to mark notifications as read.');
    }
  };

  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">{unread} unread notifications</p>
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <button onClick={markAllRead}
              className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
              <CheckCheck size={16} />
              Mark All Read
            </button>
          )}
          <Btn onClick={openAdd}><Plus size={16} className="inline mr-1" />Add Notification</Btn>
        </div>
      </div>

      {saveError && !showModal && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50">
        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400 text-sm">No notifications</p>
          </div>
        ) : notifications.map(n => (
          <div key={n._id} className={`flex items-start gap-4 px-5 py-4 transition-colors ${!n.read ? 'bg-blue-50/50' : ''}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${typeColors[n.type]}`}>
              {typeIcons[n.type]}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm ${!n.read ? 'font-medium text-gray-800' : 'text-gray-600'}`}>{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(n.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div className="flex gap-2">
              <button aria-label="Edit notification" onClick={() => openEdit(n)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
              <button aria-label="Delete notification" onClick={() => remove(n._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
            </div>
            {!n.read && <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 flex-shrink-0" />}
          </div>
        ))}
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Notification' : 'Add Notification'} onClose={() => setShowModal(false)}>
          <form onSubmit={save} className="space-y-4">
            <Input label="Message" value={form.message} onChange={e => setForm(current => ({ ...current, message: e.target.value }))} required />
            <Select label="Type" value={form.type} onChange={e => setForm(current => ({ ...current, type: e.target.value }))}>
              <option value="general">General</option>
              <option value="appointment">Appointment</option>
              <option value="lab">Lab</option>
              <option value="billing">Billing</option>
            </Select>
            {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">{editing ? 'Update Notification' : 'Save Notification'}</Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
