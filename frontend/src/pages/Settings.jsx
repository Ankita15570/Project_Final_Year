import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Input, Select, Btn } from '../components/UI';
import api from '../api/axios';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
    age: user?.age || '', gender: user?.gender || 'Male', specialization: user?.specialization || '',
    avatar: user?.avatar || ''
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setPw = (k, v) => setPwForm(f => ({ ...f, [k]: v }));

  const chooseAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setMsg('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErr('Choose a JPG, PNG, or WebP image.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr('Choose an image smaller than 5 MB.');
      e.target.value = '';
      return;
    }

    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 512 / bitmap.width, 512 / bitmap.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image processing is unavailable.');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const avatar = canvas.toDataURL('image/jpeg', 0.82);
      if (avatar.length > 1000000) throw new Error('The processed image is too large. Choose a smaller image.');
      set('avatar', avatar);
    } catch (error) {
      setErr(error.message || 'Unable to process this image.');
    } finally {
      bitmap?.close();
      e.target.value = '';
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        age: form.age === '' ? undefined : Number(form.age),
        specialization: form.specialization.trim(),
      };
      const { data } = await api.put(`/users/${user._id}`, payload);
      updateUser(data);
      setForm(current => ({
        ...current,
        ...data,
        age: data.age ?? '',
        avatar: data.avatar ?? '',
      }));
      setMsg('Profile updated successfully!');
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    if (pwForm.newPassword !== pwForm.confirmPassword) { setErr('Passwords do not match'); return; }
    setMsg('Password change feature requires additional backend endpoint.');
  };

  const tabs = ['account', 'security', 'preferences'];

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account settings</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 overflow-hidden rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
            {form.avatar
              ? <img src={form.avatar} alt={`${form.name || 'Profile'} profile`} className="h-full w-full object-cover" />
              : user?.name?.charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800">{user?.name}</h2>
            <p className="text-sm text-gray-500 capitalize">{user?.role} {user?.specialization ? `• ${user.specialization}` : ''}</p>
            <p className="text-sm text-gray-400">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex border-b border-gray-100">
          {tabs.map(t => (
            <button key={t} onClick={() => { setActiveTab(t); setMsg(''); setErr(''); }}
              className={`px-5 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px
                ${activeTab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="p-5">
          {msg && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg mb-4">{msg}</div>}
          {err && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">{err}</div>}

          {activeTab === 'account' && (
            <form onSubmit={saveProfile} className="space-y-4">
              <Input label="Profile photo (JPG, PNG, or WebP; up to 5 MB)" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseAvatar} />
              {form.avatar && <button type="button" onClick={() => set('avatar', '')} className="text-sm text-red-600 hover:underline">Remove profile photo</button>}
              <Input label="Full Name" value={form.name} onChange={e => set('name', e.target.value)} />
              <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} />
              <Input label="Phone (+91)" value={form.phone} onChange={e => set('phone', e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Age" type="number" value={form.age} onChange={e => set('age', e.target.value)} />
                <Select label="Gender" value={form.gender} onChange={e => set('gender', e.target.value)}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </Select>
              </div>
              {user?.role === 'doctor' && (
                <Input label="Specialization" value={form.specialization} onChange={e => set('specialization', e.target.value)} />
              )}
              <Btn type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Btn>
            </form>
          )}

          {activeTab === 'security' && (
            <form onSubmit={changePassword} className="space-y-4">
              <Input label="Current Password" type="password" value={pwForm.currentPassword} onChange={e => setPw('currentPassword', e.target.value)} />
              <Input label="New Password" type="password" value={pwForm.newPassword} onChange={e => setPw('newPassword', e.target.value)} />
              <Input label="Confirm New Password" type="password" value={pwForm.confirmPassword} onChange={e => setPw('confirmPassword', e.target.value)} />
              <Btn type="submit">Change Password</Btn>
            </form>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-700">Email Notifications</p>
                  <p className="text-xs text-gray-400">Receive appointment reminders via email</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-700">SMS Notifications</p>
                  <p className="text-xs text-gray-400">Receive SMS for lab report updates</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">Dark Mode</p>
                  <p className="text-xs text-gray-400">Switch to dark theme</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
