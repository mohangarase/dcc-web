import { useState } from 'react';
import { User, Lock } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { user, updateUserLocal } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [photo, setPhoto] = useState(null);
  const [profileMsg, setProfileMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');

  async function handleUpdateProfile(e) {
    e.preventDefault();
    setProfileMsg('');
    const formData = new FormData();
    formData.append('fullName', fullName);
    if (photo) formData.append('profilePhoto', photo);
    const res = await studentApi.updateProfile(formData);
    updateUserLocal(res.data);
    setProfileMsg('Profile updated successfully!');
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwMsg('');
    setPwError('');
    try {
      await studentApi.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      setPwMsg('Password changed successfully!');
    } catch (err) {
      setPwError(err.response?.data?.message || 'Failed to change password');
    }
  }

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-2xl font-extrabold text-white shadow-md">
          {(user?.fullName || 'S').charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            {user?.fullName || 'Student Profile'}
          </h2>
          <p className="text-sm text-slate-500">Mobile: {user?.mobile} • Registered Student</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <User className="h-4 w-4 text-brand-600" /> Profile Details
          </h3>
          {profileMsg && (
            <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
              {profileMsg}
            </div>
          )}
          <form onSubmit={handleUpdateProfile} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Mobile Number</label>
              <input
                type="text"
                disabled
                value={user?.mobile || ''}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Profile Photo (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                className="text-sm text-slate-600"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Save Profile
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Lock className="h-4 w-4 text-brand-600" /> Change Password
          </h3>
          {pwMsg && (
            <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{pwMsg}</div>
          )}
          {pwError && (
            <div className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{pwError}</div>
          )}
          <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Current Password</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
