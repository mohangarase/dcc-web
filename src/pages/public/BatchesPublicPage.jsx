import { useEffect, useState } from 'react';
import { GradientLoader } from '../../components/GradientLoader';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, ArrowRight } from 'lucide-react';
import { studentApi } from '../../api/studentApi';

export function BatchesPublicPage() {
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      studentApi.getPublicCourses(),
      studentApi.getPublicBatches({ courseId: selectedCourseId || undefined }),
    ])
      .then(([c, b]) => {
        setCourses(c || []);
        setBatches(b || []);
      })
      .finally(() => setLoading(false));
  }, [selectedCourseId]);

  return (
    <div className="animate-fade-up space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Schedule &amp; Seat Availability
          </p>
          <h1 className="text-3xl font-extrabold text-slate-900">Available Batches</h1>
          <p className="text-sm text-slate-500">
            Pick an upcoming or active batch timing for MP CPCT, DCA, or PGDCA.
          </p>
        </div>

        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-brand-600"
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <GradientLoader message="Loading batches..." />
      ) : batches.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No open batches found for the selected course right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {batches.map((b) => (
            <div
              key={b._id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-brand-600">
                    {b.courseId?.shortName || b.courseId?.code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      b.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{b.name}</h2>
                  <p className="text-xs text-slate-500">{b.courseId?.title}</p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-brand-600" /> {b.timing} ({b.daysOfWeek})
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-brand-600" /> Starts{' '}
                    {new Date(b.startDate).toLocaleDateString()}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-brand-600" /> {b.roomName || 'Computer Lab'}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Users className="h-3.5 w-3.5" /> {b.availableSeats} / {b.maxCapacity} Seats
                </span>

                {b.availableSeats > 0 ? (
                  <Link
                    to={`/admission?courseId=${b.courseId?._id}&batchId=${b._id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                  >
                    Join Batch <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">
                    Full
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
