import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Factory,
  Activity,
  PlusSquare,
  LogOut,
  Menu,
  X,
  ArrowLeftRight,
  ArrowUpRight,
} from 'lucide-react';
import Logo from '../components/Logo';
import { DemoBanner, Toast } from '../components/UIPrimitives';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';

const navByRole = {
  business: [
    { to: '/business', label: 'Orders & Matching', icon: LayoutDashboard, end: true },
    { to: '/business/orders/new', label: 'New Order', icon: PlusSquare },
    { to: '/production', label: 'Allocation Plan', icon: Activity },
    { to: '/factory', label: 'Factory View', icon: Factory },
  ],
  factory: [
    { to: '/factory', label: 'Plant & Capacity', icon: Factory, end: true },
    { to: '/production', label: 'Allocation Plan', icon: Activity },
    { to: '/business', label: 'Buyer View', icon: LayoutDashboard },
  ],
};

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, apiMode, quickSwitchRole, logout } = useAuth();
  const { toast } = useAppData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const role = user?.role || 'business';
  const links = navByRole[role] || navByRole.business;

  const handleRoleSwitch = () => {
    const nextRole = role === 'business' ? 'factory' : 'business';
    quickSwitchRole(nextRole);
    navigate(nextRole === 'business' ? '/business' : '/factory');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-vx-canvas text-vx-ink flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-vx-espresso text-vx-ink flex flex-col justify-between border-r border-vx-border transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-5 h-[68px] flex items-center justify-between border-b border-vx-border">
            <Link to="/" onClick={() => setSidebarOpen(false)}>
              <Logo compact />
            </Link>
            <button
              className="lg:hidden text-vx-muted hover:text-vx-ink transition-colors"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="px-5 pt-5 pb-2">
            <p className="text-[10px] uppercase tracking-[0.18em] text-vx-brass/85 font-semibold">
              {role === 'business' ? 'Buyer Workspace' : 'Factory Workspace'}
            </p>
          </div>

          <nav className="px-3 space-y-1">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-200 border-l-2 ${
                    isActive
                      ? 'border-vx-bronze bg-vx-card text-vx-ink shadow-sm'
                      : 'border-transparent text-vx-muted hover:text-vx-ink hover:bg-vx-espresso-soft hover:translate-x-0.5'
                  }`
                }
              >
                <Icon
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                  strokeWidth={1.7}
                />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="px-3 mt-6 pt-5 border-t border-vx-border space-y-1">
            <button
              onClick={handleRoleSwitch}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-vx-brass hover:bg-vx-espresso-soft transition-all duration-200 hover:translate-x-0.5"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" />
              Switch to {role === 'business' ? 'Factory' : 'Buyer'}
            </button>
            <Link
              to="/"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs text-vx-muted hover:text-vx-ink hover:bg-vx-espresso-soft transition-all duration-200 hover:translate-x-0.5"
            >
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              Overview Site
            </Link>
          </div>
        </div>

        <div className="p-4 border-t border-vx-border">
          <div className="pb-3 mb-3 border-b border-vx-border">
            <p className="text-xs font-medium text-vx-ink truncate">
              {user?.name || (role === 'business' ? 'Aarav Mehta' : 'Vikram Patel')}
            </p>
            <p className="text-[11px] text-vx-muted truncate mt-0.5">
              {user?.company ||
                (role === 'business'
                  ? 'Apex Precision Systems'
                  : 'Kaveri Precision Works')}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-xs text-vx-muted hover:text-vx-brass transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-vx-canvas/90 backdrop-blur-md border-b border-vx-border px-5 sm:px-8 h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden rounded-md border border-vx-border bg-vx-surface p-1.5 text-vx-ink hover:border-vx-bronze transition-colors"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-vx-ink leading-none truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-[11px] text-vx-muted truncate mt-1 hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <DemoBanner mode={apiMode} />
            {actions}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1380px] w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>

      <Toast toast={toast} />
    </div>
  );
}
