import { useEffect, useState } from 'react';
import { FileText, Download } from 'lucide-react';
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
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Study Materials (PDF Notes)</h2>
        <p className="text-sm text-slate-500">Download and read subject-wise study notes.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            selectedCategory === '' ? 'bg-brand-600 text-white' : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          All Subjects
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            onClick={() => setSelectedCategory(c._id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              selectedCategory === c._id ? 'bg-brand-600 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading study materials...</div>
      ) : materials.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No study materials uploaded in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {materials.map((m) => (
            <div key={m._id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-brand-600">{m.categoryId?.name}</span>
                    <h3 className="font-bold text-slate-900">{m.title}</h3>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-600">{m.description || 'PDF Study Guide'}</p>
              </div>
              <a
                href={resolveMediaUrl(m.fileUrl)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-2 text-xs font-semibold text-white hover:bg-brand-700"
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
