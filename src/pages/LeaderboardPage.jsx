import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Trophy } from 'lucide-react';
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
          setQuizTitle('Overall DCC Student Leaderboard');
          setEntries(data || []);
        })
        .finally(() => setLoading(false));
    }
  }, [quizId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-amber-100 p-2.5 text-amber-600">
          <Trophy className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{quizTitle || 'Leaderboard'}</h2>
          <p className="text-sm text-slate-500">Top-performing DCC students ranked by score.</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading rankings...</div>
        ) : entries.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No scores recorded yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Rank</th>
                <th className="px-6 py-3">Student</th>
                <th className="px-6 py-3">{quizId ? 'Marks' : 'Total Marks'}</th>
                <th className="px-6 py-3">{quizId ? 'Percentage' : 'Avg %'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((e) => (
                <tr key={e.studentId || e.rank} className={e.isCurrentUser ? 'bg-indigo-50/70' : ''}>
                  <td className="px-6 py-3.5 font-bold text-slate-900">#{e.rank}</td>
                  <td className="px-6 py-3.5 font-medium text-slate-900">
                    {e.studentName} {e.isCurrentUser && <span className="text-xs text-brand-600">(You)</span>}
                  </td>
                  <td className="px-6 py-3.5">
                    {quizId ? `${e.obtainedMarks}/${e.totalMarks}` : e.totalObtainedMarks}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-brand-700">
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
