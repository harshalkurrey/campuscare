import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function AuthShell({ badge, title, subtitle, children }) {
  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#0A192F]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 40%, rgba(37,99,235,0.05), transparent 42%), radial-gradient(#CBD5E1 0.7px, transparent 0.7px)',
          backgroundSize: 'auto, 22px 22px',
          maskImage:
            'linear-gradient(to bottom, black, black 70%, transparent)',
        }}
      />

      <header className="mx-auto flex w-full max-w-6xl items-center px-4 py-5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-[#475569] transition-colors hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to Home
        </Link>
      </header>

      <main className="mx-auto flex min-h-[calc(100svh-72px)] w-full items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
        <div className="w-full max-w-[440px]">
          <Link
            to="/"
            aria-label="Campus Care home"
            className="mx-auto mb-5 flex w-fit rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            <BrandLogo className="h-11 w-auto" />
          </Link>

          <section
            aria-labelledby="auth-title"
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_20px_45px_-15px_rgba(10,25,47,0.07)] sm:p-8"
          >
            <div className="mb-6 text-center">
              <span className="inline-flex items-center rounded-full border border-blue-100 bg-[#EFF6FF] px-3 py-1 text-[11px] font-semibold text-[#2563EB]">
                {badge}
              </span>
              <h1
                id="auth-title"
                className="mt-4 font-heading text-[1.65rem] font-bold leading-tight tracking-[-0.045em] text-[#0A192F]"
              >
                {title}
              </h1>
              <p className="mt-2 text-sm leading-5 text-[#475569]">
                {subtitle}
              </p>
            </div>

            {children}
          </section>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[10px] font-medium text-[#64748B] sm:gap-x-2.5">
            <span className="inline-flex items-center gap-1">
              <LockKeyhole aria-hidden="true" className="h-3 w-3" />
              OTP-Verified Access
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck aria-hidden="true" className="h-3 w-3" />
              Encrypted Session
            </span>
            <span aria-hidden="true">•</span>
            <span>Campus Care</span>
          </div>
        </div>
      </main>
    </div>
  );
}
