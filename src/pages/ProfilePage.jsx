import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Trash2, AlertTriangle, X } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { user, updateUserLocal, logout } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [photo, setPhoto] = useState(null);
  const [profileMsg, setProfileMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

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

      {/* Delete Account Danger Zone */}
      <div className="rounded-3xl border border-rose-200 bg-rose-50/40 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 font-semibold text-rose-700">
              <AlertTriangle className="h-5 w-5" /> Danger Zone — Delete Account
            </h3>
            <p className="text-sm text-slate-600">
              Permanently delete your student account along with your quiz attempts, results, typing reports, and enrollments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDeletePassword('');
              setDeleteError('');
              setDeleteModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
          >
            <Trash2 className="h-4 w-4" /> Delete My Account
          </button>
        </div>
      </div>

      {deleteModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <h3 className="text-lg font-semibold text-slate-900">Confirm Account Deletion</h3>
                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={() => setDeleteModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setDeleteError('');
                  setDeletingAccount(true);
                  try {
                    await studentApi.deleteAccount(deletePassword);
                    setDeleteModalOpen(false);
                    logout();
                    navigate('/');
                  } catch (err) {
                    setDeleteError(
                      err.response?.data?.message || 'Could not delete account. Verify your password.'
                    );
                  } finally {
                    setDeletingAccount(false);
                  }
                }}
                className="space-y-4 p-6"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">
                    Are you sure you want to permanently delete your account? This action cannot be undone. Enter your current password to confirm.
                  </p>
                </div>

                {deleteError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
                    {deleteError}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={deletingAccount}
                    onClick={() => setDeleteModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={deletingAccount}
                    className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                  >
                    {deletingAccount ? 'Deleting...' : 'Delete Permanently'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
