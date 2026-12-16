import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { StatusBadge, Modal, Input, Btn } from '../components/UI';
import api from '../api/axios';
import { formatCurrency } from '../utils/formatters';

export default function Pharmacy() {
  const [medicines, setMedicines] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({ name: '', stock: '', price: '', category: '' });

  const load = () => api.get('/pharmacy')
    .then(r => setMedicines(r.data))
    .catch(error => setSaveError(error.response?.data?.message || 'Unable to load pharmacy inventory.'));
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const openAdd = () => { setEditing(null); setSaveError(''); setForm({ name: '', stock: '', price: '', category: '' }); setShowModal(true); };
  const openEdit = (m) => { setEditing(m._id); setSaveError(''); setForm({ name: m.name, stock: m.stock, price: m.price, category: m.category || '' }); setShowModal(true); };

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    try {
      if (editing) await api.put(`/pharmacy/${editing}`, form);
      else await api.post('/pharmacy', form);
      setShowModal(false);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to save the inventory item. Please try again.');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete medicine?')) return;
    setSaveError('');
    try {
      await api.delete(`/pharmacy/${id}`);
      load();
    } catch (error) {
      setSaveError(error.response?.data?.message || 'Unable to delete the inventory item. Please try again.');
    }
  };

  const filtered = medicines.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.category?.toLowerCase().includes(search.toLowerCase())
  );

  const inStock = medicines.filter(m => m.status === 'In Stock').length;
  const lowStock = medicines.filter(m => m.status === 'Low Stock').length;
  const outOfStock = medicines.filter(m => m.status === 'Out of Stock').length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Pharmacy Inventory</h1>
          <p className="text-gray-500 text-sm mt-1">{medicines.length} medicines</p>
        </div>
        <Btn onClick={openAdd}><Plus size={16} className="inline mr-1" />Add Medicine</Btn>
      </div>

      {saveError && !showModal && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-2xl font-bold text-green-600">{inStock}</p>
          <p className="text-sm text-gray-500 mt-1">In Stock</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-2xl font-bold text-amber-600">{lowStock}</p>
          <p className="text-sm text-gray-500 mt-1">Low Stock</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-2xl font-bold text-red-600">{outOfStock}</p>
          <p className="text-sm text-gray-500 mt-1">Out of Stock</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicines..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Medicine', 'Category', 'Stock', 'Price', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => (
                <tr key={m._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{m.name}</td>
                  <td className="px-4 py-3 text-gray-600">{m.category || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{m.stock} units</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{formatCurrency(m.price)}</td>
                  <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(m)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 size={14} /></button>
                      <button onClick={() => remove(m._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center py-10 text-gray-400 text-sm">No medicines found</p>}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Medicine' : 'Add Medicine'} onClose={() => setShowModal(false)}>
          <form onSubmit={save} className="space-y-4">
            <Input label="Medicine Name" value={form.name} onChange={e => set('name', e.target.value)} required />
            <Input label="Category" value={form.category} onChange={e => set('category', e.target.value)} placeholder="e.g. Cardiovascular, Pain Relief" />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Stock (units)" type="number" value={form.stock} onChange={e => set('stock', e.target.value)} required />
              <Input label="Price (₹)" type="number" value={form.price} onChange={e => set('price', e.target.value)} required />
            </div>
            {saveError && <p role="alert" className="text-sm text-red-600">{saveError}</p>}
            <div className="flex gap-3 pt-2">
              <Btn type="submit" className="flex-1">{editing ? 'Update' : 'Add Medicine'}</Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
