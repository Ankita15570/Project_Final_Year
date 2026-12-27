import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { formatCurrency } from '../utils/formatters';
import api from '../api/axios';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444'];

export default function Analytics() {
  const [bills, setBills] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('appointments');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/billing'), api.get('/appointments'), api.get('/users')])
      .then(([b, a, u]) => { setBills(b.data); setAppointments(a.data); setUsers(u.data); })
      .catch(err => setError(err.response?.data?.message || 'Unable to load analytics data.'));
  }, []);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const revenueData = months.map((m, i) => ({
    month: m,
    revenue: bills.filter(b => b.status === 'Paid' && new Date(b.date).getMonth() === i)
      .reduce((s, b) => s + b.amount, 0),
  }));

  const apptData = months.map((m, i) => ({
    month: m,
    count: appointments.filter(a => new Date(a.date).getMonth() === i).length,
  }));

  const totalRevenue = bills.filter(b => b.status === 'Paid').reduce((s, b) => s + b.amount, 0);
  const doctors = users.filter(u => u.role === 'doctor').length;
  const patients = users.filter(u => u.role === 'patient').length;

  const patientGrowth = [
    { name: 'New Patients', value: Math.ceil(patients * 0.6) },
    { name: 'Returning', value: Math.floor(patients * 0.4) },
  ];

  const kpis = [
    { label: 'Total Appointments', value: appointments.length, key: 'appointments' },
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), key: 'revenue' },
    { label: 'Total Patients', value: patients, key: 'patients' },
    { label: 'Total Doctors', value: doctors, key: 'doctors' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of system performance</p>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(k => (
          <button key={k.key} onClick={() => setFilter(k.key)}
            className={`p-4 rounded-xl border text-left transition-colors
              ${filter === k.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-gray-100 hover:border-blue-200'}`}>
            <p className={`text-sm ${filter === k.key ? 'text-blue-100' : 'text-gray-500'}`}>{k.label}</p>
            <p className={`text-2xl font-bold mt-1 ${filter === k.key ? 'text-white' : 'text-gray-800'}`}>{k.value}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Revenue Overview (Monthly)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={v => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Patient Growth</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={patientGrowth} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value">
                {patientGrowth.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Monthly Appointments</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={apptData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} name="Appointments" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
