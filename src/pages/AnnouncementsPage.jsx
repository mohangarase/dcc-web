import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { Megaphone, Pin } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function AnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getAnnouncements()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex items-center gap-4 border-b border-slate-200/80 pb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md">
          <Megaphone className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Notice Board</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Announcements &amp; Notices
          </h2>
          <p className="text-sm text-slate-500">
            Important updates, exam dates, and notices from Dhakshita Computer Center.
          </p>
        </div>
      </div>

      {loading ? (
        <GradientLoader message="Loading announcements..." />
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No announcements right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((a, idx) => (
            <div
              key={a._id}
              style={{ animationDelay: `${idx * 40}ms` }}
              className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold uppercase text-brand-700">
                  {a.type}
                </span>
                {a.isPinned && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                    <Pin className="h-3 w-3" /> Pinned
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-lg font-bold text-slate-900">{a.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{a.message}</p>
              <p className="mt-3 text-xs text-slate-400">
                {new Date(a.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
