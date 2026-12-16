import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import {
  Activity,
  Eye,
  EyeOff,
  HeartPulse,
  LockKeyhole,
  Mail,
} from 'lucide-react';

export default function Login() {
  const [tab, setTab] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', role: 'patient', age: '', gender: 'Male'
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <main className="care-login">
      <section className="auth-shell" aria-label="CareSync account access">
        <aside className="auth-brand-panel">
          <div className="auth-cross auth-cross-one" aria-hidden="true">+</div>
          <div className="auth-cross auth-cross-two" aria-hidden="true">+</div>
          <Activity className="auth-wave auth-wave-one" aria-hidden="true" />
          <Activity className="auth-wave auth-wave-two" aria-hidden="true" />
          <div className="auth-brand-content">
            <HeartPulse className="auth-brand-icon" aria-hidden="true" />
            <h1>CareSync</h1>
            <p className="auth-brand-subtitle">Smart Healthcare<br />Management System</p>
            <div className="auth-brand-promise">
              Your Health, Our Priority
            </div>
          </div>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-form-content">
            <div className="auth-tabs" role="tablist" aria-label="Account action">
              {['login', 'register'].map(action => (
                <button
                  key={action}
                  type="button"
                  role="tab"
                  aria-selected={tab === action}
                  onClick={() => { setTab(action); setError(''); }}
                  className={`auth-tab ${tab === action ? 'is-active' : ''}`}
                >
                  {action === 'login' ? 'Login' : 'Register'}
                </button>
              ))}
            </div>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="auth-form">
                <div className="auth-field">
                  <label htmlFor="login-email">Email Address</label>
                  <span className="auth-input-wrap">
                    <Mail size={17} aria-hidden="true" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={e => set('email', e.target.value)}
                      placeholder="you@example.com"
                    />
                  </span>
                </div>

                <div className="auth-field">
                  <label htmlFor="login-password">Password</label>
                  <span className="auth-input-wrap">
                    <LockKeyhole size={17} aria-hidden="true" />
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={form.password}
                      onChange={e => set('password', e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPass(!showPass)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </span>
                </div>

                <div className="auth-forgot-row">
                  <button
                    type="button"
                    onClick={() => setError('Password reset is not configured. Please contact your administrator.')}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button type="submit" disabled={loading} className="auth-submit">
                  {loading ? 'Signing in...' : 'Login'}
                </button>

                <div className="auth-divider"><span>OR</span></div>

                <div className="auth-socials">
                  <button
                    type="button"
                    onClick={() => setError('Google sign-in is not configured yet.')}
                  >
                    <span className="auth-google-mark" aria-hidden="true">G</span>
                    Login with Google
                  </button>
                  <button
                    type="button"
                    onClick={() => setError('GitHub sign-in is not configured yet.')}
                  >
                    <span className="auth-github-mark" aria-hidden="true">GH</span>
                    Login with Github
                  </button>
                </div>

                <p className="auth-switch-copy">
                  Don&apos;t have an account?{' '}
                  <button type="button" onClick={() => { setTab('register'); setError(''); }}>Register now</button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="auth-form auth-register-form">
                <label className="auth-field">
                  <span>Full Name</span>
                  <input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your full name" />
                </label>
                <label className="auth-field">
                  <span>Email Address</span>
                  <input type="email" required autoComplete="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" />
                </label>
                <label className="auth-field">
                  <span>Password</span>
                  <input type="password" required autoComplete="new-password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Create a password" />
                </label>
                <div className="auth-register-grid">
                  <label className="auth-field">
                    <span>Phone</span>
                    <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 00000" />
                  </label>
                  <label className="auth-field">
                    <span>Age</span>
                    <input type="number" value={form.age} onChange={e => set('age', e.target.value)} placeholder="Age" />
                  </label>
                  <label className="auth-field">
                    <span>Gender</span>
                    <select value={form.gender} onChange={e => set('gender', e.target.value)}>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </label>
                  <label className="auth-field">
                    <span>Role</span>
                    <select value={form.role} onChange={e => set('role', e.target.value)}>
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                    </select>
                  </label>
                </div>
                <button type="submit" disabled={loading} className="auth-submit">
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
                <p className="auth-switch-copy">
                  Already have an account?{' '}
                  <button type="button" onClick={() => { setTab('login'); setError(''); }}>Login</button>
                </p>
              </form>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
