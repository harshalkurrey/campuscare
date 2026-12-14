import { TranslationText as Tx } from '../context/LanguageContext';
import { useState } from 'react';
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
  UserCircle,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS, ROLES, getDashboardPath } from '../constants/campus';
import { RoleBadge } from './Badges';
import NotificationBell from './NotificationBell';
import BrandLogo from './BrandLogo';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';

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
  actions,
  onOpenComplaintByCode,
  children,
}) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleNavItems = getRoleNavItems(user?.role);
  const homePath = getDashboardPath(user?.role);
  const departmentTitlePrefix = `Department ${String.fromCharCode(0x00b7)} `;
  const pageTitle = typeof title === 'string' && title.startsWith(departmentTitlePrefix)
    ? `${t('Department')} ${String.fromCharCode(0x00b7)} ${t(title.slice(departmentTitlePrefix.length))}`
    : t(title || '');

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
          `group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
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
            <span>{t(item.label)}</span>
          </>
        )}
      </NavLink>
    );
  };

  const sidebarContent = (
    <div className="dashboard-sidebar-content flex h-full flex-col bg-transparent text-[#0A192F]">
      <div className="flex items-center justify-between border-b-[1.5px] border-slate-300/85 px-5 py-4">
        <Link to={homePath} className="flex min-w-0 items-center">
          <BrandLogo className="h-10 w-auto max-w-[174px]" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0A192F] lg:hidden"
          aria-label={t('Close navigation menu')}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="font-mono px-3 pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]"><Tx>
          Workspace
        </Tx></p>
        {roleNavItems.map(renderNavLink)}

        <div className="pt-5">
          <p className="font-mono px-3 pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          {t('Account & Policy')}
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
            className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0A192F]"
          >
            <Home className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#0A192F]" /><Tx>
            Public Home
          </Tx></Link>
        </div>
      </nav>

      <div className="border-t-[1.5px] border-slate-300/85 p-4">
        <div className="flex items-center gap-3 rounded-lg border-[1.5px] border-slate-300/90 bg-[#F8FAFC] p-3">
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
            <p className="truncate text-sm font-semibold text-[#0A192F]">
              {user?.name}
            </p>
            <p className="truncate text-xs text-[#64748B]">{user?.email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <RoleBadge role={user?.role} />
          <span className="font-mono rounded-md border border-slate-300/85 bg-white px-2 py-0.5 text-xs font-medium text-[#475569]">
            {t(user?.department || 'Central')}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border-[1.5px] border-slate-300/90 bg-white px-3 py-2 text-sm font-semibold text-[#475569] transition-colors hover:border-[#2563EB]/75 hover:bg-[#F8FAFC] hover:text-[#0A192F]"
        >
          <LogOut className="h-3.5 w-3.5" />{t('Sign Out')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="dashboard-shell flex min-h-screen overflow-x-clip bg-transparent text-[#0A192F]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r-[1.5px] border-slate-300/90 bg-white/95 backdrop-blur-md lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0A192F]/30 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shrink-0 border-r-[1.5px] border-slate-300/90 bg-white/95 shadow-xl backdrop-blur-md">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b-[1.5px] border-slate-300/90 bg-white/95 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="shrink-0 rounded-lg border-[1.5px] border-slate-300/90 bg-white/95 p-2 text-[#475569] transition-colors hover:border-[#2563EB]/75 hover:bg-[#F8FAFC] lg:hidden"
                aria-label={t('Open navigation menu')}
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link
                to={homePath}
                className="shrink-0 lg:hidden"
                aria-label={t('Campus Care dashboard home')}
              >
                <BrandLogo className="h-8 w-auto" />
              </Link>
              <div className="hidden min-w-0 flex-1 sm:block">
                <h1 className="font-heading break-words text-lg font-bold leading-tight tracking-tight text-[#0A192F] sm:text-xl">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <LanguageSwitcher />
              <NotificationBell
                onSelectComplaintCode={handleNotificationCodeClick}
              />

              <Link
                to="/profile"
                aria-label={t('Open profile settings for {role}', { role: t(ROLE_LABELS[user?.role] || '') })}
                className="flex items-center gap-1.5 rounded-lg transition-colors hover:bg-[#F8FAFC] sm:gap-2.5 sm:border-[1.5px] sm:border-slate-300/90 sm:bg-white/95 sm:px-2.5 sm:py-1.5 sm:hover:border-[#2563EB]/75"
              >
                <div className="hidden text-right lg:block">
                  <p className="text-sm font-semibold text-[#0A192F]">
                    {user?.name}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {t(user?.department || 'Central')}
                  </p>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#2563EB] sm:hidden">
                  {initials}
                </div>
                <span className="hidden sm:inline-flex"><RoleBadge role={user?.role} /></span>
              </Link>
            </div>

            <div className="order-2 w-full min-w-0 sm:hidden">
              <h1 className="font-heading break-words text-lg font-bold leading-tight tracking-tight text-[#0A192F]">
                {pageTitle}
              </h1>
            </div>

            {actions ? <div className="order-3 flex w-full justify-end sm:order-none sm:w-auto">{actions}</div> : null}
          </div>
        </header>

        <main className="dashboard-main flex-1 bg-transparent px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
