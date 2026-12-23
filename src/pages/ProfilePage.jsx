import { useState } from 'react';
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Student Profile</h2>
        <p className="text-sm text-slate-500">Manage your account details and password.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">Profile Details</h3>
        {profileMsg && <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{profileMsg}</div>}
        <form onSubmit={handleUpdateProfile} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Mobile Number</label>
            <input
              type="text"
              disabled
              value={user?.mobile || ''}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Profile Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
              className="text-sm text-slate-600"
            />
          </div>
          <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white">
            Save Profile
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">Change Password</h3>
        {pwMsg && <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{pwMsg}</div>}
        {pwError && <div className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{pwError}</div>}
        <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Current Password</label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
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
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
