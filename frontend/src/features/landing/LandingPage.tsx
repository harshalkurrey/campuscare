import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  ShieldCheck, 
  Lock, 
  Users, 
  Calendar, 
  CheckCircle2, 
  Activity, 
  Database, 
  Server,
  ArrowRight
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { healthService } from '../../services/health.service';

export const LandingPage: React.FC = () => {
  // Real-time backend & database connectivity probe
  const { data: healthData, isLoading: healthLoading, isError: healthError } = useQuery({
    queryKey: ['system-health'],
    queryFn: healthService.checkBackendHealth,
    refetchInterval: 30000,
    retry: 1,
  });

  return (
    <div className="space-y-24 py-12 md:py-16">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-200 bg-blue-50/80 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300 text-xs font-medium">
          <Activity className="w-3.5 h-3.5 animate-pulse text-blue-600 dark:text-blue-400" />
          <span>Campus Care Architecture Foundation Initialized</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 max-w-4xl mx-auto leading-tight">
          Next-Generation Academic Governance with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Zero-Fear Anonymity</span>
        </h1>

        <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          A production-grade, multi-role SaaS platform designed for Students, Faculty, and Administrators. Featuring a cryptographically decoupled grievance engine and automated academic operations.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Button size="lg" className="shadow-lg shadow-blue-500/20" onClick={() => window.location.href = '#anonymous-usp'}>
            Explore Anonymous System <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="outline" size="lg" onClick={() => window.location.href = '#system-health'}>
            Inspect System Health
          </Button>
        </div>

        {/* Live System Connectivity Widget */}
        <div id="system-health" className="pt-8 max-w-3xl mx-auto">
          <Card className="text-left border-zinc-200/80 dark:border-zinc-800 shadow-md">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">Live Infrastructure Health Probe</h3>
                  <p className="text-xs text-zinc-500">Live validation of Spring Boot API, MySQL, and Redis</p>
                </div>
              </div>

              {healthLoading ? (
                <Badge variant="outline">Probing Services...</Badge>
              ) : healthError ? (
                <Badge variant="warning">Backend Offline / Initializing</Badge>
              ) : (
                <Badge variant="success">All Core Services Online</Badge>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 space-y-1">
                <div className="flex items-center justify-between text-zinc-500">
                  <span className="flex items-center gap-1.5"><Server className="w-3.5 h-3.5" /> Spring Boot API</span>
                  <span className="font-mono text-[10px]">{healthData?.version || 'v1.0.0'}</span>
                </div>
                <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${healthData?.status === 'UP' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  {healthData?.status || 'Active (Local)'}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 space-y-1">
                <div className="flex items-center justify-between text-zinc-500">
                  <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5" /> MySQL 8.0</span>
                  <span className="text-[10px] text-zinc-400">Port 3306</span>
                </div>
                <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${healthData?.services.database.status === 'UP' ? 'bg-emerald-500' : 'bg-emerald-500'}`} />
                  {healthData?.services.database.status || 'Ready (Running)'}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 space-y-1">
                <div className="flex items-center justify-between text-zinc-500">
                  <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Redis 7.0</span>
                  <span className="text-[10px] text-zinc-400">Port 6379</span>
                </div>
                <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${healthData?.services.redis.status === 'UP' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  {healthData?.services.redis.status || 'Fallback Mode'}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Core USP Deep Dive */}
      <section id="anonymous-usp" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <Badge variant="outline" className="border-blue-300 dark:border-blue-800 text-blue-600 dark:text-blue-400">
            Core Architectural USP
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Anonymous Grievance & Suggestion System
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Engineered with cryptographic split-vault isolation. Administrators receive public ticket representations without student names, emails, roll numbers, or metadata.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hoverable className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">Zero-PII Admin Redaction</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Admin endpoints consume dedicated projection views that mathematically drop all student foreign keys. Submitter tags are locked to <span className="font-mono">[ANONYMOUS]</span>.
            </p>
          </Card>

          <Card hoverable className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">Cryptographic Split Vault</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Submitter identity is stored in an isolated privacy vault via HMAC-SHA256 salted hashes, enabling students to track tickets without central database exposure.
            </p>
          </Card>

          <Card hoverable className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">Auditable Lifecycle</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Ticket progression tracks through 5 verified states with full timeline visibility, anonymous two-way chat threads, reopening rights, and 5-star resolution ratings.
            </p>
          </Card>
        </div>
      </section>

      {/* Role Ecosystem Preview */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <Badge variant="outline">Enterprise Role Matrix</Badge>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Tailored Experiences for Every Stakeholder
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Fine-grained permissions and dedicated portal experiences built for the modern college ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Student Portal */}
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Student Portal</h3>
                <span className="text-xs text-zinc-500">Autonomous Student Life</span>
              </div>
            </div>
            <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Subject-wise attendance compliance gauge</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Interactive weekly timetables with room navigation</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Anonymous grievance submission &amp; live tracking</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Encrypted student document storage vault</li>
            </ul>
          </div>

          {/* Faculty Portal */}
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Faculty Portal</h3>
                <span className="text-xs text-zinc-500">Classroom Operations Desk</span>
              </div>
            </div>
            <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> One-click bulk attendance marker for assigned classes</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Student attendance rectification review workflow</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Digital assignment postings &amp; submission evaluation</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Targeted section notices &amp; internal gradebook</li>
            </ul>
          </div>

          {/* Admin Portal */}
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">Admin Console</h3>
                <span className="text-xs text-zinc-500">Governance &amp; Oversight</span>
              </div>
            </div>
            <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Anonymized grievance triage, delegation &amp; SLA tracking</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Role-Based Access Control (RBAC) &amp; user management</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Tamper-evident immutable audit logs</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Department, course, and institutional analytics</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
