import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { StatusBadge, Modal, Input, Select, Btn } from '../components/UI';
import api from '../api/axios';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', age: '', gender: 'Male', specialization: '', role: 'doctor', status: 'Active' });

  const load = () => api.get('/users?role=doctor')
    .then(r => setDoctors(r.data))
    .catch(error => setSaveError(error.response?.data?.message || 'Unable to load doctors.'));
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openAdd = () => { setEditing(null); setSaveError(''); setForm({ name: '', email: '', password: 'doctor123', phone: '', age: '', gender: 'Male', specialization: '', role: 'doctor', status: 'Active' }); setShowModal(true); };
  const openEdit = (d) => { setEditing(d._id); setSaveError(''); setForm({ name: d.name, email: d.email, password: '', phone: d.phone || '', age: d.age || '', gender: d.gender || 'Male', specialization: d.specialization || '', role: 'doctor', status: d.status }); setShowModal(true); };

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    try {
      if (editing) await api.put(`/users/${editing}`, form);
      else await api.post('/users', form);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to save the doctor. Please try again.');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete doctor?')) return;
    setSaveError('');
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to delete the doctor. Please try again.');
    }
  };

  const filtered = doctors.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Doctors</h1>
          <p className="text-gray-500 text-sm mt-1">{doctors.length} registered doctors</p>
        </div>
        <Btn onClick={openAdd}><Plus size={16} className="inline mr-1" />Add Doctor</Btn>
      </div>

      {saveError && !showModal && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Doctor', 'Specialization', 'Contact', 'Age/Gender', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 overflow-hidden rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                        {d.avatar ? <img src={d.avatar} alt="" className="h-full w-full object-cover" /> : d.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{d.name}</p>
                        <p className="text-xs text-gray-400">{d.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{d.specialization || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{d.phone || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{d.age || '—'} / {d.gender || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(d)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
                      <button onClick={() => remove(d._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No doctors found</p>}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Doctor' : 'Add Doctor'} onClose={() => setShowModal(false)}>
          <form onSubmit={save} className="space-y-4">
            <Input label="Full Name" value={form.name} onChange={e => set('name', e.target.value)} required />
            <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} required />
            {!editing && <Input label="Password" type="password" value={form.password} onChange={e => set('password', e.target.value)} required />}
            <Input label="Phone (+91)" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 00000" />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Age" type="number" value={form.age} onChange={e => set('age', e.target.value)} />
              <Select label="Gender" value={form.gender} onChange={e => set('gender', e.target.value)}>
                <option>Male</option><option>Female</option><option>Other</option>
              </Select>
            </div>
            <Input label="Specialization" value={form.specialization} onChange={e => set('specialization', e.target.value)} placeholder="e.g. Cardiology" />
            <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}>
              <option>Active</option><option>Inactive</option>
            </Select>
            {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">{editing ? 'Update' : 'Add Doctor'}</Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
