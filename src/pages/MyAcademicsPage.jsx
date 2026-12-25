import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { Link } from 'react-router-dom';
import { GraduationCap, Calendar, Clock, BookOpen, CheckCircle2 } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function MyAcademicsPage() {
  const [data, setData] = useState({ enrollments: [], admissions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getMyAcademics()
      .then((res) => setData(res || { enrollments: [], admissions: [] }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <GradientLoader size="lg" message="Loading your course details..." className="py-16" />;
  }

  const { enrollments, admissions } = data;

  return (
    <div className="animate-fade-up space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-brand-600">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Academics</p>
            <h2 className="text-3xl font-extrabold text-slate-900">My Course, Batch &amp; Admission</h2>
          </div>
        </div>
        <Link
          to="/admission"
          className="rounded-full bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          Apply for Another Course
        </Link>
      </div>

      {/* Confirmed Enrollments */}
      <section className="space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900">Active Enrollments</h3>
        {enrollments.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No confirmed batch enrollment yet. Apply via Online Admission or wait for Admin approval.
          </div>
        ) : (
          <div className="space-y-5">
            {enrollments.map((en) => (
              <div key={en._id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      Roll No: {en.rollNumber}
                    </span>
                    <h4 className="mt-2 text-xl font-extrabold text-slate-900">
                      {en.courseId?.title}
                    </h4>
                  </div>
                  <div className="text-right text-xs text-slate-600 space-y-1">
                    <p className="font-bold text-slate-900">{en.batchId?.name}</p>
                    <p className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-600" /> {en.batchId?.timing} (
                      {en.batchId?.daysOfWeek})
                    </p>
                    {en.batchId?.startDate && (
                      <p className="flex items-center justify-end gap-1">
                        <Calendar className="h-3.5 w-3.5" /> Started{' '}
                        {new Date(en.batchId.startDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>

                {/* Syllabus Overview */}
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" /> Enrolled Syllabus
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {(en.courseId?.semesters || []).map((sem) => (
                      <div key={sem.semesterNumber} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-sm font-bold text-slate-900">{sem.title}</p>
                        <ul className="mt-2 space-y-1">
                          {(sem.subjects || []).map((s, idx) => (
                            <li key={idx} className="flex items-center gap-1.5 text-xs text-slate-600">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                              <span>{s.name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Admission Applications History */}
      {admissions.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">My Admission Applications</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {admissions.map((adm) => (
              <div key={adm._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-600">{adm.admissionNumber}</span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-indigo-700">
                    {adm.status}
                  </span>
                </div>
                <p className="mt-2 font-bold text-slate-900">{adm.courseId?.title}</p>
                <p className="text-xs text-slate-500">
                  Batch: {adm.batchId?.name} ({adm.batchId?.timing})
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
