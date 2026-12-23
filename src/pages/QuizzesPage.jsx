import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle2, PlayCircle, Search } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function QuizzesPage() {
  const [categories, setCategories] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const [cats, quizList] = await Promise.all([
        studentApi.getCategories(),
        studentApi.getQuizzes({
          categoryId: selectedCategory || undefined,
          search: search || undefined,
        }),
      ]);
      setCategories(cats);
      setQuizzes(quizList);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedCategory]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Online Quizzes</h2>
        <p className="text-sm text-slate-500">Choose a category and test your computer knowledge.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            selectedCategory === ''
              ? 'bg-brand-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setSelectedCategory(cat._id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              selectedCategory === cat._id
                ? 'bg-brand-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {cat.name} ({cat.quizCount})
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadData()}
            placeholder="Search quizzes..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <button
          onClick={loadData}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Search
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading quizzes...</div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No published quizzes found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {quizzes.map((q) => {
            const completed = q.attemptStatus !== 'not_started' && q.attemptStatus !== 'in_progress';
            return (
              <div key={q._id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      {q.categoryId?.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> {q.durationMinutes} mins
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold text-slate-900">{q.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{q.description}</p>
                  <div className="mt-4 flex gap-4 text-xs text-slate-500">
                    <span>Questions: <strong className="text-slate-800">{q.totalQuestions}</strong></span>
                    <span>Total Marks: <strong className="text-slate-800">{q.totalMarks}</strong></span>
                    <span>Passing: <strong className="text-slate-800">{q.passingMarks}</strong></span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                  {completed && q.resultSummary ? (
                    <>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> Score: {q.resultSummary.obtainedMarks}/{q.resultSummary.totalMarks} ({q.resultSummary.percentage}%)
                      </span>
                      <Link
                        to={`/results/${q.resultSummary._id}`}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        View Result
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to={`/quizzes/${q._id}/leaderboard`}
                        className="text-xs font-medium text-slate-500 hover:text-brand-600"
                      >
                        Leaderboard
                      </Link>
                      <Link
                        to={`/quizzes/${q._id}/play`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        <PlayCircle className="h-4 w-4" /> {q.attemptStatus === 'in_progress' ? 'Resume Quiz' : 'Start Quiz'}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
