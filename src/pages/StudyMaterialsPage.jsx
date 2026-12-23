import { useEffect, useState } from 'react';
import { FileText, Download, BookOpen } from 'lucide-react';
import { studentApi } from '../api/studentApi';
import { resolveMediaUrl } from '../api/client';

export function StudyMaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      studentApi.getCategories(),
      studentApi.getStudyMaterials({ categoryId: selectedCategory || undefined }),
    ])
      .then(([cats, mats]) => {
        setCategories(cats);
        setMaterials(mats);
      })
      .finally(() => setLoading(false));
  }, [selectedCategory]);

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex items-center gap-4 border-b border-slate-200/80 pb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md">
          <BookOpen className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">Study Library</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Study Materials (PDF Notes)
          </h2>
          <p className="text-sm text-slate-500">
            Download subject-wise study notes prepared by Dhakshita Computer Center.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCategory === ''
              ? 'bg-brand-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          All Subjects
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            onClick={() => setSelectedCategory(c._id)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === c._id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading study materials...</div>
      ) : materials.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No study materials uploaded in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {materials.map((m, idx) => (
            <div
              key={m._id}
              style={{ animationDelay: `${idx * 40}ms` }}
              className="animate-fade-up flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-brand-600">{m.categoryId?.name}</span>
                    <h3 className="font-bold text-slate-900">{m.title}</h3>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-600">{m.description || 'PDF Study Guide'}</p>
              </div>
              <a
                href={resolveMediaUrl(m.fileUrl)}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700"
              >
                <Download className="h-4 w-4" /> View / Download PDF
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
