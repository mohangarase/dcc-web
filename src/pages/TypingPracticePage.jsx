import { useEffect, useMemo, useRef, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import {
  Keyboard,
  Clock,
  RotateCcw,
  CheckCircle2,
  Zap,
  Target,
  AlertTriangle,
  Delete,
  Trophy,
} from 'lucide-react';
import { studentApi } from '../api/studentApi';

const DURATIONS = [5, 10, 15];

export function TypingPracticePage() {
  const [paragraphs, setParagraphs] = useState([]);
  const [history, setHistory] = useState([]);
  const [language, setLanguage] = useState('english');
  const [selectedId, setSelectedId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [loading, setLoading] = useState(true);

  // Live typing state
  const [typedText, setTypedText] = useState('');
  const [startedAt, setStartedAt] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(5 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [backspaceCount, setBackspaceCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [showSeparateBox, setShowSeparateBox] = useState(false);

  const inputRef = useRef(null);
  const activeCharRef = useRef(null);
  const submittedRef = useRef(false);
  const composingRef = useRef(false);
  const committedLenRef = useRef(0);

  const filteredParagraphs = useMemo(
    () => paragraphs.filter((p) => (p.language || 'english') === language),
    [paragraphs, language]
  );

  const selectedParagraph = useMemo(
    () => filteredParagraphs.find((p) => p._id === selectedId) || filteredParagraphs[0] || null,
    [filteredParagraphs, selectedId]
  );

  async function loadInitial() {
    setLoading(true);
    try {
      const [paraList, resultList] = await Promise.all([
        studentApi.getTypingParagraphs(),
        studentApi.getMyTypingResults(),
      ]);
      setParagraphs(paraList);
      setHistory(resultList);
      const firstMatch = paraList.find((p) => (p.language || 'english') === language) || paraList[0];
      if (firstMatch && !selectedId) {
        setSelectedId(firstMatch._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load typing paragraphs');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitial();
  }, []);

  function resetSession(newDuration = durationMinutes) {
    submittedRef.current = false;
    composingRef.current = false;
    committedLenRef.current = 0;
    setTypedText('');
    setStartedAt(null);
    setElapsedSeconds(0);
    setRemainingSeconds(newDuration * 60);
    setTotalMistakes(0);
    setCorrectKeystrokes(0);
    setBackspaceCount(0);
    setResult(null);
    setError('');
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  // Live timer once student presses first key
  useEffect(() => {
    if (!startedAt || result) return;

    const interval = setInterval(() => {
      const elapsed = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
      const totalAllowed = durationMinutes * 60;
      const left = Math.max(0, totalAllowed - elapsed);

      setElapsedSeconds(elapsed);
      setRemainingSeconds(left);

      if (left === 0 && !submittedRef.current) {
        clearInterval(interval);
        finishTest(false, totalAllowed);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [startedAt, durationMinutes, result, typedText, totalMistakes, correctKeystrokes, backspaceCount]);

  // Keep active character scrolled into view
  useEffect(() => {
    activeCharRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [typedText.length]);

  const targetText = selectedParagraph?.content || '';

  // Live stats calculation
  const liveMetrics = useMemo(() => {
    const minutes = Math.max(elapsedSeconds / 60, startedAt ? 1 / 60 : 0);
    const totalTyped = typedText.length;
    let currentCorrect = 0;
    let currentErrors = 0;

    for (let i = 0; i < totalTyped; i += 1) {
      if (typedText[i] === targetText[i]) currentCorrect += 1;
      else currentErrors += 1;
    }

    const grossWpm = minutes > 0 ? (totalTyped / 5) / minutes : 0;
    const netWpm = minutes > 0 ? Math.max(0, grossWpm - totalMistakes / minutes) : 0;
    const totalAttempts = correctKeystrokes + totalMistakes;
    const accuracy = totalAttempts > 0 ? (correctKeystrokes / totalAttempts) * 100 : 100;
    const progress = targetText.length > 0 ? Math.min(100, (totalTyped / targetText.length) * 100) : 0;

    return {
      grossWpm: grossWpm.toFixed(1),
      netWpm: netWpm.toFixed(1),
      accuracy: accuracy.toFixed(1),
      currentCorrect,
      currentErrors,
      progress: progress.toFixed(0),
    };
  }, [typedText, targetText, elapsedSeconds, startedAt, totalMistakes, correctKeystrokes]);

  async function finishTest(completedParagraph = false, forcedSeconds = null, overrides = null) {
    if (submittedRef.current || !selectedParagraph) return;
    submittedRef.current = true;
    setSubmitting(true);

    const finalTyped = overrides?.typed ?? typedText;
    const finalMistakes = overrides?.mistakes ?? totalMistakes;
    const finalCorrectKeystrokes = overrides?.correctKeystrokes ?? correctKeystrokes;
    const finalBackspaces = overrides?.backspaces ?? backspaceCount;

    const computedElapsed =
      forcedSeconds ??
      (startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 1);

    let uncorrectedErrors = 0;
    for (let i = 0; i < finalTyped.length; i += 1) {
      if (finalTyped[i] !== targetText[i]) uncorrectedErrors += 1;
    }

    try {
      const saved = await studentApi.submitTypingTest({
        paragraphId: selectedParagraph._id,
        paragraphTitle: selectedParagraph.title,
        durationMinutes,
        timeTakenSeconds: Math.min(computedElapsed, durationMinutes * 60),
        totalTypedChars: finalTyped.length,
        correctChars: finalCorrectKeystrokes,
        totalMistakes: finalMistakes,
        uncorrectedErrors,
        backspaceCount: finalBackspaces,
        completedParagraph,
      });
      setResult(saved);
      const updatedHistory = await studentApi.getMyTypingResults();
      setHistory(updatedHistory);
    } catch (err) {
      submittedRef.current = false;
      setError(err.response?.data?.message || 'Could not save typing test result');
    } finally {
      setSubmitting(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Backspace') {
      if (typedText.length > 0) {
        setBackspaceCount((b) => b + 1);
      }
    }
  }

  function commitTypedSlice(nextValue) {
    const prevCommitted = committedLenRef.current;
    let nextMistakes = totalMistakes;
    let nextCorrectKeystrokes = correctKeystrokes;

    if (nextValue.length > prevCommitted) {
      const addedPart = nextValue.slice(prevCommitted);
      for (let offset = 0; offset < addedPart.length; offset += 1) {
        const idx = prevCommitted + offset;
        if (idx < targetText.length) {
          if (addedPart[offset] === targetText[idx]) {
            nextCorrectKeystrokes += 1;
          } else {
            nextMistakes += 1;
          }
        }
      }
      setCorrectKeystrokes(nextCorrectKeystrokes);
      setTotalMistakes(nextMistakes);
    }

    const clamped = nextValue.slice(0, targetText.length);
    committedLenRef.current = clamped.length;
    setTypedText(clamped);

    if (clamped.length === targetText.length) {
      finishTest(true, null, {
        typed: clamped,
        mistakes: nextMistakes,
        correctKeystrokes: nextCorrectKeystrokes,
        backspaces: backspaceCount,
      });
    }
  }

  function handleInputChange(e) {
    if (result || submitting || !targetText) return;
    const nextValue = e.target.value;

    // Start timer automatically on first character
    if (!startedAt && nextValue.length > 0) {
      setStartedAt(Date.now());
      setElapsedSeconds(1);
    }

    if (composingRef.current || e.nativeEvent?.isComposing) {
      setTypedText(nextValue);
      return;
    }

    commitTypedSlice(nextValue);
  }

  function handleCompositionStart() {
    composingRef.current = true;
  }

  function handleCompositionEnd(e) {
    composingRef.current = false;
    if (result || submitting || !targetText) return;
    commitTypedSlice(e.target.value);
  }

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  if (loading) {
    return <GradientLoader size="lg" message="Loading typing practice panel..." />;
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-brand-600">
            <Keyboard className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Typing Practice Panel</h2>
            <p className="text-sm text-slate-500">
              Start typing the paragraph below — timer begins automatically on your first keystroke.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {[
              { id: 'english', label: 'English' },
              { id: 'hindi', label: 'Hindi (हिंदी)' },
            ].map((lang) => (
              <button
                key={lang.id}
                disabled={Boolean(startedAt && !result)}
                onClick={() => {
                  setLanguage(lang.id);
                  const first = paragraphs.find((p) => (p.language || 'english') === lang.id);
                  setSelectedId(first?._id || '');
                  resetSession(durationMinutes);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  language === lang.id
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 hover:bg-slate-50 disabled:opacity-50'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DURATIONS.map((mins) => (
              <button
                key={mins}
                disabled={Boolean(startedAt && !result)}
                onClick={() => {
                  setDurationMinutes(mins);
                  resetSession(mins);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  durationMinutes === mins
                    ? 'bg-brand-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50'
                }`}
              >
                {mins} Min
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Paragraph Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[260px]">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Paragraph:
          </label>
          <select
            disabled={Boolean(startedAt && !result)}
            value={selectedParagraph?._id || ''}
            onChange={(e) => {
              setSelectedId(e.target.value);
              resetSession(durationMinutes);
            }}
            className="flex-1 min-w-[240px] rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:opacity-60"
          >
            {filteredParagraphs.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.difficulty.toUpperCase()} • {p.wordCount} words)
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => resetSession(durationMinutes)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          {startedAt && !result && (
            <button
              disabled={submitting}
              onClick={() => finishTest(false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> {submitting ? 'Saving...' : 'Finish Test'}
            </button>
          )}
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Timer</span>
            <Clock className="h-3.5 w-3.5 text-brand-600" />
          </div>
          <p
            className={`mt-1 text-xl font-extrabold ${
              remainingSeconds <= 30 && startedAt ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            {formatTime(remainingSeconds)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Net WPM</span>
            <Zap className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-brand-600">{liveMetrics.netWpm}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Gross Speed</span>
            <Zap className="h-3.5 w-3.5 text-sky-500" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{liveMetrics.grossWpm}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Accuracy</span>
            <Target className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-emerald-600">{liveMetrics.accuracy}%</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Mistakes</span>
            <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-rose-600">{totalMistakes}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Backspace</span>
            <Delete className="h-3.5 w-3.5 text-slate-500" />
          </div>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{backspaceCount}</p>
        </div>
      </div>

      {/* Live Progress Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
          <span>
            Live Progress ({typedText.length} / {targetText.length} characters)
          </span>
          <span className="font-bold text-brand-600">{liveMetrics.progress}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-brand-600 transition-all duration-150"
            style={{ width: `${liveMetrics.progress}%` }}
          />
        </div>
      </div>

      {/* Typing Paragraph Box */}
      {selectedParagraph ? (
        <div
          onClick={() => inputRef.current?.focus()}
          className="relative cursor-text rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-sm focus-within:border-brand-600"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-700">
                {selectedParagraph.language === 'hindi' ? 'Hindi (हिंदी)' : 'English'}
              </span>
              <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                {selectedParagraph.category} • {selectedParagraph.difficulty.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSeparateBox((v) => !v);
                  setTimeout(() => inputRef.current?.focus(), 50);
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                {showSeparateBox ? 'Direct Mode' : 'Separate Typing Box'}
              </button>
              <span className="text-xs text-slate-400">
                {startedAt ? 'Typing active...' : 'Click here & start typing'}
              </span>
            </div>
          </div>

          {language === 'hindi' && (
            <div className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Hindi Typing Tip: Apne keyboard ko Hindi (Inscript / Mangal / Phonetic) par switch karein (Windows me <strong>Win + Space</strong>).
            </div>
          )}

          <div
            lang={language === 'hindi' ? 'hi' : 'en'}
            className={`max-h-64 overflow-y-auto rounded-xl bg-slate-50 p-5 leading-relaxed tracking-wide select-none ${
              language === 'hindi' ? 'font-sans text-xl' : 'font-mono text-lg'
            }`}
          >
            {targetText.split('').map((char, index) => {
              const isTyped = index < typedText.length;
              const isCurrent = index === typedText.length && !result;
              const isCorrect = isTyped && typedText[index] === char;

              let cls = 'text-slate-500';
              if (isTyped) {
                cls = isCorrect
                  ? 'text-emerald-600 bg-emerald-500/10 rounded-sm'
                  : 'text-rose-600 bg-rose-500/20 underline decoration-rose-500 rounded-sm';
              } else if (isCurrent) {
                cls = 'bg-brand-600 text-white rounded-sm animate-pulse';
              }

              return (
                <span key={index} ref={isCurrent ? activeCharRef : null} className={cls}>
                  {char}
                </span>
              );
            })}
          </div>

          {/* Seamless hidden input in Direct Mode, or spacious multi-line box in Separate Mode */}
          <textarea
            ref={inputRef}
            value={typedText}
            onKeyDown={handleKeyDown}
            onChange={handleInputChange}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            onPaste={(e) => e.preventDefault()}
            disabled={Boolean(result)}
            lang={language === 'hindi' ? 'hi' : 'en'}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Typing input area"
            className={
              showSeparateBox
                ? 'mt-3 h-32 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 font-mono text-sm leading-relaxed focus:border-brand-600 focus:outline-none'
                : 'absolute left-0 top-0 h-px w-px opacity-0 pointer-events-none'
            }
            placeholder="Click here and type the paragraph above..."
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No active typing paragraphs available. Ask DCC Admin to add paragraphs.
        </div>
      )}

      {/* Result Summary Card */}
      {result && (
        <div className="rounded-2xl border-2 border-emerald-400 bg-white p-6 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Typing Test Completed!</h3>
                <p className="text-xs text-slate-500">
                  {result.paragraphId?.title} • {result.durationMinutes} min mode • Time taken:{' '}
                  {Math.floor(result.timeTakenSeconds / 60)}m {result.timeTakenSeconds % 60}s
                </p>
              </div>
            </div>
            <button
              onClick={() => resetSession(durationMinutes)}
              className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Practice Again
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-6">
            <div className="rounded-xl bg-indigo-50 p-3 text-center">
              <p className="text-xs text-slate-500">Net WPM</p>
              <p className="text-xl font-extrabold text-brand-700">{result.netWpm}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-xs text-slate-500">Gross Speed</p>
              <p className="text-xl font-extrabold text-slate-900">{result.grossWpm}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-center">
              <p className="text-xs text-slate-500">Accuracy</p>
              <p className="text-xl font-extrabold text-emerald-700">{result.accuracy}%</p>
            </div>
            <div className="rounded-xl bg-rose-50 p-3 text-center">
              <p className="text-xs text-slate-500">Mistakes</p>
              <p className="text-xl font-extrabold text-rose-700">{result.totalMistakes}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-center">
              <p className="text-xs text-slate-500">Backspaces</p>
              <p className="text-xl font-extrabold text-amber-700">{result.backspaceCount}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-xs text-slate-500">Typed Chars</p>
              <p className="text-xl font-extrabold text-slate-900">{result.totalTypedChars}</p>
            </div>
          </div>
        </div>
      )}

      {/* Student Typing Result History */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-bold text-slate-900">My Typing Practice History</h3>
        </div>
        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No typing tests completed yet. Finish a practice test to see your WPM history!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Paragraph</th>
                  <th className="px-6 py-3">Language</th>
                  <th className="px-6 py-3">Mode</th>
                  <th className="px-6 py-3">Net WPM</th>
                  <th className="px-6 py-3">Gross</th>
                  <th className="px-6 py-3">Accuracy</th>
                  <th className="px-6 py-3">Mistakes</th>
                  <th className="px-6 py-3">Backspaces</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((h) => (
                  <tr key={h._id}>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {h.paragraphId?.title || 'Paragraph'}
                    </td>
                    <td className="px-6 py-3 uppercase text-xs font-semibold text-brand-600">
                      {h.paragraphId?.language || 'english'}
                    </td>
                    <td className="px-6 py-3">{h.durationMinutes} min</td>
                    <td className="px-6 py-3 font-bold text-brand-600">{h.netWpm} WPM</td>
                    <td className="px-6 py-3">{h.grossWpm} WPM</td>
                    <td className="px-6 py-3 font-semibold text-emerald-600">{h.accuracy}%</td>
                    <td className="px-6 py-3 text-rose-600">{h.totalMistakes}</td>
                    <td className="px-6 py-3">{h.backspaceCount}</td>
                    <td className="px-6 py-3 text-slate-500">
                      {new Date(h.submittedAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
