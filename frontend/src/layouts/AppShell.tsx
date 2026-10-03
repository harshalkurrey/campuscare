import React, { useState } from 'react';
import {
  GraduationCap,
  Briefcase,
  ShieldCheck,
  LayoutDashboard,
  CalendarCheck,
  Award,
  FileText,
  Calendar,
  Bell,
  Sparkles,
  FolderLock,
  MessageSquareText,
  Shield,
  LogOut,
  Menu,
  X,
  Search,
  Users,
  Building2,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../features/auth/store/auth.store';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { NotificationBell } from '../components/common/NotificationBell';
import { ChangePasswordModal } from '../features/auth/components/ChangePasswordModal';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
}

interface AppShellProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeTab, onTabChange, children }) => {
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const role = user?.role || 'STUDENT';

  // Role-specific navigation items
  const navItems: NavItem[] = React.useMemo(() => {
    if (role === 'STUDENT') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
        { id: 'academics', label: 'Academics & Marks', icon: Award },
        { id: 'assignments', label: 'Assignments', icon: FileText },
        { id: 'timetable', label: 'Timetable', icon: Calendar },
        { id: 'notices', label: 'Notice Board', icon: Bell },
        { id: 'events', label: 'Events', icon: Sparkles },
        { id: 'documents', label: 'Documents', icon: FolderLock },
        { id: 'complaints', label: 'Grievance & Suggestion', icon: MessageSquareText },
        { id: 'security', label: 'Profile & Security', icon: Shield },
      ];
    } else if (role === 'FACULTY') {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'attendance', label: 'Mark Attendance', icon: CalendarCheck },
        { id: 'assignments', label: 'Assignment Grading', icon: FileText },
        { id: 'marks', label: 'Enter Marks', icon: Award },
        { id: 'timetable', label: 'Faculty Timetable', icon: Calendar },
        { id: 'notices', label: 'Notice Board', icon: Bell },
        { id: 'complaints', label: 'Department Grievances', icon: MessageSquareText },
        { id: 'security', label: 'Profile & Security', icon: Shield },
      ];
    } else {
      // ADMIN
      return [
        { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
        { id: 'complaints', label: 'Grievance Triage', icon: MessageSquareText },
        { id: 'users', label: 'User Directory', icon: Users },
        { id: 'departments', label: 'Academic Structure', icon: Building2 },
        { id: 'notices', label: 'Notice Management', icon: Bell },
        { id: 'events', label: 'Event Management', icon: Sparkles },
        { id: 'timetable', label: 'Timetable Scheduler', icon: Calendar },
        { id: 'documents', label: 'Document Library', icon: FolderLock },
        { id: 'security', label: 'Security & 2FA', icon: Lock },
      ];
    }
  }, [role]);

  const activeNav = navItems.find((n) => n.id === activeTab) || navItems[0];

  const roleBadge = () => {
    switch (role) {
      case 'ADMIN':
        return { label: 'Administrator', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: ShieldCheck };
      case 'FACULTY':
        return { label: 'Academic Faculty', bg: 'bg-sky-500/10 text-sky-400 border-sky-500/20', icon: Briefcase };
      default:
        return { label: 'Student', bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20', icon: GraduationCap };
    }
  };

  const currentRoleBadge = roleBadge();
  const RoleIcon = currentRoleBadge.icon;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger + Logo + Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
            aria-label="Open mobile navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <RoleIcon className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-black tracking-tight text-white block">CAMPUS CARE</span>
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
                {currentRoleBadge.label} Portal
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 ml-4 pl-4 border-l border-slate-800">
            <span>Portal</span>
            <ChevronRight className="w-3 h-3 text-slate-600" />
            <span className="text-slate-200 font-semibold">{activeNav.label}</span>
          </div>
        </div>

        {/* Center: Search input */}
        <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search courses, notices, tickets, documents..."
              className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
        </div>

        {/* Right: Actions & User Avatar */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <NotificationBell />

          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-xs font-bold text-white shadow-md">
              {user?.firstName?.[0] || 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <span className="text-xs font-semibold text-white block truncate max-w-[120px]">
                {user?.firstName} {user?.lastName}
              </span>
              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${currentRoleBadge.bg}`}>
                {role}
              </span>
            </div>
            <button
              onClick={() => logout()}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container: Sidebar + Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 border-r border-slate-800 bg-slate-900/60 p-4 shrink-0 justify-between">
          <div className="space-y-1.5">
            <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Navigation
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer */}
          <div className="pt-4 border-t border-slate-800/60 space-y-2">
            <button
              onClick={() => setShowPasswordModal(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-slate-800/40 transition"
            >
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span>Change Password</span>
            </button>
            <div className="px-3 py-1 text-[10px] text-slate-600">
              Campus Care v2.4 SaaS · Build 2026
            </div>
          </div>
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />
            {/* Drawer */}
            <div className="relative w-72 bg-slate-900 border-r border-slate-800 p-5 flex flex-col justify-between z-10 animate-in slide-in-from-left duration-200">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                      <RoleIcon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-white">Campus Care</span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onTabChange(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2">
                <button
                  onClick={() => {
                    setShowPasswordModal(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Change Password</span>
                </button>
                <button
                  onClick={() => logout()}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-950">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>

      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
};
