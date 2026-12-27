import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Printer } from 'lucide-react';
import { Modal, Input, Select, Btn } from '../components/UI';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import { formatDate } from '../utils/formatters';

export default function Prescriptions() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({ patient: '', doctor: '', date: '', medications: [{ name: '', dosage: '', frequency: '' }], notes: '' });

  const load = () => api.get('/prescriptions')
    .then(r => setPrescriptions(r.data))
    .catch(error => setSaveError(error.response?.data?.message || 'Unable to load prescriptions.'));
  useEffect(() => {
    load();
    if (user?.role !== 'patient') api.get('/users?role=doctor').then(r => setDoctors(r.data)).catch(() => {});
    if (user?.role !== 'patient') api.get('/users?role=patient').then(r => setPatients(r.data)).catch(() => {});
  }, [user?.role]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setMed = (i, k, v) => setForm(f => {
    const meds = [...f.medications];
    meds[i] = { ...meds[i], [k]: v };
    return { ...f, medications: meds };
  });
  const addMed = () => setForm(f => ({ ...f, medications: [...f.medications, { name: '', dosage: '', frequency: '' }] }));
  const removeMed = (i) => setForm(f => ({ ...f, medications: f.medications.filter((_, idx) => idx !== i) }));

  const openAdd = () => {
    setEditing(null);
    setSaveError('');
    setForm({ patient: user.role === 'patient' ? user._id : '', doctor: user.role === 'doctor' ? user._id : '', date: new Date().toISOString().split('T')[0], medications: [{ name: '', dosage: '', frequency: '' }], notes: '' });
    setShowModal(true);
  };

  const openEdit = (prescription) => {
    setEditing(prescription._id);
    setSaveError('');
    setForm({
      patient: prescription.patient?._id || '',
      doctor: prescription.doctor?._id || '',
      date: prescription.date ? new Date(prescription.date).toISOString().split('T')[0] : '',
      medications: prescription.medications?.length
        ? prescription.medications.map(({ name, dosage, frequency }) => ({ name, dosage, frequency }))
        : [{ name: '', dosage: '', frequency: '' }],
      notes: prescription.notes || '',
    });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    try {
      if (editing) await api.put(`/prescriptions/${editing}`, form);
      else await api.post('/prescriptions', form);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to save the prescription. Please try again.');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete prescription?')) return;
    setSaveError('');
    try {
      await api.delete(`/prescriptions/${id}`);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to delete the prescription. Please try again.');
    }
  };

  const print = (p) => {
    const escape = (str) => String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Prescription</title></head><body style="font-family:sans-serif;padding:20px">
      <h2>CareSync - Prescription</h2>
      <p><b>Patient:</b> ${escape(p.patient?.name)} | <b>Doctor:</b> ${escape(p.doctor?.name)}</p>
      <p><b>Date:</b> ${formatDate(p.date)}</p>
      <hr/><h3>Medications</h3>
      <table border="1" cellpadding="8" style="border-collapse:collapse;width:100%">
        <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th></tr>
        ${p.medications.map(m => `<tr><td>${escape(m.name)}</td><td>${escape(m.dosage)}</td><td>${escape(m.frequency)}</td></tr>`).join('')}
      </table>
      ${p.notes ? `<p><b>Notes:</b> ${escape(p.notes)}</p>` : ''}
    </body></html>`);
    w.document.close();
    w.print();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Prescriptions</h1>
          <p className="text-gray-500 text-sm mt-1">{prescriptions.length} prescriptions</p>
        </div>
        {user.role !== 'patient' && <Btn onClick={openAdd}><Plus size={16} className="inline mr-1" />New Prescription</Btn>}
      </div>

      {saveError && !showModal && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Patient', 'Doctor', 'Date', 'Medications', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {prescriptions.map(p => (
                <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{p.patient?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{p.doctor?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(p.date)}</td>
                  <td className="px-4 py-3 text-gray-600">{p.medications?.map(m => m.name).join(', ')}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => print(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg" title="Print"><Printer size={14} /></button>
                      {user.role !== 'patient' && (
                        <>
                          <button aria-label="Edit prescription" onClick={() => openEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
                          <button aria-label="Delete prescription" onClick={() => remove(p._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {prescriptions.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No prescriptions found</p>}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Prescription' : 'New Prescription'} onClose={() => setShowModal(false)}>
          <form onSubmit={save} className="space-y-4">
            {user.role !== 'patient' && (
              <Select label="Patient" value={form.patient} onChange={e => set('patient', e.target.value)} required>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </Select>
            )}
            {user.role === 'admin' && (
              <Select label="Doctor" value={form.doctor} onChange={e => set('doctor', e.target.value)} required>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </Select>
            )}
            <Input label="Date" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Medications</label>
                <button type="button" onClick={addMed} className="text-xs text-blue-600 hover:underline">+ Add</button>
              </div>
              {form.medications.map((m, i) => (
                <div key={i} className="grid grid-cols-3 gap-2 mb-2">
                  <input value={m.name} onChange={e => setMed(i, 'name', e.target.value)} placeholder="Medicine" required
                    className="px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
                  <input value={m.dosage} onChange={e => setMed(i, 'dosage', e.target.value)} placeholder="Dosage"
                    className="px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
                  <div className="flex gap-1">
                    <input value={m.frequency} onChange={e => setMed(i, 'frequency', e.target.value)} placeholder="Frequency"
                      className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    {i > 0 && <button type="button" onClick={() => removeMed(i)} className="text-red-400 px-1">×</button>}
                  </div>
                </div>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">{editing ? 'Update Prescription' : 'Save Prescription'}</Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
