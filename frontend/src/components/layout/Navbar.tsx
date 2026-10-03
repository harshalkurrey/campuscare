import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, GraduationCap } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import { Button } from '../common/Button';

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-zinc-900 dark:text-zinc-50">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="leading-tight tracking-tight">Campus Care</span>
            <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 tracking-wider uppercase">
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
          <a href="#anonymous-usp" className="transition hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Anonymous Grievances
          </a>
          <a href="#system-health" className="transition hover:text-zinc-900 dark:hover:text-zinc-100">
            System Status
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button variant="secondary" size="sm" onClick={() => window.open('/api/v1/health', '_blank')}>
            API Health
          </Button>
        </div>
      </div>
    </header>
  );
};
