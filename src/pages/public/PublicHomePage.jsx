import { useEffect, useState } from 'react';
import { GradientLoader } from '../../components/GradientLoader';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Keyboard,
  Laptop,
  PlaySquare,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { studentApi } from '../../api/studentApi';

export function PublicHomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getPublicHome()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const courses = data?.courses || [];
  const batches = data?.batches || [];
  const stats = data?.stats || {};
  const settings = data?.settings || {};

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="animate-fade-up grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-bold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Admissions Open • MP CPCT • DCA • PGDCA
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
            Master Practical Computing at{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-brand-600 to-cyan-500 bg-clip-text text-transparent">
              {settings.centerName || 'Dhakshita Computer Center'}
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Job-oriented training for <strong>MP CPCT</strong> (English &amp; Hindi Remington Gail /
            Inscript Typing + MCQ Mock Exams), <strong>DCA</strong>, and <strong>PGDCA</strong> with
            live classrooms, lab batches, video lectures, and instant online admissions.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admission"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02]"
            >
              Apply for Online Admission <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              Explore Courses
            </Link>
            <Link
              to="/batches"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Batch Timings
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2 sm:max-w-lg">
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-2xl font-extrabold text-brand-600">{stats.totalCourses ?? 3}</p>
              <p className="text-xs font-medium text-slate-500">Flagship Courses</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-2xl font-extrabold text-emerald-600">{stats.activeBatches ?? 0}</p>
              <p className="text-xs font-medium text-slate-500">Active Batches</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
              <p className="text-2xl font-extrabold text-amber-600">{stats.availableSeats ?? 0}</p>
              <p className="text-xs font-medium text-slate-500">Seats Available</p>
            </div>
          </div>
        </div>

        {/* Right Highlight Card: Live Upcoming Batches Snapshot */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  Upcoming &amp; Active Batches
                </p>
                <h2 className="text-lg font-extrabold text-slate-900">Reserve Your Seat</h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Open Now
              </span>
            </div>

            {loading ? (
              <GradientLoader size="sm" message="Loading batches..." className="py-6" />
            ) : batches.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">Batches updating soon.</p>
            ) : (
              <div className="space-y-3">
                {batches.slice(0, 4).map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-bold text-slate-900">{b.name}</p>
                      <p className="text-xs text-slate-500">
                        {b.courseId?.shortName || b.courseId?.title} • {b.timing}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        {b.availableSeats} Seats
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/admission"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Take Online Admission <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Our Core Programs
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900">
              Courses Designed for Career Success
            </h2>
          </div>
          <Link to="/courses" className="text-sm font-bold text-brand-600 hover:underline">
            View All Courses →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course._id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-brand-600">
                    {course.shortName || course.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {course.durationLabel}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">{course.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                    {course.description}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-1">
                  {(course.highlights || []).slice(0, 4).map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Course Fee</span>
                  <span className="text-lg font-extrabold text-slate-900">
                    ₹{Number(course.totalFee || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={`/courses/${course.slug}`}
                    className="rounded-xl border border-slate-200 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Syllabus &amp; Details
                  </Link>
                  <Link
                    to={`/admission?courseId=${course._id}`}
                    className="rounded-xl bg-brand-600 py-2.5 text-center text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Why Choose DCC</p>
          <h2 className="mt-1 text-3xl font-extrabold text-slate-900">
            Modern Computer Training Ecosystem
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            [Keyboard, 'CPCT Typing Engine', 'English & Hindi typing drills supporting Remington Gail & Inscript preparation with live WPM & accuracy metrics.'],
            [Laptop, '1-on-1 Practical Labs', 'Dedicated computer systems for MS Office, C/C++, Python, SQL & Web Development practicals.'],
            [Video, 'Live WebRTC Classes', 'Attend live instructor lectures & PC screen demonstrations from anywhere.'],
            [PlaySquare, 'Recorded Video Library', 'Category-wise YouTube practical classes accessible anytime on Web & Mobile App.'],
            [BookOpen, 'Digital Notes & Mock Tests', 'Subject-wise PDF notes and timed MCQ mock tests with instant answer review.'],
            [ShieldCheck, 'Transparent Admissions', 'Track admission status online with unique admission number & instant roll assignment.'],
          ].map(([Icon, heading, text]) => (
            <div key={heading} className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">{heading}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Available Batches Table */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Batch Schedule</p>
            <h2 className="text-2xl font-extrabold text-slate-900">Current &amp; Upcoming Batches</h2>
          </div>
          <Link to="/batches" className="text-sm font-bold text-brand-600 hover:underline">
            All Batches →
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Batch Name</th>
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Timing</th>
                  <th className="px-5 py-3.5">Start Date</th>
                  <th className="px-5 py-3.5">Available Seats</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.slice(0, 6).map((b) => (
                  <tr key={b._id}>
                    <td className="px-5 py-4 font-bold text-slate-900">{b.name}</td>
                    <td className="px-5 py-4 text-slate-600">{b.courseId?.title}</td>
                    <td className="px-5 py-4 text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-brand-600" /> {b.timing}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(b.startDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          b.availableSeats > 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        <Users className="h-3 w-3" /> {b.availableSeats} / {b.maxCapacity}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admission?courseId=${b.courseId?._id}&batchId=${b._id}`}
                        className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-700"
                      >
                        Enroll <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Student Testimonials + CTA */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {[
          ['Rohit Sharma', 'MP CPCT Qualified (48 WPM)', 'The daily typing drills and topic-wise MCQ mock exams helped me clear MP CPCT on my very first attempt.'],
          ['Pooja Verma', 'DCA Student', 'Practical MS Excel and database sessions made complex formulas super easy to understand for office jobs.'],
          ['Ankit Patel', 'PGDCA Graduate', 'Structured semester guidance, Python labs, and helpful instructors prepared me for software interviews.'],
        ].map(([student, role, quote]) => (
          <div key={student} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <Award className="h-6 w-6 text-amber-500" />
            <p className="text-sm leading-relaxed text-slate-600">“{quote}”</p>
            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm font-bold text-slate-900">{student}</p>
              <p className="text-xs font-semibold text-brand-600">{role}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 via-brand-600 to-cyan-600 p-8 text-white shadow-xl sm:p-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Ready to Join MP CPCT, DCA or PGDCA?
            </h2>
            <p className="text-sm text-indigo-100">
              Fill out the Online Admission form in 2 minutes, select your preferred batch timing,
              and get your unique Admission Number immediately.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admission"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-md transition hover:scale-[1.02]"
            >
              <GraduationCap className="h-4 w-4" /> Start Online Admission
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
