import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function ResultDetailPage() {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getResultById(resultId)
      .then(setResult)
      .finally(() => setLoading(false));
  }, [resultId]);

  if (loading) {
    return <GradientLoader size="lg" message="Loading result details..." />;
  }

  if (!result) {
    return <div className="p-8 text-center text-sm text-rose-600">Result not found.</div>;
  }

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-6">
      <Link to="/results" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to Results
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-brand-600">{result.quizId?.categoryId?.name}</p>
            <h2 className="text-2xl font-bold text-slate-900">{result.quizId?.title}</h2>
            <p className="text-xs text-slate-500">
              Submitted on {new Date(result.submittedAt).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-right">
            <span
              className={`inline-block rounded-full px-4 py-1 text-sm font-bold ${
                result.isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              {result.isPassed ? 'PASSED' : 'FAILED'}
            </span>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{result.percentage}%</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-xl bg-slate-50 p-3 text-center">
            <p className="text-xs text-slate-500">Total Qs</p>
            <p className="text-lg font-bold">{result.totalQuestions}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-center">
            <p className="text-xs text-emerald-700">Correct</p>
            <p className="text-lg font-bold text-emerald-800">{result.correctCount}</p>
          </div>
          <div className="rounded-xl bg-rose-50 p-3 text-center">
            <p className="text-xs text-rose-700">Incorrect</p>
            <p className="text-lg font-bold text-rose-800">{result.incorrectCount}</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-center">
            <p className="text-xs text-amber-700">Unattempted</p>
            <p className="text-lg font-bold text-amber-800">{result.unattemptedCount}</p>
          </div>
          <div className="rounded-xl bg-indigo-50 p-3 text-center">
            <p className="text-xs text-indigo-700">Marks</p>
            <p className="text-lg font-bold text-indigo-900">
              {result.obtainedMarks}/{result.totalMarks}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Detailed Answer Review</h3>
        {result.questionReviews?.map((qr, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold text-slate-900">
                Q{idx + 1}. {qr.questionText}
              </p>
              {qr.selectedOptionIndex === null ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                  <MinusCircle className="h-4 w-4" /> Unattempted
                </span>
              ) : qr.isCorrect ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> +{qr.marksAwarded} Mark
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                  <XCircle className="h-4 w-4" /> Wrong
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {qr.options.map((opt, oIdx) => {
                const isCorrect = oIdx === qr.correctOptionIndex;
                const isSelected = oIdx === qr.selectedOptionIndex;
                let cls = 'border-slate-200 bg-slate-50 text-slate-700';
                if (isCorrect) cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-medium';
                else if (isSelected && !isCorrect) cls = 'border-rose-400 bg-rose-50 text-rose-800';
                return (
                  <div key={oIdx} className={`rounded-xl border px-3.5 py-2 text-sm ${cls}`}>
                    <span className="font-bold">{String.fromCharCode(65 + oIdx)}.</span> {opt}
                    {isCorrect ? ' (Correct Answer)' : isSelected ? ' (Your Answer)' : ''}
                  </div>
                );
              })}
            </div>
            {qr.explanation && (
              <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                <strong>Explanation:</strong> {qr.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
