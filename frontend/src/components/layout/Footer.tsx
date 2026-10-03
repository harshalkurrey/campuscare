import React from 'react';
import { ShieldCheck, Server, Database, Code2 } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 py-12 text-sm text-zinc-600 dark:text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div className="space-y-3">
          <div className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span>Campus Care</span>
          </div>
          <p className="text-xs leading-relaxed">
            Enterprise-grade, production-like college management and student support SaaS platform with cryptographically safe anonymous grievances.
          </p>
          <div className="text-xs text-zinc-500">
            Target Cost: <span className="font-semibold text-emerald-600 dark:text-emerald-400">₹0 Mandatory Infrastructure</span>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3 text-xs uppercase tracking-wider">
            Architecture Stack
          </h4>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-1.5"><Server className="w-3.5 h-3.5 text-blue-500" /> Java 21 + Spring Boot 3.3</li>
            <li className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-blue-500" /> MySQL 8.0 Relational Engine</li>
            <li className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Redis In-Memory Cache</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3 text-xs uppercase tracking-wider">
            Core Portals
          </h4>
          <ul className="space-y-2 text-xs">
            <li>Student Academic &amp; Grievance Hub</li>
            <li>Faculty Attendance &amp; Grading Desk</li>
            <li>Admin Governance &amp; Audit Console</li>
            <li>Cryptographic Identity Redaction Enclave</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3 text-xs uppercase tracking-wider">
            Open Source &amp; Quality
          </h4>
          <p className="text-xs leading-relaxed mb-3">
            Built following OWASP Top 10 security standards, 3NF database normalization, and multi-tenant ready design.
          </p>
          <span className="inline-flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-medium">
            <Code2 className="w-4 h-4" />
            Monorepo Architecture
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-xs text-center text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>© {CURRENT_YEAR} Campus Care SaaS Platform. All rights reserved.</span>
        <span>Version 1.0.0-PROD-FOUNDATION</span>
      </div>
    </footer>
  );
};
