import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function AuthShell({ children }) {
  return (
    <div className="auth-shell min-h-screen bg-white text-[#0A192F]">
      <header className="border-b border-[#E2E8F0]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" aria-label="Campus Care home">
            <BrandLogo className="h-9 w-auto" />
          </Link>
          <Link
            to="/"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#475569] transition-colors hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
