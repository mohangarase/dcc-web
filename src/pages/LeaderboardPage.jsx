import { useEffect, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { useParams } from 'react-router-dom';
import { Trophy, Medal } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function LeaderboardPage() {
  const { quizId } = useParams();
  const [entries, setEntries] = useState([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (quizId) {
      studentApi
        .getQuizLeaderboard(quizId)
        .then((res) => {
          setQuizTitle(res.quiz?.title || 'Quiz Leaderboard');
          setEntries(res.leaderboard || []);
        })
        .finally(() => setLoading(false));
    } else {
      studentApi
        .getGlobalLeaderboard()
        .then((data) => {
          setQuizTitle('Overall Student Leaderboard');
          setEntries(data || []);
        })
        .finally(() => setLoading(false));
    }
  }, [quizId]);

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex items-center gap-4 border-b border-slate-200/80 pb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md">
          <Trophy className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Rankings</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {quizTitle || 'Leaderboard'}
          </h2>
          <p className="text-sm text-slate-500">
            Top-performing students at Dhakshita Computer Center.
          </p>
        </div>
      </div>

      {entries.length >= 3 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {entries.slice(0, 3).map((e) => (
            <div
              key={e.studentId || e.rank}
              className="animate-scale-pop rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Medal className="h-6 w-6" />
              </div>
              <p className="mt-2 text-xs font-bold uppercase text-amber-600">Rank #{e.rank}</p>
              <p className="mt-1 text-base font-extrabold text-slate-900">{e.studentName}</p>
              <p className="mt-1 text-xl font-black text-brand-600">
                {quizId ? `${e.percentage}%` : `${e.averagePercentage}%`}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <GradientLoader message="Loading rankings..." />
        ) : entries.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No scores recorded yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Rank</th>
                <th className="px-6 py-3.5">Student</th>
                <th className="px-6 py-3.5">{quizId ? 'Marks' : 'Total Marks'}</th>
                <th className="px-6 py-3.5">{quizId ? 'Percentage' : 'Avg %'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((e) => (
                <tr key={e.studentId || e.rank} className={e.isCurrentUser ? 'bg-indigo-50/70' : 'hover:bg-slate-50'}>
                  <td className="px-6 py-3.5 font-extrabold text-slate-900">#{e.rank}</td>
                  <td className="px-6 py-3.5 font-semibold text-slate-900">
                    {e.studentName}{' '}
                    {e.isCurrentUser && <span className="text-xs font-bold text-brand-600">(You)</span>}
                  </td>
                  <td className="px-6 py-3.5">
                    {quizId ? `${e.obtainedMarks}/${e.totalMarks}` : e.totalObtainedMarks}
                  </td>
                  <td className="px-6 py-3.5 font-bold text-brand-600">
                    {quizId ? `${e.percentage}%` : `${e.averagePercentage}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
