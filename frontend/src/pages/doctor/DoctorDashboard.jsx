import { useEffect, useState } from 'react';
import { Calendar, Users, ClipboardList, FlaskConical } from 'lucide-react';
import { KpiCard, StatusBadge } from '../../components/UI';
import api from '../../api/axios';
import { useAuth } from '../../context/useAuth';
import { formatDate } from '../../utils/formatters';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [today] = useState(() => new Date().toDateString());

  useEffect(() => {
    Promise.all([
      api.get('/appointments'),
      api.get('/prescriptions'),
      api.get('/lab-reports'),
    ]).then(([a, p, l]) => {
      setAppointments(a.data);
      setPrescriptions(p.data);
      setLabReports(l.data);
    }).finally(() => setLoading(false));
  }, []);

  const todayAppts = appointments.filter(a => new Date(a.date).toDateString() === today);
  const uniquePatients = [...new Set(appointments.map(a => a.patient?._id))];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold">Good morning, {user?.name}! 👋</h1>
        <p className="text-blue-200 mt-1">You have {todayAppts.length} appointments today.</p>
        <p className="text-sm text-blue-300 mt-1">{user?.specialization}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard title="Today's Appointments" value={todayAppts.length} icon={Calendar} color="bg-blue-600" />
        <KpiCard title="Total Patients" value={uniquePatients.length} icon={Users} color="bg-indigo-600" />
        <KpiCard title="Prescriptions" value={prescriptions.length} icon={ClipboardList} color="bg-emerald-600" />
        <KpiCard title="Lab Reports" value={labReports.length} icon={FlaskConical} color="bg-amber-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Today's Appointments</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {todayAppts.length === 0 ? (
            <p className="text-center py-10 text-gray-400 text-sm">No appointments today</p>
          ) : todayAppts.map(a => (
            <div key={a._id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                  {a.patient?.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-800 text-sm">{a.patient?.name}</p>
                  <p className="text-xs text-gray-500">{a.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">{a.timeSlot}</p>
                <StatusBadge status={a.status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Recent Appointments</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Patient', 'Date', 'Time', 'Type', 'Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {appointments.slice(0, 8).map(a => (
                <tr key={a._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{a.patient?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(a.date)}</td>
                  <td className="px-4 py-3 text-gray-600">{a.timeSlot}</td>
                  <td className="px-4 py-3 text-gray-600">{a.type}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
