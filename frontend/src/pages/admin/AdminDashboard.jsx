import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Stethoscope, CalendarDays, Wallet, TrendingUp, TrendingDown,
  ArrowUpRight, Clock3, UserRound,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { StatusBadge } from '../../components/UI';
import api from '../../api/axios';
import { formatCurrency, formatDate } from '../../utils/formatters';

const DEMOGRAPHIC_COLORS = ['#2583e8', '#ed6595', '#a8b7c9'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const monthKey = (value) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}`;
};

const dateKey = (value) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

const monthChange = (current, previous) => {
  if (!previous) return current ? 'New this month' : 'No change';
  const change = Math.round(((current - previous) / previous) * 100);
  return `${change > 0 ? '+' : ''}${change}% vs last month`;
};

const countByMonth = (items, dateField, month) =>
  items.filter(item => monthKey(item[dateField]) === `${month.getFullYear()}-${month.getMonth()}`).length;

const sumByMonth = (items, dateField, month) =>
  items
    .filter(item => item.status === 'Paid' && monthKey(item[dateField]) === `${month.getFullYear()}-${month.getMonth()}`)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

const timeValue = (value = '') => {
  const match = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const [, hour, minute, meridiem] = match;
  return (Number(hour) % 12 + (meridiem.toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(minute);
};

function MetricCard({ title, value, note, icon: Icon, tone }) {
  const positive = note.startsWith('+') || note.startsWith('New');
  const neutral = note === 'No change';
  return (
    <article className={`care-metric-card ${tone}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-600">{title}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>
        </div>
        <span className="care-metric-icon"><Icon size={19} /></span>
      </div>
      <div className={`mt-3 inline-flex items-center gap-1 text-[10px] font-bold ${neutral ? 'text-slate-500' : positive ? 'text-emerald-700' : 'text-rose-700'}`}>
        {!neutral && (positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />)}
        {note}
      </div>
    </article>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState({ users: [], appointments: [], billing: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/users'),
      api.get('/appointments'),
      api.get('/billing'),
    ]).then(([users, appointments, billing]) => {
      setData({ users: users.data, appointments: appointments.data, billing: billing.data });
    }).catch((err) => {
      setError(err.response?.data?.message || 'Unable to load dashboard data. Please try again.');
    }).finally(() => setLoading(false));
  }, []);

  const [now] = useState(() => new Date());
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const doctors = data.users.filter(user => user.role === 'doctor');
  const patients = data.users.filter(user => user.role === 'patient');
  const paidBills = data.billing.filter(bill => bill.status === 'Paid');
  const revenue = paidBills.reduce((sum, bill) => sum + Number(bill.amount || 0), 0);
  const monthlyAppointments = countByMonth(data.appointments, 'date', thisMonth);
  const previousAppointments = countByMonth(data.appointments, 'date', lastMonth);
  const monthlyPatients = countByMonth(patients, 'createdAt', thisMonth);
  const previousPatients = countByMonth(patients, 'createdAt', lastMonth);
  const monthlyDoctors = countByMonth(doctors, 'createdAt', thisMonth);
  const previousDoctors = countByMonth(doctors, 'createdAt', lastMonth);
  const monthlyRevenue = sumByMonth(data.billing, 'date', thisMonth);
  const previousRevenue = sumByMonth(data.billing, 'date', lastMonth);

  const thisMonthAppointments = data.appointments.filter(item => monthKey(item.date) === `${thisMonth.getFullYear()}-${thisMonth.getMonth()}`);
  const lastMonthAppointments = data.appointments.filter(item => monthKey(item.date) === `${lastMonth.getFullYear()}-${lastMonth.getMonth()}`);
  const trendData = WEEKDAYS.map((day, weekday) => ({
    day,
    thisMonth: thisMonthAppointments.filter(item => (new Date(item.date).getDay() + 6) % 7 === weekday).length,
    lastMonth: lastMonthAppointments.filter(item => (new Date(item.date).getDay() + 6) % 7 === weekday).length,
  }));

  const demographics = [
    { name: 'Male', value: patients.filter(patient => patient.gender === 'Male').length },
    { name: 'Female', value: patients.filter(patient => patient.gender === 'Female').length },
    { name: 'Other', value: patients.filter(patient => patient.gender && !['Male', 'Female'].includes(patient.gender)).length },
  ];
  const totalDemographics = demographics.reduce((sum, item) => sum + item.value, 0);
  const todayAppointments = data.appointments
    .filter(appointment => dateKey(appointment.date) === dateKey(now) && appointment.status !== 'Cancelled')
    .sort((a, b) => timeValue(a.timeSlot) - timeValue(b.timeSlot));
  const recentAppointments = [...data.appointments]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" /></div>;
  }
  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700" role="alert">
        <h1 className="font-semibold">Unable to load the admin dashboard</h1>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="care-dashboard space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="care-eyebrow">OVERVIEW</p>
          <h1 className="mt-1 text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-xs text-slate-500">Welcome back! Here&apos;s what&apos;s happening today.</p>
        </div>
        <p className="text-xs font-medium text-slate-500">
          {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Key metrics">
        <MetricCard title="Total Patients" value={patients.length.toLocaleString('en-IN')} note={monthChange(monthlyPatients, previousPatients)} icon={Users} tone="care-metric-blue" />
        <MetricCard title="Total Doctors" value={doctors.length.toLocaleString('en-IN')} note={monthChange(monthlyDoctors, previousDoctors)} icon={Stethoscope} tone="care-metric-teal" />
        <MetricCard title="Appointments" value={data.appointments.length.toLocaleString('en-IN')} note={monthChange(monthlyAppointments, previousAppointments)} icon={CalendarDays} tone="care-metric-purple" />
        <MetricCard title="Revenue" value={formatCurrency(revenue)} note={monthChange(monthlyRevenue, previousRevenue)} icon={Wallet} tone="care-metric-green" />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12" aria-label="Dashboard analytics">
        <article className="care-dashboard-panel xl:col-span-6">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">Appointment Trends</h2>
              <p className="mt-1 text-[10px] text-slate-500">This month compared with last month</p>
            </div>
            <div className="flex gap-3 pt-1 text-[10px] font-medium text-slate-500">
              <span className="flex items-center gap-1"><i className="care-legend-dot bg-blue-600" />This Month</span>
              <span className="flex items-center gap-1"><i className="care-legend-dot bg-sky-300" />Last Month</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={185}>
            <LineChart data={trendData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="#edf2f7" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8292a8' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: '#8292a8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line type="monotone" dataKey="thisMonth" stroke="#1876e8" strokeWidth={2.5} dot={{ r: 2, fill: '#1876e8' }} activeDot={{ r: 4 }} name="This Month" />
              <Line type="monotone" dataKey="lastMonth" stroke="#9bc7f1" strokeWidth={2} dot={{ r: 2, fill: '#9bc7f1' }} activeDot={{ r: 4 }} name="Last Month" />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="care-dashboard-panel xl:col-span-3">
          <div className="mb-2">
            <h2 className="text-sm font-bold">Patient Demographics</h2>
            <p className="mt-1 text-[10px] text-slate-500">Gender distribution</p>
          </div>
          {totalDemographics > 0 ? (
            <div className="flex items-center justify-center gap-3">
              <ResponsiveContainer width="55%" height={150}>
                <PieChart>
                  <Pie data={demographics.filter(item => item.value > 0)} cx="50%" cy="50%" innerRadius={39} outerRadius={59} paddingAngle={3} dataKey="value" stroke="none">
                    {demographics.filter(item => item.value > 0).map((item) => (
                      <Cell key={item.name} fill={DEMOGRAPHIC_COLORS[demographics.findIndex(entry => entry.name === item.name)]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {demographics.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2 text-[10px] text-slate-600">
                    <i className="care-legend-dot" style={{ backgroundColor: DEMOGRAPHIC_COLORS[index] }} />
                    <span>{item.name}</span>
                    <strong className="text-slate-800">{Math.round((item.value / totalDemographics) * 100)}%</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-[150px] items-center justify-center text-xs text-slate-400">No patient demographics yet</div>
          )}
        </article>

        <article className="care-dashboard-panel xl:col-span-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">Today&apos;s Schedule</h2>
              <p className="mt-1 text-[10px] text-slate-500">{todayAppointments.length} appointments</p>
            </div>
            <Clock3 size={17} className="text-slate-400" />
          </div>
          {todayAppointments.length > 0 ? (
            <div className="care-schedule-list">
              {todayAppointments.slice(0, 4).map(appointment => (
                <div key={appointment._id} className="care-schedule-item">
                  <span className="care-schedule-time">{appointment.timeSlot}</span>
                  <span className="care-schedule-marker" />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-slate-700">{appointment.doctor?.name || 'Doctor not assigned'}</p>
                    <p className="truncate text-[10px] text-slate-500">{appointment.doctor?.specialization || appointment.type}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-[150px] items-center justify-center text-center text-xs text-slate-400">No appointments scheduled for today</div>
          )}
        </article>
      </section>

      <section className="care-dashboard-panel overflow-hidden p-0" aria-label="Recent appointments">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-sm font-bold">Recent Appointments</h2>
            <p className="mt-1 text-[10px] text-slate-500">Latest patient visits across CareSync</p>
          </div>
          <Link to="/appointments" className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900">
            View All <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[610px] text-left text-xs">
            <thead>
              <tr>
                {['Patient', 'Doctor', 'Date & Time', 'Status'].map(title => (
                  <th key={title} className="px-4 py-2.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 sm:px-5">{title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentAppointments.map(appointment => (
                <tr key={appointment._id} className="border-t border-slate-50">
                  <td className="px-4 py-2.5 sm:px-5">
                    <span className="flex items-center gap-2 font-semibold text-slate-700">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-blue-50 text-blue-700"><UserRound size={14} /></span>
                      {appointment.patient?.name || 'Unknown patient'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 sm:px-5">{appointment.doctor?.name || 'Unassigned'}</td>
                  <td className="px-4 py-2.5 text-slate-600 sm:px-5">
                    <span>{formatDate(appointment.date)}</span>
                    <span className="ml-2 text-slate-400">{appointment.timeSlot}</span>
                  </td>
                  <td className="px-4 py-2.5 sm:px-5"><StatusBadge status={appointment.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {recentAppointments.length === 0 && <p className="py-8 text-center text-xs text-slate-400">No appointments found</p>}
        </div>
      </section>
    </div>
  );
}
