import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { StatusBadge, Modal, Input, Select, Btn } from '../components/UI';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

export default function Patients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: 'patient123', phone: '', age: '', gender: 'Female', role: 'patient', status: 'Active' });

  const load = () => api.get('/users?role=patient')
    .then(r => setPatients(r.data))
    .catch(error => setSaveError(error.response?.data?.message || 'Unable to load patients.'));
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const openAdd = () => { setEditing(null); setSaveError(''); setForm({ name: '', email: '', password: 'patient123', phone: '', age: '', gender: 'Female', role: 'patient', status: 'Active' }); setShowModal(true); };
  const openEdit = (p) => { setEditing(p._id); setSaveError(''); setForm({ name: p.name, email: p.email, password: '', phone: p.phone || '', age: p.age || '', gender: p.gender || 'Female', role: 'patient', status: p.status }); setShowModal(true); };

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    try {
      if (editing) await api.put(`/users/${editing}`, form);
      else await api.post('/users', form);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to save the patient. Please try again.');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete patient?')) return;
    setSaveError('');
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to delete the patient. Please try again.');
    }
  };

  const filtered = patients.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Patients</h1>
          <p className="text-gray-500 text-sm mt-1">{patients.length} registered patients</p>
        </div>
        {user.role === 'admin' && <Btn onClick={openAdd}><Plus size={16} className="inline mr-1" />Add Patient</Btn>}
      </div>

      {saveError && !showModal && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Patient', 'Age', 'Gender', 'Contact', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">{p.name?.charAt(0)}</div>
                      <div>
                        <p className="font-medium text-gray-800">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.age || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{p.gender || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{p.phone || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button aria-label="Edit patient" onClick={() => openEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
                      {user.role === 'admin' && <button aria-label="Delete patient" onClick={() => remove(p._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No patients found</p>}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Patient' : 'Add Patient'} onClose={() => setShowModal(false)}>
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
            <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}>
              <option>Active</option><option>Inactive</option>
            </Select>
            {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">{editing ? 'Update' : 'Add Patient'}</Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
