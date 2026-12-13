import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  Phone,
  Save,
  UserCircle,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { RoleBadge } from '../components/Badges';
import { DEPARTMENTS } from '../constants/campus';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/client';

export default function ProfilePage() {
  const { t } = useLanguage();
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        department: department || null,
        phone: phone.trim() || null,
        avatarUrl: avatarUrl.trim() || null,
      });
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.name || 'CC')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <DashboardLayout
      title="Profile Settings"
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-xl border border-slate-200/90 bg-white/90 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 pb-5">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-16 w-16 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0F172A] text-lg font-bold text-white">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading break-words text-lg font-bold text-slate-900">
                  {user?.name}
                </h2>
                {user?.isVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" /><Tx>
                    Verified
                  </Tx></span>
                ) : null}
              </div>
              <p className="break-all text-sm text-slate-600">{user?.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <RoleBadge role={user?.role} />
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {t(user?.department || 'Central Administration')}
                </span>
              </div>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{t(error)}</span>
            </div>
          ) : null}

          {success ? (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{t(success)}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              ><Tx>
                Full Name
              </Tx></label>
              <div className="relative mt-1.5">
                <UserCircle className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-dept"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                ><Tx>
                  Department
                </Tx></label>
                <select
                  id="profile-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                >
                  <option value=""><Tx>None / Central</Tx></option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {t(dept)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                ><Tx>
                  Phone Number
                </Tx></label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91-98000-00000"
                    className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-avatar"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              ><Tx>
                Avatar URL (Optional)
              </Tx></label>
              <input
                id="profile-avatar"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
              />
            </div>

            <div className="flex justify-end border-t border-slate-200 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /><Tx>
                    Saving...
                  </Tx></>
                ) : (
                  <>
                    <Save className="h-4 w-4" /><Tx>
                    Save Profile
                  </Tx></>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
