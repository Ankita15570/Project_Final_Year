import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Download } from 'lucide-react';
import { StatusBadge, Modal, Input, Select, Btn } from '../components/UI';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import { formatDate } from '../utils/formatters';

export default function LabReports() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({ patient: '', doctor: '', testName: '', date: '', status: 'Pending', result: '' });

  const load = () => api.get('/lab-reports')
    .then(r => setReports(r.data))
    .catch(error => setSaveError(error.response?.data?.message || 'Unable to load lab reports.'));
  useEffect(() => {
    load();
    if (user?.role !== 'patient') api.get('/users?role=patient').then(r => setPatients(r.data)).catch(() => {});
    if (user?.role === 'admin') api.get('/users?role=doctor').then(r => setDoctors(r.data)).catch(() => {});
  }, [user?.role]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openAdd = () => {
    setEditing(null);
    setSaveError('');
    setForm({ patient: '', doctor: user.role === 'doctor' ? user._id : '', testName: '', date: new Date().toISOString().split('T')[0], status: 'Pending', result: '' });
    setShowModal(true);
  };

  const openEdit = (report) => {
    setEditing(report._id);
    setSaveError('');
    setForm({
      patient: report.patient?._id || '',
      doctor: report.doctor?._id || '',
      testName: report.testName || '',
      date: report.date ? new Date(report.date).toISOString().split('T')[0] : '',
      status: report.status || 'Pending',
      result: report.result || '',
    });
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    try {
      const payload = { ...form, doctor: user.role === 'doctor' ? user._id : form.doctor };
      if (editing) await api.put(`/lab-reports/${editing}`, payload);
      else await api.post('/lab-reports', payload);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to save the lab report. Please try again.');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete report?')) return;
    setSaveError('');
    try {
      await api.delete(`/lab-reports/${id}`);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to delete the lab report. Please try again.');
    }
  };

  const downloadReport = async (report) => {
    setSaveError('');
    try {
      const response = await api.get(`/lab-reports/${report._id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      const disposition = response.headers['content-disposition'];
      const filenameMatch = disposition?.match(/filename="?([^"]+)"?/i);
      link.href = url;
      link.download = filenameMatch?.[1] || `lab-report-${report._id}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      // Response is a blob when responseType is 'blob', parse it to get the error message
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const json = JSON.parse(text);
          setSaveError(json.message || 'Unable to download the lab report.');
        } catch {
          setSaveError('Unable to download the lab report.');
        }
      } else {
        setSaveError(error.response?.data?.message || 'Unable to download the lab report.');
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Lab Reports</h1>
          <p className="text-gray-500 text-sm mt-1">{reports.length} reports</p>
        </div>
        {user.role !== 'patient' && (
          <Btn onClick={openAdd}><Plus size={16} className="inline mr-1" />Add Report</Btn>
        )}
      </div>

      {saveError && !showModal && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Patient', 'Test Name', 'Date', 'Result', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{r.patient?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{r.testName}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(r.date)}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{r.result || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {r.status === 'Ready' && (
                        <button
                          type="button"
                          onClick={() => downloadReport(r)}
                          aria-label={`Download ${r.testName} lab report`}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Download"
                        >
                          <Download size={14} />
                        </button>
                      )}
                      {user.role !== 'patient' && (
                        <>
                          <button aria-label="Edit lab report" onClick={() => openEdit(r)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
                          <button aria-label="Delete lab report" onClick={() => remove(r._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {reports.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No lab reports found</p>}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Lab Report' : 'Add Lab Report'} onClose={() => setShowModal(false)}>
          <form onSubmit={save} className="space-y-4">
            <Select label="Patient" value={form.patient} onChange={e => set('patient', e.target.value)} required>
              <option value="">Select patient</option>
              {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </Select>
            {user.role === 'admin' && (
              <Select label="Doctor" value={form.doctor} onChange={e => set('doctor', e.target.value)} required>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
              </Select>
            )}
            <Input label="Test Name" value={form.testName} onChange={e => set('testName', e.target.value)} placeholder="e.g. CBC, Sugar Test, Lipid Profile" required />
            <Input label="Date" type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
            <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}>
              <option>Pending</option><option>Ready</option>
            </Select>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Result</label>
              <textarea value={form.result} onChange={e => set('result', e.target.value)} rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">{editing ? 'Update Report' : 'Save Report'}</Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
