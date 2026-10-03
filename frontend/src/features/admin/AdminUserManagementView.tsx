import React, { useState } from 'react';
import { Users, Search, CheckCircle2, ShieldAlert } from 'lucide-react';

interface UserDirectoryItem {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'STUDENT' | 'FACULTY' | 'ADMIN';
  accountStatus: 'ACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED';
  createdAt: string;
}

export const AdminUserManagementView: React.FC = () => {
  const [activeRole, setActiveRole] = useState<'ALL' | 'STUDENT' | 'FACULTY'>('ALL');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<UserDirectoryItem[]>([
    { id: 1, email: 'admin@campus.edu', firstName: 'System', lastName: 'Admin', role: 'ADMIN', accountStatus: 'ACTIVE', createdAt: '2026-09-01' },
    { id: 2, email: 'faculty@campus.edu', firstName: 'Suresh', lastName: 'Raman', role: 'FACULTY', accountStatus: 'ACTIVE', createdAt: '2026-09-05' },
    { id: 3, email: 'student@campus.edu', firstName: 'Aarav', lastName: 'Sharma', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: '2026-09-10' },
    { id: 4, email: 'diya.patel@campus.edu', firstName: 'Diya', lastName: 'Patel', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: '2026-09-11' },
    { id: 5, email: 'rohan.gupta@campus.edu', firstName: 'Rohan', lastName: 'Gupta', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: '2026-09-12' },
    { id: 6, email: 'priya.sharma@campus.edu', firstName: 'Priya', lastName: 'Sharma', role: 'FACULTY', accountStatus: 'ACTIVE', createdAt: '2026-09-06' },
  ]);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const filteredUsers = users.filter((u) => {
    const matchesRole = activeRole === 'ALL' || u.role === activeRole;
    const matchesSearch =
      search === '' ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.firstName.toLowerCase().includes(search.toLowerCase()) ||
      u.lastName.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const toggleUserStatus = (id: number) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const nextStatus = u.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
          return { ...u, accountStatus: nextStatus };
        }
        return u;
      })
    );
    setMessage({ text: 'User status updated successfully.', type: 'success' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Users className="w-5 h-5 text-amber-400" />
            Institutional User Directory & Identity Management
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Oversee registered students, academic faculty, and administrators with role-based governance.
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold border ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(['ALL', 'STUDENT', 'FACULTY'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setActiveRole(r)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                activeRole === r
                  ? 'bg-amber-600 text-slate-950 shadow-md shadow-amber-600/20'
                  : 'text-slate-400 hover:text-white bg-slate-950/60 border border-slate-800'
              }`}
            >
              {r === 'ALL' ? 'All Accounts' : `${r}s`}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Registered Identities ({filteredUsers.length})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Institutional Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Administrative Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-medium text-white">
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">{u.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        u.role === 'ADMIN'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : u.role === 'FACULTY'
                          ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                          : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        u.accountStatus === 'ACTIVE'
                          ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                          : 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
                      }`}
                    >
                      {u.accountStatus === 'ACTIVE' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <ShieldAlert className="w-3 h-3" />
                      )}
                      <span>{u.accountStatus}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {u.role !== 'ADMIN' && (
                      <button
                        onClick={() => toggleUserStatus(u.id)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-bold transition ${
                          u.accountStatus === 'ACTIVE'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                        }`}
                      >
                        {u.accountStatus === 'ACTIVE' ? 'Suspend Access' : 'Activate User'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
