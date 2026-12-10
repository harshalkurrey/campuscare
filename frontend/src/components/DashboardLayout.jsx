import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  Crown,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  UserCircle,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLES, getDashboardPath } from '../constants/campus';
import { RoleBadge } from './Badges';
import NotificationBell from './NotificationBell';
import BrandLogo from './BrandLogo';

function getRoleNavItems(role) {
  switch (role) {
    case ROLES.STUDENT:
      return [{ to: '/student', label: 'My Grievances', icon: ClipboardList }];
    case ROLES.STAFF:
      return [{ to: '/staff', label: 'Assigned Queue', icon: UserCheck }];
    case ROLES.HOD:
      return [{ to: '/hod', label: 'Department Triage', icon: Building2 }];
    case ROLES.ADMIN:
      return [{ to: '/admin', label: 'Admin Console', icon: LayoutDashboard }];
    case ROLES.DIRECTOR:
      return [
        { to: '/director', label: 'Director Oversight', icon: Crown },
        { to: '/admin', label: 'All Complaints', icon: LayoutDashboard },
      ];
    default:
      return [];
  }
}

export default function DashboardLayout({
  title,
  subtitle,
  actions,
  searchValue,
  onSearchChange,
  onOpenComplaintByCode,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const desktopSearchRef = useRef(null);

  const roleNavItems = getRoleNavItems(user?.role);
  const homePath = getDashboardPath(user?.role);

  const effectiveSearch =
    searchValue !== undefined ? searchValue : localSearch;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        e.target?.isContentEditable
      ) {
        return;
      }
      if (desktopSearchRef.current) {
        e.preventDefault();
        desktopSearchRef.current.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearchInput = (e) => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setLocalSearch(val);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!onSearchChange) {
      const q = localSearch.trim();
      navigate(q ? `${homePath}?q=${encodeURIComponent(q)}` : homePath);
    }
  };

  const handleNotificationCodeClick = (code) => {
    if (onOpenComplaintByCode) {
      onOpenComplaintByCode(code);
    } else {
      navigate(`${homePath}?code=${encodeURIComponent(code)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const initials = (user?.name || 'CC')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderNavLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={() => setSidebarOpen(false)}
        className={({ isActive }) =>
          `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
            isActive
              ? 'bg-[#EFF6FF] text-[#2563EB]'
              : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0A192F]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-r-full bg-[#2563EB]"
              />
            ) : null}
            <Icon
              className={`h-4 w-4 shrink-0 ${
                isActive
                  ? 'text-[#2563EB]'
                  : 'text-[#64748B] group-hover:text-[#0A192F]'
              }`}
            />
            <span>{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  const sidebarContent = (
    <div className="dashboard-sidebar-content flex h-full flex-col bg-white text-[#0A192F]">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
        <Link to={homePath} className="flex min-w-0 items-center">
          <BrandLogo className="h-10 w-auto max-w-[174px]" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0A192F] lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
          Workspace
        </p>
        {roleNavItems.map(renderNavLink)}

        <div className="pt-5">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            Account &amp; Policy
          </p>
          {renderNavLink({
            to: '/profile',
            label: 'Profile Settings',
            icon: UserCircle,
          })}
          {renderNavLink({
            to: '/help',
            label: 'Help & Guidelines',
            icon: HelpCircle,
          })}
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0A192F]"
          >
            <Home className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#0A192F]" />
            Public Home
          </Link>
        </div>
      </nav>

      <div className="border-t border-[#E2E8F0] p-4">
        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#E2E8F0]"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#2563EB]">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#0A192F]">
              {user?.name}
            </p>
            <p className="truncate text-[11px] text-[#64748B]">{user?.email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <RoleBadge role={user?.role} />
          <span className="rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#475569]">
            {user?.department || 'Central'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0A192F]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="dashboard-shell flex min-h-screen bg-white text-[#0A192F]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E2E8F0] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A192F]/30 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shrink-0 border-r border-[#E2E8F0] shadow-xl">{sidebarContent}</aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="shrink-0 rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#475569] hover:bg-[#F8FAFC] lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link
                to={homePath}
                className="shrink-0 lg:hidden"
                aria-label="Campus Care dashboard home"
              >
                <BrandLogo className="h-8 w-auto" />
              </Link>
              <div className="min-w-0">
                <h1 className="font-heading truncate text-base font-bold text-[#0A192F] sm:text-xl">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="line-clamp-1 text-xs text-[#64748B] sm:text-[13px]">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {/* Topbar Instant Search */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative hidden md:block"
              >
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  ref={desktopSearchRef}
                  type="search"
                  value={effectiveSearch}
                  onChange={handleSearchInput}
                  placeholder="Search complaints..."
                  className="h-9 w-48 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pr-8 pl-8 text-xs text-[#0A192F] placeholder:text-[#64748B] transition-colors focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-hidden xl:w-64"
                />
                {!effectiveSearch ? (
                  <kbd className="pointer-events-none absolute right-2.5 top-2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-400">
                    /
                  </kbd>
                ) : null}
              </form>

              <NotificationBell
                onSelectComplaintCode={handleNotificationCodeClick}
              />

              <Link
                to="/profile"
                className="hidden items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 transition-colors hover:bg-[#F8FAFC] sm:flex"
              >
                <div className="text-right">
                  <p className="text-xs font-semibold text-[#0A192F]">
                    {user?.name}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {user?.department || 'Central'}
                  </p>
                </div>
                <RoleBadge role={user?.role} />
              </Link>

              {actions ? <div>{actions}</div> : null}
            </div>
          </div>

          {/* Mobile Identity & Global Search Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 bg-slate-50/80 px-4 py-2 md:hidden">
            <div className="min-w-0 truncate text-xs font-semibold text-slate-800 sm:hidden">
              {user?.name}{' '}
              <span className="font-normal text-slate-500">
                · {user?.department || 'Central'}
              </span>
            </div>
            <div className="sm:hidden">
              <RoleBadge role={user?.role} />
            </div>
            <form
              onSubmit={handleSearchSubmit}
              className="relative w-full sm:w-auto sm:flex-1"
            >
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={effectiveSearch}
                onChange={handleSearchInput}
                placeholder="Search by code, title, or category..."
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-hidden"
              />
            </form>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
