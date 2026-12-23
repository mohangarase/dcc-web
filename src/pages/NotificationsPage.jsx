import { useEffect, useState } from 'react';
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Notifications</h2>
          <p className="text-sm text-slate-500">Quiz alerts, result updates, and important notices.</p>
        </div>
        {items.some((n) => !n.isRead) && (
          <button
            onClick={handleReadAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          You are all caught up!
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && handleMarkOne(n._id)}
              className={`cursor-pointer rounded-2xl border p-4 ${
                n.isRead ? 'border-slate-200 bg-white' : 'border-brand-200 bg-indigo-50/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className={`mt-0.5 h-4 w-4 ${n.isRead ? 'text-slate-400' : 'text-brand-600'}`} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.body}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
