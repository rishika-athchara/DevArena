import React from 'react';
import {
  Award,
  CheckCircle2,
  Code2,
  ExternalLink,
  Flame,
  GraduationCap,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const { student, submissions } = useApp();

  const history = student.ratingHistory;
  const minR = Math.min(...history.map((h) => h.rating)) - 60;
  const maxR = Math.max(...history.map((h) => h.rating)) + 60;
  const width = 640;
  const height = 180;
  const padX = 36;
  const padY = 24;

  const points = history.map((h, i) => {
    const x = padX + (i / (history.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((h.rating - minR) / (maxR - minR)) * (height - padY * 2);
    return { x, y, ...h };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Profile Hero Header Card */}
        <div className="rounded-2xl border border-[#414141] bg-[#252525] p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF8C32] to-[#FF6B00] text-black flex items-center justify-center font-black text-2xl shadow-lg shadow-orange-500/20">
              {student.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-white">{student.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#FF8C32]/20 text-[#FF8C32] border border-[#FF8C32]/30">
                  {student.studentId}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1E1E1E] text-[#B8B8B8] border border-[#414141]">
                  @{student.username}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#B8B8B8] mt-1.5 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#FF8C32]" />
                {student.college} • {student.branch} (Class of 2026)
              </p>
              <p className="text-xs text-[#B8B8B8] mt-0.5">
                Target: Software Development Engineer (SDE-1) • Primary Language: Java 17
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-center px-4 py-2.5 rounded-xl bg-[#1E1E1E] border border-[#414141]">
              <p className="text-[11px] text-[#B8B8B8] uppercase tracking-wider font-semibold">Global Rank</p>
              <p className="text-xl font-black text-white">#{student.rank}</p>
            </div>
            <div className="text-center px-4 py-2.5 rounded-xl bg-[#FF8C32]/10 border border-[#FF8C32]/40">
              <p className="text-[11px] text-[#FF8C32] uppercase tracking-wider font-semibold">Contest Rating</p>
              <p className="text-xl font-black text-[#FF8C32]">{student.rating}</p>
            </div>
          </div>
        </div>

        {/* Statistics Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-2xl bg-[#252525] border border-[#414141]">
            <Code2 className="w-5 h-5 text-[#FF8C32] mb-2" />
            <p className="text-2xl font-black text-white">{student.problemsSolved}</p>
            <p className="text-xs text-[#B8B8B8]">Problems Solved</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#252525] border border-[#414141]">
            <Target className="w-5 h-5 text-emerald-400 mb-2" />
            <p className="text-2xl font-black text-white">{student.accuracy}%</p>
            <p className="text-xs text-[#B8B8B8]">Acceptance Rate</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#252525] border border-[#414141]">
            <Flame className="w-5 h-5 text-[#FF8C32] mb-2" />
            <p className="text-2xl font-black text-white">{student.currentStreak} Days</p>
            <p className="text-xs text-[#B8B8B8]">Daily Active Streak</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#252525] border border-[#414141]">
            <Award className="w-5 h-5 text-purple-400 mb-2" />
            <p className="text-2xl font-black text-white">{student.longestStreak} Days</p>
            <p className="text-xs text-[#B8B8B8]">Longest Streak</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#252525] border border-[#414141] col-span-2 lg:col-span-1">
            <Trophy className="w-5 h-5 text-amber-400 mb-2" />
            <p className="text-2xl font-black text-white">{student.contestsParticipated}</p>
            <p className="text-xs text-[#B8B8B8]">Contests Contended</p>
          </div>
        </div>

        {/* Rating History Graph & Activity */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-[#414141] bg-[#252525] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#FF8C32]" />
                  Contest Performance Rating
                </h2>
                <p className="text-xs text-[#B8B8B8]">
                  Peak Rating: <strong className="text-white">{student.maxRating}</strong>
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-950/70 text-emerald-400 border border-emerald-500/30">
                +322 pts (Top 5%)
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[420px] h-44">
                <defs>
                  <linearGradient id="ratingFillOrange" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF8C32" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#FF8C32" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <polygon
                  points={`${points[0].x},${height - padY} ${polylinePoints} ${
                    points[points.length - 1].x
                  },${height - padY}`}
                  fill="url(#ratingFillOrange)"
                />
                <polyline
                  fill="none"
                  stroke="#FF8C32"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
                {points.map((p) => (
                  <g key={p.date}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4.5"
                      className="fill-[#1E1E1E] stroke-[#FF8C32]"
                      strokeWidth="2.5"
                    />
                    <text
                      x={p.x}
                      y={height - 4}
                      textAnchor="middle"
                      className="fill-[#B8B8B8] text-[10px]"
                    >
                      {p.date}
                    </text>
                    <text
                      x={p.x}
                      y={p.y - 10}
                      textAnchor="middle"
                      className="fill-white text-[10px] font-semibold"
                    >
                      {p.rating}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Recent Submissions & Bookmarks */}
          <div className="lg:col-span-5 rounded-2xl border border-[#414141] bg-[#252525] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Recent Verified Submissions
              </h2>
              <Link to="/submissions" className="text-xs text-[#FF8C32] hover:underline flex items-center gap-1">
                View all ({submissions.length})
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-2 text-xs">
              {submissions.slice(0, 5).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#1E1E1E] border border-[#414141]"
                >
                  <div>
                    <div className="font-bold text-white">{sub.problemTitle}</div>
                    <div className="text-[10px] text-[#B8B8B8]">{sub.language} • {sub.submittedAt || 'Recent'}</div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                        sub.verdict === 'Accepted'
                          ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-500/30'
                          : 'bg-red-950/70 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {sub.verdict}
                    </span>
                    <div className="text-[10px] text-[#B8B8B8] mt-0.5">{sub.runtime}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
