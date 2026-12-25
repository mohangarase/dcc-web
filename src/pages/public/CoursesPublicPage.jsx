import { useEffect, useState } from 'react';
import { GradientLoader } from '../../components/GradientLoader';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock, Users, ArrowRight } from 'lucide-react';
import { studentApi } from '../../api/studentApi';

const programFilters = [
  { key: 'all', label: 'All Courses' },
  { key: 'cpct', label: 'MP CPCT' },
  { key: 'dca', label: 'DCA' },
  { key: 'pgdca', label: 'PGDCA' },
];

export function CoursesPublicPage() {
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getPublicCourses()
      .then((list) => setCourses(list || []))
      .finally(() => setLoading(false));
  }, []);

  const visibleCourses = courses.filter((c) =>
    filter === 'all' ? true : c.programType === filter
  );

  return (
    <div className="animate-fade-up space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-brand-600">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Academic Programs
            </p>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Courses at Dhakshita Computer Center
            </h1>
            <p className="text-sm text-slate-500">
              Choose MP CPCT Preparation, DCA, or PGDCA and inspect full syllabus &amp; open batches.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {programFilters.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filter === tab.key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <GradientLoader message="Loading courses..." />
      ) : visibleCourses.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No published courses found under this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {visibleCourses.map((course) => (
            <div
              key={course._id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-brand-600">
                    {course.shortName || course.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> {course.durationLabel}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{course.title}</h2>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    Eligibility: {course.eligibility}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">{course.description}</p>
                </div>

                <ul className="space-y-1.5">
                  {(course.highlights || []).map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <Users className="h-3.5 w-3.5" /> {course.availableSeats || 0} Seats Open (
                    {course.openBatchCount || 0} Batches)
                  </span>
                  <span className="text-lg font-extrabold text-slate-900">
                    ₹{Number(course.totalFee || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={`/courses/${course.slug}`}
                    className="rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Course Details
                  </Link>
                  <Link
                    to={`/admission?courseId=${course._id}`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Apply <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
