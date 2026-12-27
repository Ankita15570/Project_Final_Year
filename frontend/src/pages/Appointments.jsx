import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search, ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { StatusBadge, Modal, Select, Btn } from '../components/UI';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import { formatDate } from '../utils/formatters';

const TIME_SLOTS = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM'];

const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [saveError, setSaveError] = useState('');
  const [todayKey] = useState(() => toDateKey(new Date()));
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [form, setForm] = useState({ patient: '', doctor: '', date: '', timeSlot: '09:00 AM', type: 'Consultation', status: 'Pending' });

  const load = () => api.get('/appointments')
    .then(r => setAppointments(r.data))
    .catch(error => setSaveError(error.response?.data?.message || 'Unable to load appointments.'));

  useEffect(() => {
    load();
    api.get('/users?role=doctor').then(r => setDoctors(r.data))
      .catch(error => setSaveError(error.response?.data?.message || 'Unable to load doctors.'));
    if (user?.role !== 'patient') api.get('/users?role=patient').then(r => setPatients(r.data))
      .catch(() => {});
  }, [user?.role]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openAdd = () => {
    setEditing(null);
    setSaveError('');
    const today = new Date();
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setForm({ patient: user.role === 'patient' ? user._id : '', doctor: user.role === 'doctor' ? user._id : '', date: toDateKey(today), timeSlot: '09:00 AM', type: 'Consultation', status: 'Pending' });
    setShowModal(true);
  };

  const openEdit = (a) => {
    setEditing(a._id);
    setSaveError('');
    const date = a.date ? new Date(a.date) : new Date();
    setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    setForm({ patient: a.patient?._id || '', doctor: user.role === 'doctor' ? user._id : a.doctor?._id || '', date: toDateKey(date), timeSlot: a.timeSlot, type: a.type, status: a.status });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    const payload = {
      ...form,
      patient: user.role === 'patient' ? user._id : form.patient,
      doctor: user.role === 'doctor' ? user._id : form.doctor,
    };
    try {
      if (editing) await api.put(`/appointments/${editing}`, payload);
      else await api.post('/appointments', payload);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to save the appointment. Please try again.');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this appointment?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to delete the appointment. Please try again.');
    }
  };

  const filtered = appointments.filter(a =>
    a.patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.doctor?.name?.toLowerCase().includes(search.toLowerCase())
  );
  const selectedDoctor = doctors.find(doctor => doctor._id === form.doctor);
  const calendarStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const calendarDays = [
    ...Array.from({ length: calendarStart }, (_, index) => ({ key: `blank-${index}`, date: null })),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), index + 1);
      return { key: toDateKey(date), date };
    }),
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Appointments</h1>
          <p className="text-gray-500 text-sm mt-1">{appointments.length} total appointments</p>
        </div>
        <Btn onClick={openAdd}><Plus size={16} className="inline mr-1" />Book Appointment</Btn>
      </div>

      {saveError && !showModal && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search appointments..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Patient', 'Doctor', 'Date', 'Time', 'Type', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{a.patient?.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    <div>{a.doctor?.name}</div>
                    <div className="text-xs text-gray-400">{a.doctor?.specialization}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(a.date)}</td>
                  <td className="px-4 py-3 text-gray-600">{a.timeSlot}</td>
                  <td className="px-4 py-3 text-gray-600">{a.type}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(a)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
                      <button aria-label="Delete appointment" onClick={() => remove(a._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No appointments found</p>}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Appointment' : 'Book Appointment'} onClose={() => setShowModal(false)}>
          <form onSubmit={save} className="space-y-4">
            {user.role !== 'patient' && (
              <Select label="Patient" value={form.patient} onChange={e => set('patient', e.target.value)} required>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </Select>
            )}
            {user.role !== 'doctor' && (
              <Select label="Doctor" value={form.doctor} onChange={e => set('doctor', e.target.value)} required>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d._id} value={d._id}>{d.name} - {d.specialization}</option>)}
              </Select>
            )}
            {selectedDoctor?.phone && (
              <a
                href={`tel:${selectedDoctor.phone.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
              >
                Call {selectedDoctor.name}: {selectedDoctor.phone}
              </a>
            )}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <section className="care-calendar" aria-label="Choose appointment date">
                <div className="care-calendar-heading">
                  <div>
                    <span className="care-eyebrow">SELECT DATE</span>
                    <h3>{calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h3>
                  </div>
                  <div className="care-calendar-arrows">
                    <button type="button" aria-label="Previous month" onClick={() => setCalendarMonth(month => new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                      <ChevronLeft size={17} />
                    </button>
                    <button type="button" aria-label="Next month" onClick={() => setCalendarMonth(month => new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
                <div className="care-calendar-grid care-calendar-weekdays">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => <span key={day}>{day}</span>)}
                </div>
                <div className="care-calendar-grid">
                  {calendarDays.map(({ key, date }) => {
                    if (!date) return <span key={key} />;
                    const dateKey = toDateKey(date);
                    const disabled = dateKey < todayKey && !editing;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={disabled}
                        aria-pressed={form.date === dateKey}
                        onClick={() => set('date', dateKey)}
                        className={`${form.date === dateKey ? 'is-selected' : ''} ${dateKey === todayKey ? 'is-today' : ''}`}
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}
                </div>
                <p className="care-calendar-selected"><CalendarDays size={14} />{form.date ? new Date(`${form.date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Choose a date'}</p>
              </section>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Available Time Slots</label>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map(slot => (
                    <button key={slot} type="button" onClick={() => set('timeSlot', slot)}
                      className={`care-time-slot ${form.timeSlot === slot ? 'is-selected' : ''}`}>
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <Select label="Type" value={form.type} onChange={e => set('type', e.target.value)}>
              <option>General Checkup</option><option>Consultation</option><option>Follow Up</option>
            </Select>
            {(user.role === 'admin' || user.role === 'doctor') && (
              <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}>
                <option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option>
              </Select>
            )}
            {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1" disabled={!form.date}>Confirm Appointment</Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
