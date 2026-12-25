import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle2, PlayCircle, Search, Sparkles, Trophy } from 'lucide-react';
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
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-brand-700">
            <Sparkles className="h-3.5 w-3.5" /> Interactive Online Tests
          </span>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900">
            Explore Practice Quizzes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select a subject category and test your preparation with timed MCQs.
          </p>
        </div>

        <div className="flex w-full max-w-sm gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadData()}
              placeholder="Search quizzes..."
              className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-brand-600 focus:outline-none"
            />
          </div>
          <button
            onClick={loadData}
            className="rounded-full bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
          >
            Search
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('')}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedCategory === ''
              ? 'bg-brand-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setSelectedCategory(cat._id)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === cat._id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {cat.name} ({cat.quizCount})
          </button>
        ))}
      </div>

      {loading ? (
        <GradientLoader message="Loading quizzes..." />
      ) : quizzes.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No published quizzes found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q, idx) => {
            const completed = q.attemptStatus !== 'not_started' && q.attemptStatus !== 'in_progress';
            return (
              <div
                key={q._id}
                style={{ animationDelay: `${idx * 40}ms` }}
                className="animate-fade-up flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {q.categoryId?.name}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      <Clock className="h-3.5 w-3.5" /> {q.durationMinutes}m
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">{q.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{q.description}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                    <div>
                      <p className="text-slate-400">Questions</p>
                      <p className="font-bold text-slate-900">{q.totalQuestions}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Marks</p>
                      <p className="font-bold text-slate-900">{q.totalMarks}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Pass</p>
                      <p className="font-bold text-slate-900">{q.passingMarks}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  {completed && q.resultSummary ? (
                    <>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> {q.resultSummary.percentage}%
                      </span>
                      <Link
                        to={`/results/${q.resultSummary._id}`}
                        className="rounded-full border border-slate-300 px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        View Result
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to={`/quizzes/${q._id}/leaderboard`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-600"
                      >
                        <Trophy className="h-3.5 w-3.5" /> Leaderboard
                      </Link>
                      <Link
                        to={`/quizzes/${q._id}/play`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700"
                      >
                        <PlayCircle className="h-4 w-4" />
                        {q.attemptStatus === 'in_progress' ? 'Resume' : 'Start Quiz'}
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
