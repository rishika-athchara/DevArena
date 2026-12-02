import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  Info,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { MOCK_CONTESTS, MOCK_LEADERBOARD } from '../data/mockData';
import { MOCK_PROBLEMS } from '../data/problemsData';
import { useApp } from '../context/AppContext';
import { VerdictBadge } from '../components/UI';
import { enterBrowserFullscreen } from '../utils/fullscreen';

export const ContestDetailsPage: React.FC = () => {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const { submissions } = useApp();

  const contest =
    MOCK_CONTESTS.find((c) => c.id === contestId) || MOCK_CONTESTS[3];

  const [activeTab, setActiveTab] = useState<'overview' | 'questions' | 'submissions' | 'rank'>(
    'questions'
  );
  const [questionSearch, setQuestionSearch] = useState('');
  const [sortBy, setSortBy] = useState<'number' | 'score' | 'difficulty'>('number');
  const [sortAsc, setSortAsc] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(
    contest.status === 'Live' ? 5124 : contest.status === 'Upcoming' ? 86400 : 0
  );

  useEffect(() => {
    if (contest.status === 'Ended') return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [contest.status]);

  const formatCountdown = (total: number) => {
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
      secs
    ).padStart(2, '0')}`;
  };

  const contestProblems = useMemo(() => {
    const base = MOCK_PROBLEMS.filter(
      (p) =>
        contest.problemIds.includes(p.id) &&
        p.title.toLowerCase().includes(questionSearch.toLowerCase())
    );
    const diffOrder = { Easy: 1, Medium: 2, Hard: 3 };
    return [...base].sort((a, b) => {
      const mul = sortAsc ? 1 : -1;
      if (sortBy === 'score') return (a.score - b.score) * mul;
      if (sortBy === 'difficulty')
        return (diffOrder[a.difficulty] - diffOrder[b.difficulty]) * mul;
      return ((a.number || 0) - (b.number || 0)) * mul;
    });
  }, [contest.problemIds, questionSearch, sortBy, sortAsc]);

  const contestSubmissions = useMemo(
    () =>
      submissions.filter(
        (s) => s.contestId === contest.id || contest.problemIds.includes(s.problemId)
      ),
    [submissions, contest.id, contest.problemIds]
  );

  const getProblemStatus = (problemId: string): 'solved' | 'attempted' | 'unattempted' => {
    const subs = submissions.filter((s) => s.problemId === problemId);
    if (subs.some((s) => s.verdict === 'Accepted')) return 'solved';
    if (subs.length > 0) return 'attempted';
    return 'unattempted';
  };

  const handleSort = (col: 'number' | 'score' | 'difficulty') => {
    if (sortBy === col) {
      setSortAsc((a) => !a);
    } else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  const progressPct =
    contest.status === 'Ended' ? 100 : contest.status === 'Upcoming' ? 0 : 62;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-4">
      <div className="flex items-center justify-between">
        <Link
          to="/compete"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Contests
        </Link>
      </div>

      {/* Centered Contest Header Card (matching screenshot) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-7 shadow-xs text-center space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          [KLU-Y25-BOOTCAMP] {contest.name}
        </h1>

        <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <p>
            Starting time : {new Date(contest.startTime).toString().slice(0, 24)} GMT+0530
          </p>
          <p>
            Ending time : {new Date(contest.endTime).toString().slice(0, 24)} GMT+0530
          </p>
        </div>

        {/* Full-width Emerald Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <p
          className={`text-sm font-bold ${
            contest.status === 'Ended'
              ? 'text-orange-500'
              : contest.status === 'Live'
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-blue-600 dark:text-blue-400'
          }`}
        >
          {contest.status === 'Ended'
            ? 'This contest has already ended!'
            : contest.status === 'Live'
            ? `Contest is Live! Time Remaining: ${formatCountdown(secondsLeft)}`
            : `Contest starts in ${formatCountdown(secondsLeft)}`}
        </p>
      </div>

      {/* Floating Pill Tab Bar (matching screenshot) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-xs grid grid-cols-4 gap-1">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'questions', label: 'Questions' },
            { id: 'submissions', label: 'Submissions' },
            { id: 'rank', label: 'Rank' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600" />
              About This Contest
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {contest.description}
            </p>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white pt-2">
              Contest Rules
            </h3>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              {contest.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-blue-600" />
                Instructions
              </h2>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {contest.instructions.map((ins, i) => (
                  <li key={i}>{ins}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-5 space-y-2">
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Important Notices
              </h3>
              {contest.notices.map((n, i) => (
                <p key={i} className="text-xs text-amber-800 dark:text-amber-200">
                  {n}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'questions' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search problems"
              value={questionSearch}
              onChange={(e) => setQuestionSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Questions Table matching screenshot */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <th className="py-3 px-4 w-20">
                    <button
                      onClick={() => handleSort('number')}
                      className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-600"
                    >
                      No.
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">
                    <button
                      onClick={() => handleSort('score')}
                      className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-600"
                    >
                      Score
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </th>
                  <th className="py-3 px-4">Submissions</th>
                  <th className="py-3 px-4">
                    <button
                      onClick={() => handleSort('difficulty')}
                      className="inline-flex items-center gap-1 cursor-pointer hover:text-blue-600"
                    >
                      Difficulty
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {contestProblems.map((prob, idx) => {
                  const status = getProblemStatus(prob.id);
                  const acceptedEst = Math.round(
                    (prob.submissionsCount * prob.acceptanceRate) / 100
                  );
                  const diffPill =
                    prob.difficulty === 'Easy'
                      ? prob.score <= 100
                        ? {
                            label: 'CAKEWALK',
                            cls: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300',
                          }
                        : {
                            label: 'EASY',
                            cls: 'bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300',
                          }
                      : prob.difficulty === 'Medium'
                      ? {
                          label: 'MEDIUM',
                          cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
                        }
                      : {
                          label: 'HARD',
                          cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
                        };

                  return (
                    <tr
                      key={prob.id}
                      onClick={() => {
                        void enterBrowserFullscreen();
                        navigate(`/workspace/${prob.id}`);
                      }}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer transition"
                    >
                      <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {status === 'solved' ? (
                            <span
                              className="w-3.5 h-3.5 rounded-full bg-emerald-600 shrink-0"
                              title="Solved"
                            />
                          ) : status === 'attempted' ? (
                            <span
                              className="w-3.5 h-3.5 rounded-full bg-amber-500 shrink-0"
                              title="Attempted"
                            />
                          ) : (
                            <span
                              className="w-3.5 h-3.5 rounded-full border-2 border-slate-700 dark:border-slate-400 shrink-0"
                              title="Not attempted"
                            />
                          )}
                          <span className="font-medium text-slate-900 dark:text-white underline decoration-slate-400 underline-offset-4 hover:text-blue-600">
                            {prob.title}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {prob.score}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 underline decoration-slate-300 underline-offset-2">
                        {acceptedEst}/{prob.submissionsCount}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide ${diffPill.cls}`}
                        >
                          {diffPill.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'submissions' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Problem</th>
                  <th className="py-3.5 px-5">Language</th>
                  <th className="py-3.5 px-5">Verdict</th>
                  <th className="py-3.5 px-5">Execution Time</th>
                  <th className="py-3.5 px-5 text-right">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {contestSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white">
                      <Link
                        to={`/workspace/${sub.problemId}`}
                        className="hover:text-blue-600"
                      >
                        {sub.problemTitle}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5 uppercase font-mono text-xs text-slate-600 dark:text-slate-300">
                      {sub.language}
                    </td>
                    <td className="py-3.5 px-5">
                      <VerdictBadge verdict={sub.verdict} />
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {sub.runtime}
                    </td>
                    <td className="py-3.5 px-5 text-right text-xs text-slate-500">
                      {sub.submittedAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'rank' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Rank</th>
                  <th className="py-3.5 px-5">Username</th>
                  <th className="py-3.5 px-5">Score</th>
                  <th className="py-3.5 px-5">Solved Problems</th>
                  <th className="py-3.5 px-5 text-right">Finish Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {MOCK_LEADERBOARD.map((row) => (
                  <tr
                    key={row.studentId}
                    className={
                      row.studentId === '2500030667'
                        ? 'bg-blue-50/70 dark:bg-blue-950/30 font-medium'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                    }
                  >
                    <td className="py-3.5 px-5 font-bold">#{row.rank}</td>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {row.username}
                      </p>
                      <p className="text-xs text-slate-500">{row.name}</p>
                    </td>
                    <td className="py-3.5 px-5 font-bold text-emerald-600">{row.score}</td>
                    <td className="py-3.5 px-5 text-xs">
                      {row.solved} / {row.totalProblems}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono text-xs text-slate-500">
                      {row.finishTime}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
