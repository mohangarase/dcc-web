import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { Bell, CheckCheck } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    try {
      const data = await studentApi.getNotifications();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleReadAll() {
    await studentApi.markAllNotificationsRead();
    await loadAll();
  }

  async function handleMarkOne(id) {
    await studentApi.markNotificationRead(id);
    await loadAll();
  }

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-indigo-50 p-3 text-brand-600">
            <Bell className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Notifications</h2>
            <p className="text-sm text-slate-500">Quiz alerts, result updates, and important notices.</p>
          </div>
        </div>
        {items.some((n) => !n.isRead) && (
          <button
            onClick={handleReadAll}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <GradientLoader message="Loading notifications..." />
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          You are all caught up!
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n, idx) => (
            <div
              key={n._id}
              style={{ animationDelay: `${idx * 30}ms` }}
              onClick={() => !n.isRead && handleMarkOne(n._id)}
              className={`animate-fade-up cursor-pointer rounded-2xl border p-5 transition hover:shadow-sm ${
                n.isRead ? 'border-slate-200 bg-white' : 'border-brand-300 bg-indigo-50/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className={`mt-0.5 h-4 w-4 ${n.isRead ? 'text-slate-400' : 'text-brand-600'}`} />
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900">{n.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{n.body}</p>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {new Date(n.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
