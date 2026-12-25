import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Search,
  Upload,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { studentApi } from '../../api/studentApi';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20';

export function OnlineAdmissionPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState('apply');

  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(false);

  const [form, setForm] = useState({
    courseId: searchParams.get('courseId') || '',
    batchId: searchParams.get('batchId') || '',
    fullName: '',
    fatherName: '',
    motherName: '',
    dob: '',
    gender: 'Male',
    mobile: '',
    email: '',
    address: '',
    state: 'Madhya Pradesh',
    district: '',
    qualification: '12th Pass',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [docFiles, setDocFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedAdmission, setSubmittedAdmission] = useState(null);

  // Tracker state
  const [trackQuery, setTrackQuery] = useState({ admissionNumber: '', mobile: '' });
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    studentApi.getPublicCourses().then((list) => {
      setCourses(list || []);
      if (!form.courseId && list?.length > 0) {
        setForm((prev) => ({ ...prev, courseId: list[0]._id }));
      }
    });
  }, []);

  useEffect(() => {
    if (!form.courseId) {
      setBatches([]);
      return;
    }
    setLoadingBatches(true);
    studentApi
      .getPublicBatches({ courseId: form.courseId, openOnly: 'true' })
      .then((list) => {
        setBatches(list || []);
        if (list?.length > 0) {
          const exists = list.some((b) => b._id === form.batchId);
          if (!exists) {
            setForm((prev) => ({ ...prev, batchId: list[0]._id }));
          }
        } else {
          setForm((prev) => ({ ...prev, batchId: '' }));
        }
      })
      .finally(() => setLoadingBatches(false));
  }, [form.courseId]);

  const selectedCourse = courses.find((c) => c._id === form.courseId);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photoFile) fd.append('photo', photoFile);
      for (const d of docFiles) fd.append('documents', d);

      const res = await studentApi.submitOnlineAdmission(fd);
      setSubmittedAdmission(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit admission form');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e) {
    e.preventDefault();
    setTrackError('');
    setTrackResult(null);
    setTracking(true);
    try {
      const data = await studentApi.trackAdmission({
        admissionNumber: trackQuery.admissionNumber.trim() || undefined,
        mobile: trackQuery.mobile.trim() || undefined,
      });
      setTrackResult(data);
    } catch (err) {
      setTrackError(err.response?.data?.message || 'Application not found');
    } finally {
      setTracking(false);
    }
  }

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-brand-600">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Admissions Portal
            </p>
            <h1 className="text-3xl font-extrabold text-slate-900">Online Admission</h1>
          </div>
        </div>

        <div className="flex rounded-full border border-slate-200 bg-white p-1">
          <button
            onClick={() => setTab('apply')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === 'apply' ? 'bg-brand-600 text-white' : 'text-slate-600'
            }`}
          >
            Apply New Admission
          </button>
          <button
            onClick={() => setTab('track')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === 'track' ? 'bg-brand-600 text-white' : 'text-slate-600'
            }`}
          >
            Track Application
          </button>
        </div>
      </div>

      {tab === 'track' ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Check Your Admission Application Status
          </h2>
          <form onSubmit={handleTrack} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={trackQuery.admissionNumber}
              onChange={(e) =>
                setTrackQuery({ ...trackQuery, admissionNumber: e.target.value })
              }
              placeholder="Admission No (e.g. DCC-2026-...)"
              className={inputClass}
            />
            <input
              value={trackQuery.mobile}
              onChange={(e) => setTrackQuery({ ...trackQuery, mobile: e.target.value })}
              placeholder="Or Registered 10-digit Mobile"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={tracking}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              <Search className="h-4 w-4" /> {tracking ? 'Checking...' : 'Track Status'}
            </button>
          </form>

          {trackError && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{trackError}</div>
          )}

          {trackResult && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-500">Admission Number</p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {trackResult.admissionNumber}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase text-brand-600">
                  Status: {trackResult.status}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <p>Student: <strong>{trackResult.fullName}</strong></p>
                <p>Course: <strong>{trackResult.course?.title}</strong></p>
                <p>Batch: <strong>{trackResult.batch?.name} ({trackResult.batch?.timing})</strong></p>
                {trackResult.rollNumber && (
                  <p className="text-emerald-700">
                    Roll Number: <strong>{trackResult.rollNumber}</strong>
                  </p>
                )}
              </div>
              {trackResult.remarks && (
                <p className="text-xs text-slate-500">Remarks: {trackResult.remarks}</p>
              )}
              {trackResult.status === 'approved' && (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Login to Student Portal →
                </Link>
              )}
            </div>
          )}
        </div>
      ) : submittedAdmission ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Application Submitted Successfully!
          </h2>
          <p className="text-sm text-slate-600">
            Save your Admission Reference Number to track approval and portal activation:
          </p>
          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Admission Number</p>
            <p className="text-2xl font-extrabold tracking-wider text-brand-600">
              {submittedAdmission.admissionNumber}
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Course: {submittedAdmission.courseId?.title} • Batch: {submittedAdmission.batchId?.name}
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setTrackQuery({
                  admissionNumber: submittedAdmission.admissionNumber,
                  mobile: submittedAdmission.mobile,
                });
                setTab('track');
              }}
              className="rounded-full bg-brand-600 px-6 py-2.5 text-xs font-bold text-white"
            >
              Track Application
            </button>
            <button
              onClick={() => setSubmittedAdmission(null)}
              className="rounded-full border border-slate-200 px-6 py-2.5 text-xs font-bold text-slate-700"
            >
              Submit Another
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-6"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Course & Batch */}
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-brand-600" /> 1. Select Course &amp; Batch
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Course *</label>
                <select
                  required
                  value={form.courseId}
                  onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Select Program</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title} (₹{c.totalFee})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Available Batch *
                </label>
                <select
                  required
                  disabled={loadingBatches}
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                  className={inputClass}
                >
                  {batches.length === 0 ? (
                    <option value="">
                      {loadingBatches ? 'Loading batches...' : 'No open batches available'}
                    </option>
                  ) : (
                    batches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} ({b.timing}) — {b.availableSeats} seats left
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {selectedCourse && (
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-slate-700">
                Duration: <strong>{selectedCourse.durationLabel}</strong> • Total Fee:{' '}
                <strong>₹{selectedCourse.totalFee}</strong> • Registration Fee:{' '}
                <strong>₹{selectedCourse.registrationFee}</strong>
              </div>
            )}
          </div>

          {/* Step 2: Personal Details */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <h2 className="text-base font-extrabold text-slate-900">2. Student Details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Father Name *</label>
                <input
                  required
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Mother Name</label>
                <input
                  value={form.motherName}
                  onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Date of Birth *</label>
                <input
                  required
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Gender *</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className={inputClass}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  required
                  pattern="\d{10}"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Qualification *</label>
                <input
                  required
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                  placeholder="e.g. 12th Pass / B.A. / B.Sc."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">State *</label>
                <input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">District *</label>
                <input
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Address *</label>
              <textarea
                required
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          {/* Step 3: Photo & Documents */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Upload className="h-4 w-4 text-brand-600" /> 3. Photo &amp; Documents (Optional)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Passport Size Photo (JPG/PNG)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Marksheet / ID Documents (PDF/Images)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  onChange={(e) => setDocFiles(Array.from(e.target.files || []))}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !form.batchId}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-brand-600 py-3.5 text-sm font-bold text-white shadow-lg transition hover:scale-[1.01] disabled:opacity-60"
          >
            {submitting ? 'Submitting Admission Application...' : 'Submit Online Admission'}
          </button>
        </form>
      )}
    </div>
  );
}
