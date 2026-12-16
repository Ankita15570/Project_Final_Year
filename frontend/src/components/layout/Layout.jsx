import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-64">
        <Topbar />
        <main className="care-main flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
          <footer className="care-footer">
            <span>CareSync <i /> Smart Healthcare Management System</span>
            <span>Healthy People. Healthier Society.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
