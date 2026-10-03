import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, GraduationCap, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import { Button } from '../common/Button';
import { useAuthStore } from '../../features/auth/store/auth.store';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'FACULTY':
        return '/faculty/dashboard';
      case 'STUDENT':
      default:
        return '/student/dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-zinc-900 dark:text-zinc-50">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="leading-tight tracking-tight">Campus Care</span>
            <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 tracking-wider uppercase">
              Academic SaaS
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          <Link to="/" className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
            Overview
          </Link>
          <a href="#features" className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
            Features
          </a>
          <a href="#anonymous-usp" className="transition hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Anonymous Grievances
          </a>
          <a href="#system-health" className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
            System Status
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          {isAuthenticated ? (
            <Link to={getDashboardPath()}>
              <Button variant="primary" size="sm" className="flex items-center gap-1.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>My Portal</span>
              </Button>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="flex items-center gap-1.5 text-xs">
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm" className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20">
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
