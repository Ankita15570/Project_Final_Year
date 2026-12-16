import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Appointments from './pages/Appointments';
import Doctors from './pages/Doctors';
import Patients from './pages/Patients';
import Records from './pages/Records';
import Prescriptions from './pages/Prescriptions';
import LabReports from './pages/LabReports';
import Billing from './pages/Billing';
import Pharmacy from './pages/Pharmacy';
import Notifications from './pages/Notifications';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />

      {/* Protected layout wrapper */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/doctors" element={<ProtectedRoute roles={['admin']}><Doctors /></ProtectedRoute>} />
          <Route path="/patients" element={<ProtectedRoute roles={['admin', 'doctor']}><Patients /></ProtectedRoute>} />
          <Route path="/records" element={<Records />} />
          <Route path="/prescriptions" element={<Prescriptions />} />
          <Route path="/lab-reports" element={<LabReports />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/pharmacy" element={<ProtectedRoute roles={['admin', 'doctor']}><Pharmacy /></ProtectedRoute>} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/analytics" element={<ProtectedRoute roles={['admin']}><Analytics /></ProtectedRoute>} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
