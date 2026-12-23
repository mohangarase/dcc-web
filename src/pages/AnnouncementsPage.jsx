import { useEffect, useState } from 'react';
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
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Announcements & Notices</h2>
        <p className="text-sm text-slate-500">Important updates and exam notices from DCC.</p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading announcements...</div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No announcements right now.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Megaphone className="h-4 w-4 text-brand-600" />
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-brand-700">
                  {a.type}
                </span>
                {a.isPinned && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                    <Pin className="h-3 w-3" /> Pinned
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900">{a.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{a.message}</p>
              <p className="mt-2 text-xs text-slate-400">{new Date(a.createdAt).toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
