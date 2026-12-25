import { useEffect, useState } from 'react';
import { GradientLoader } from '../../components/GradientLoader';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Keyboard,
  Users,
} from 'lucide-react';
import { studentApi } from '../../api/studentApi';

export function CourseDetailPage() {
  const { slugOrId } = useParams();
  const [course, setCourse] = useState(null);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    studentApi
      .getPublicCourseDetail(slugOrId)
      .then((res) => {
        setCourse(res.course);
        setBatches(res.batches || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Course not found'))
      .finally(() => setLoading(false));
  }, [slugOrId]);

  if (loading) return <GradientLoader size="lg" message="Loading course..." className="py-16" />;
  if (error || !course) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-sm text-rose-600">{error || 'Course not found'}</p>
        <Link to="/courses" className="text-sm font-bold text-brand-600 hover:underline">
          ← Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-8">
      <Link to="/courses" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> All Courses
      </Link>

      {/* Course Overview Hero */}
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-brand-600">
                {course.shortName || course.code}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                <Clock className="h-3.5 w-3.5" /> {course.durationLabel}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Eligibility: {course.eligibility}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">{course.title}</h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {course.description}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:w-72 space-y-3">
            <div>
              <p className="text-xs text-slate-500">Total Program Fee</p>
              <p className="text-2xl font-extrabold text-slate-900">
                ₹{Number(course.totalFee || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Registration Fee: ₹{Number(course.registrationFee || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <Link
              to={`/admission?courseId=${course._id}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
            >
              Apply for Admission <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* CPCT Configurable Pattern if CPCT */}
      {course.programType === 'cpct' && course.cpctConfig && (
        <div className="rounded-3xl border border-indigo-200 bg-indigo-50/60 p-6 space-y-4">
          <div className="flex items-center gap-2 text-brand-700">
            <Keyboard className="h-5 w-5" />
            <h2 className="text-lg font-extrabold">MP CPCT Keyboard &amp; Exam Configuration</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-4 border border-indigo-100">
              <p className="text-xs text-slate-500">Hindi Typing Layouts</p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {(course.cpctConfig.hindiLayouts || []).join(' & ')}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-indigo-100">
              <p className="text-xs text-slate-500">Target Speed Benchmarks</p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                English {course.cpctConfig.englishTargetWpm || 30}+ WPM • Hindi{' '}
                {course.cpctConfig.hindiTargetWpm || 20}+ WPM
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 border border-indigo-100">
              <p className="text-xs text-slate-500">Exam Sections</p>
              <p className="mt-1 text-xs font-semibold text-slate-700">
                {(course.cpctConfig.examSections || []).join(', ')}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-600">{course.cpctConfig.examRuleNotes}</p>
        </div>
      )}

      {/* Semester / Module Syllabus */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-brand-600" /> Course Syllabus &amp; Modules
          </h2>
          {course.academicRuleNotes && (
            <p className="mt-1 text-xs text-slate-500">{course.academicRuleNotes}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {(course.semesters || []).map((sem) => (
            <div key={sem.semesterNumber} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900">{sem.title}</h3>
              <div className="space-y-3">
                {(sem.subjects || []).map((subj, idx) => (
                  <div key={`${subj.code}-${idx}`} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {subj.code ? `${subj.code}: ` : ''}
                        {subj.name}
                      </p>
                      {subj.hasPractical && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          Lab Practical
                        </span>
                      )}
                    </div>
                    {Array.isArray(subj.topics) && subj.topics.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {subj.topics.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] text-slate-600 border border-slate-200"
                          >
                            <CheckCircle2 className="h-3 w-3 text-brand-600" /> {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Available Batches for this Course */}
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold text-slate-900">Available Batches</h2>
        {batches.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            New batches for this course will open shortly. Contact us for schedule inquiry.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {batches.map((b) => (
              <div
                key={b._id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900">{b.name}</h3>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-600">
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" /> {b.timing} ({b.daysOfWeek})
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" /> Starts {new Date(b.startDate).toLocaleDateString()} •{' '}
                    <Users className="h-3.5 w-3.5" /> {b.availableSeats} / {b.maxCapacity} seats free
                  </p>
                </div>

                {b.availableSeats > 0 && b.status !== 'full' ? (
                  <Link
                    to={`/admission?courseId=${course._id}&batchId=${b._id}`}
                    className="rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Select Batch
                  </Link>
                ) : (
                  <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">
                    Batch Full
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
