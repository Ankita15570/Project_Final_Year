import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FileText, ClipboardList, FlaskConical, ArrowRight } from 'lucide-react';
import { StatusBadge } from '../../components/UI';
import api from '../../api/axios';
import { useAuth } from '../../context/useAuth';
import { formatDate } from '../../utils/formatters';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/appointments'),
      api.get('/records'),
      api.get('/prescriptions'),
      api.get('/lab-reports'),
    ]).then(([a, r, p, l]) => {
      setAppointments(a.data);
      setRecords(r.data);
      setPrescriptions(p.data);
      setLabReports(l.data);
    }).catch(() => {});
  }, []);

  const upcoming = appointments.filter(a => new Date(a.date) >= new Date() && a.status !== 'Cancelled');

  const cards = [
    { title: 'My Appointments', value: appointments.length, icon: Calendar, color: 'bg-blue-50 text-blue-600', path: '/appointments' },
    { title: 'Medical Records', value: records.length, icon: FileText, color: 'bg-indigo-50 text-indigo-600', path: '/records' },
    { title: 'Prescriptions', value: prescriptions.length, icon: ClipboardList, color: 'bg-emerald-50 text-emerald-600', path: '/prescriptions' },
    { title: 'Lab Reports', value: labReports.length, icon: FlaskConical, color: 'bg-amber-50 text-amber-600', path: '/lab-reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome back, {user?.name}! 👋</h1>
        <p className="text-blue-200 mt-1">You have {upcoming.length} upcoming appointment{upcoming.length !== 1 ? 's' : ''}.</p>
        <div className="flex gap-4 mt-3 text-sm text-blue-200">
          <span>Age: {user?.age || 'N/A'}</span>
          <span>•</span>
          <span>Gender: {user?.gender || 'N/A'}</span>
          <span>•</span>
          <span>{user?.phone || 'N/A'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(({ title, value, icon: Icon, color, path }) => (
          <Link key={path} to={path} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-lg ${color}`}>
                <Icon size={20} />
              </div>
              <ArrowRight size={16} className="text-gray-300 group-hover:text-blue-500 transition-colors" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{title}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-800">Upcoming Appointments</h2>
            <Link to="/appointments" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {upcoming.length === 0 ? (
              <p className="text-center py-10 text-gray-400 text-sm">No upcoming appointments</p>
            ) : upcoming.slice(0, 4).map(a => (
              <div key={a._id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{a.doctor?.name}</p>
                  <p className="text-xs text-gray-500">{a.doctor?.specialization} • {a.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-700">{formatDate(a.date)}</p>
                  <p className="text-xs text-gray-500">{a.timeSlot}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-800">Recent Lab Reports</h2>
            <Link to="/lab-reports" className="text-sm text-blue-600 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {labReports.length === 0 ? (
              <p className="text-center py-10 text-gray-400 text-sm">No lab reports</p>
            ) : labReports.slice(0, 4).map(r => (
              <div key={r._id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{r.testName}</p>
                  <p className="text-xs text-gray-500">{formatDate(r.date)}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
