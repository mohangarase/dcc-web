import { useEffect, useRef, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, Flag, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function QuizPlayPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quizInfo, setQuizInfo] = useState(null);
  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');

  const submittedRef = useRef(false);

  useEffect(() => {
    studentApi
      .getQuizById(quizId)
      .then((q) => {
        if (q.resultSummary?._id) {
          navigate(`/results/${q.resultSummary._id}`, { replace: true });
          return;
        }
        setQuizInfo(q);
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to load quiz'))
      .finally(() => setLoading(false));
  }, [quizId]);

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!submittedRef.current) {
            handleFinalSubmit(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [session]);

  async function handleStartQuiz() {
    setError('');
    setLoading(true);
    try {
      const data = await studentApi.startQuiz(quizId);
      if (data.expired && data.resultId) {
        navigate(`/results/${data.resultId}`, { replace: true });
        return;
      }
      const initialAnswers = {};
      const initialMarked = {};
      for (const a of data.savedAnswers || []) {
        if (a.selectedOptionIndex !== null && a.selectedOptionIndex !== undefined) {
          initialAnswers[a.questionId] = a.selectedOptionIndex;
        }
        if (a.markedForReview) initialMarked[a.questionId] = true;
      }
      setAnswers(initialAnswers);
      setMarked(initialMarked);
      setRemainingSeconds(data.remainingSeconds);
      setSession(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start quiz');
    } finally {
      setLoading(false);
    }
  }

  async function handleFinalSubmit(autoSubmitted = false) {
    if (submittedRef.current || !session) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const payload = {
        autoSubmitted,
        answers: session.questions.map((q) => ({
          questionId: q._id,
          selectedOptionIndex: answers[q._id] ?? null,
          markedForReview: Boolean(marked[q._id]),
        })),
      };
      const res = await studentApi.submitQuiz(quizId, payload);
      navigate(`/results/${res.data._id}`, { replace: true });
    } catch (err) {
      submittedRef.current = false;
      setSubmitting(false);
      setError(err.response?.data?.message || 'Submission failed');
    }
  }

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  if (loading) {
    return <GradientLoader size="lg" message="Loading quiz..." />;
  }

  if (error) {
    return <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>;
  }

  // Instructions Screen before starting
  if (!session && quizInfo) {
    return (
      <div className="animate-scale-pop mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
        <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
          {quizInfo.categoryId?.name}
        </span>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">{quizInfo.title}</h2>
        <p className="mt-2 text-sm text-slate-600">{quizInfo.description}</p>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-center text-sm">
          <div>
            <p className="text-xs text-slate-500">Questions</p>
            <p className="font-bold text-slate-900">{quizInfo.totalQuestions}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Marks / Pass</p>
            <p className="font-bold text-slate-900">
              {quizInfo.totalMarks} / {quizInfo.passingMarks}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Duration</p>
            <p className="font-bold text-slate-900">{quizInfo.durationMinutes} mins</p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Instructions:</p>
          <p className="mt-1 text-xs leading-relaxed">{quizInfo.instructions}</p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => navigate('/quizzes')}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700"
          >
            Back
          </button>
          <button
            onClick={handleStartQuiz}
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Start Quiz Now
          </button>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const questions = session.questions;
  const q = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div>
          <p className="text-sm font-bold text-slate-900">{session.quiz.title}</p>
          <p className="text-xs text-slate-500">
            Question {currentIndex + 1} of {questions.length} • Answered: {answeredCount}/{questions.length}
          </p>
        </div>
        <div
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold ${
            remainingSeconds <= 60 ? 'bg-rose-100 text-rose-700' : 'bg-indigo-50 text-brand-700'
          }`}
        >
          <Clock className="h-4 w-4" />
          {formatTimer(remainingSeconds)}
        </div>
      </div>

      {/* Question palette */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4">
        {questions.map((item, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answers[item._id] !== undefined;
          const isMarked = marked[item._id];
          let cls = 'border-slate-200 bg-slate-50 text-slate-700';
          if (isMarked) cls = 'border-amber-400 bg-amber-100 text-amber-900';
          else if (isAnswered) cls = 'border-emerald-400 bg-emerald-100 text-emerald-900';
          if (isCurrent) cls += ' ring-2 ring-brand-600';
          return (
            <button
              key={item._id}
              onClick={() => setCurrentIndex(idx)}
              className={`h-9 w-9 rounded-lg border text-xs font-bold ${cls}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-brand-600">
            Question {currentIndex + 1} ({q.marks} mark)
          </span>
          <button
            onClick={() => setMarked({ ...marked, [q._id]: !marked[q._id] })}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
              marked[q._id] ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Flag className="h-3.5 w-3.5" /> {marked[q._id] ? 'Marked for Review' : 'Mark for Review'}
          </button>
        </div>

        <h3 className="mt-3 text-lg font-semibold text-slate-900">{q.questionText}</h3>

        <div className="mt-5 space-y-3">
          {q.options.map((opt, oIdx) => {
            const selected = answers[q._id] === oIdx;
            return (
              <button
                key={oIdx}
                onClick={() => setAnswers({ ...answers, [q._id]: oIdx })}
                className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition ${
                  selected
                    ? 'border-brand-600 bg-indigo-50 font-medium text-brand-900'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    selected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {String.fromCharCode(65 + oIdx)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => i - 1)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>

          <div className="flex gap-2">
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
            <button
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Send className="h-4 w-4" /> Submit Quiz
            </button>
          </div>
        </div>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Submit Quiz?</h3>
            <p className="mt-2 text-sm text-slate-600">
              You have answered <strong>{answeredCount}</strong> out of <strong>{questions.length}</strong>{' '}
              questions. Once submitted, answers cannot be changed.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Review Answers
              </button>
              <button
                disabled={submitting}
                onClick={() => handleFinalSubmit(false)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
