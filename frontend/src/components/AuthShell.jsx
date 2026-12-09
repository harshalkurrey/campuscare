import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function AuthShell({
  headline,
  description,
  highlights,
  pageTag,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:grid lg:grid-cols-12">
      {/* Left Institutional Value Prop Column */}
      <aside className="hidden flex-col justify-between bg-[#0F172A] p-10 text-slate-100 lg:col-span-5 lg:flex">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1D4ED8] text-white ring-1 ring-blue-400/30">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="font-heading block text-base font-bold text-white">
                Campus Care
              </span>
              <span className="block text-xs text-slate-400">
                College Grievance Platform
              </span>
            </div>
          </Link>

          <h2 className="font-heading mt-12 text-3xl font-bold leading-tight text-white">
            {headline}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            {description}
          </p>

          <div className="mt-8 space-y-3 text-xs text-slate-300">
            {highlights.map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 pt-5 text-xs text-slate-400">
          <span>Campus Care · Institutional Portal</span>
          <span className="font-mono text-[11px] text-slate-500">
            RBAC · Audit · SLA
          </span>
        </div>
      </aside>

      {/* Right Auth Card Area */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-5 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
            <span className="text-xs font-medium text-slate-500">
              {pageTag}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
