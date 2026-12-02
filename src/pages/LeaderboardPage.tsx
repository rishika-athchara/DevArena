import React, { useState } from 'react';
import {
  Crown,
  Flame,
  Search,
  Trophy,
} from 'lucide-react';

interface LeaderboardUser {
  rank: number;
  name: string;
  username: string;
  rating: number;
  tier: string;
  tierColor: string;
  solved: number;
  accuracy: number;
  college: string;
  country: string;
  streak: number;
}

const LEADERBOARD_DATA: LeaderboardUser[] = [
  {
    rank: 1,
    name: 'Karthik Varma',
    username: 'karthik_legend',
    rating: 2480,
    tier: 'Grandmaster',
    tierColor: 'text-rose-400 bg-rose-950/70 border-rose-500/50',
    solved: 512,
    accuracy: 94.2,
    college: 'IIT Madras',
    country: 'India',
    streak: 84,
  },
  {
    rank: 2,
    name: 'Alex Chen',
    username: 'chen_dp',
    rating: 2390,
    tier: 'International Master',
    tierColor: 'text-amber-400 bg-amber-950/70 border-amber-500/50',
    solved: 486,
    accuracy: 91.8,
    college: 'NUS Singapore',
    country: 'Singapore',
    streak: 62,
  },
  {
    rank: 3,
    name: 'Rohan Deshmukh',
    username: 'rohan_opt',
    rating: 2310,
    tier: 'Master',
    tierColor: 'text-purple-400 bg-purple-950/70 border-purple-500/50',
    solved: 440,
    accuracy: 89.5,
    college: 'IIT Bombay',
    country: 'India',
    streak: 49,
  },
  {
    rank: 4,
    name: 'Sneha Patel',
    username: 'sneha_code',
    rating: 2240,
    tier: 'Master',
    tierColor: 'text-purple-400 bg-purple-950/70 border-purple-500/50',
    solved: 418,
    accuracy: 88.0,
    college: 'BITS Pilani',
    country: 'India',
    streak: 35,
  },
  {
    rank: 5,
    name: 'Michael Zhang',
    username: 'mz_algo',
    rating: 2195,
    tier: 'Candidate Master',
    tierColor: 'text-blue-400 bg-blue-950/70 border-blue-500/50',
    solved: 395,
    accuracy: 86.4,
    college: 'Stanford University',
    country: 'USA',
    streak: 28,
  },
  {
    rank: 12,
    name: 'Rishika Reddy',
    username: '2500030667-rishika',
    rating: 1720,
    tier: 'Expert',
    tierColor: 'text-[#FF8C32] bg-[#FF8C32]/20 border-[#FF8C32]/40',
    solved: 42,
    accuracy: 84.5,
    college: 'K L University',
    country: 'India',
    streak: 7,
  },
];

export const LeaderboardPage: React.FC = () => {
  const [timeFilter, setTimeFilter] = useState<'WEEKLY' | 'MONTHLY' | 'ALL_TIME'>('WEEKLY');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = LEADERBOARD_DATA.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.college.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Header Hero */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#414141]">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider mb-2">
              <Trophy className="w-3.5 h-3.5" />
              Global Competitive Rankings
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              DevArena Global Leaderboard
            </h1>
            <p className="text-xs sm:text-sm text-[#B8B8B8]">
              Live Elo rating standing calculated from official timed weekly coding contests and verified submissions.
            </p>
          </div>

          {/* Timeframe Filter Buttons */}
          <div className="flex items-center gap-1.5 bg-[#252525] p-1.5 rounded-xl border border-[#414141]">
            <button
              onClick={() => setTimeFilter('WEEKLY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                timeFilter === 'WEEKLY'
                  ? 'bg-[#FF8C32] text-black shadow-xs'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              Weekly Sprint
            </button>
            <button
              onClick={() => setTimeFilter('MONTHLY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                timeFilter === 'MONTHLY'
                  ? 'bg-[#FF8C32] text-black shadow-xs'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              Monthly Season
            </button>
            <button
              onClick={() => setTimeFilter('ALL_TIME')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                timeFilter === 'ALL_TIME'
                  ? 'bg-[#FF8C32] text-black shadow-xs'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              All-Time Hall of Fame
            </button>
          </div>
        </div>

        {/* Podium Top 3 Cards */}
        <div className="grid md:grid-cols-3 gap-4 pt-2">
          {/* Rank 2 */}
          <div className="p-5 rounded-2xl bg-[#252525] border border-[#414141] flex flex-col items-center text-center relative order-2 md:order-1">
            <span className="w-8 h-8 rounded-full bg-slate-400 text-black font-black text-sm flex items-center justify-center mb-3 shadow-md">
              2
            </span>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center font-bold text-lg mb-2">
              A
            </div>
            <div className="font-extrabold text-white text-base">Alex Chen</div>
            <div className="text-xs text-[#B8B8B8]">@chen_dp • {LEADERBOARD_DATA[1].college}</div>
            <div className="mt-3 px-3 py-1 rounded-full text-xs font-bold bg-amber-950/70 text-amber-400 border border-amber-500/40">
              Rating: 2,390
            </div>
          </div>

          {/* Rank 1 (Gold) */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-[#252525] to-[#303030] border-2 border-[#FF8C32] flex flex-col items-center text-center relative order-1 md:order-2 shadow-xl shadow-orange-500/10 -mt-2">
            <Crown className="w-6 h-6 text-[#FF8C32] mb-1 animate-bounce" />
            <span className="w-9 h-9 rounded-full bg-[#FF8C32] text-black font-black text-sm flex items-center justify-center mb-3 shadow-lg">
              1
            </span>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF8C32] to-[#FF6B00] text-black flex items-center justify-center font-black text-xl mb-2">
              K
            </div>
            <div className="font-black text-white text-lg">Karthik Varma</div>
            <div className="text-xs text-[#B8B8B8]">@karthik_legend • {LEADERBOARD_DATA[0].college}</div>
            <div className="mt-3 px-3.5 py-1 rounded-full text-xs font-black bg-[#FF8C32] text-black">
              Grandmaster (2,480)
            </div>
          </div>

          {/* Rank 3 */}
          <div className="p-5 rounded-2xl bg-[#252525] border border-[#414141] flex flex-col items-center text-center relative order-3">
            <span className="w-8 h-8 rounded-full bg-amber-700 text-white font-black text-sm flex items-center justify-center mb-3 shadow-md">
              3
            </span>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-700 to-amber-900 flex items-center justify-center font-bold text-lg mb-2">
              R
            </div>
            <div className="font-extrabold text-white text-base">Rohan Deshmukh</div>
            <div className="text-xs text-[#B8B8B8]">@rohan_opt • {LEADERBOARD_DATA[2].college}</div>
            <div className="mt-3 px-3 py-1 rounded-full text-xs font-bold bg-purple-950/70 text-purple-400 border border-purple-500/40">
              Rating: 2,310
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#B8B8B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search coder or university..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#252525] border border-[#414141] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
          />
        </div>

        {/* Full Rankings Table */}
        <div className="rounded-2xl border border-[#414141] bg-[#252525] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1E1E1E] text-[#B8B8B8] border-b border-[#414141] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Rating & Tier</th>
                  <th className="py-3 px-4">Solved</th>
                  <th className="py-3 px-4">Accuracy</th>
                  <th className="py-3 px-4">Institution</th>
                  <th className="py-3 px-4 text-right">Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#414141]">
                {filteredUsers.map((u) => {
                  const isCurrent = u.username.includes('2500030667');
                  return (
                    <tr
                      key={u.username}
                      className={`transition ${
                        isCurrent
                          ? 'bg-[#FF8C32]/10 border-l-4 border-[#FF8C32]'
                          : 'hover:bg-[#303030]/50'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-black text-sm">
                        {u.rank <= 3 ? (
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-black text-xs ${
                              u.rank === 1
                                ? 'bg-[#FF8C32] text-black'
                                : u.rank === 2
                                ? 'bg-slate-400 text-black'
                                : 'bg-amber-700 text-white'
                            }`}
                          >
                            {u.rank}
                          </span>
                        ) : (
                          <span className="text-[#B8B8B8]">#{u.rank}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          {u.name}
                          {isCurrent && (
                            <span className="px-1.5 py-0.2 rounded bg-[#FF8C32] text-black text-[9px] font-black uppercase">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-[#B8B8B8]">@{u.username}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{u.rating}</div>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-semibold border ${u.tierColor}`}
                        >
                          {u.tier}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white">{u.solved}</td>
                      <td className="py-3.5 px-4 font-mono text-emerald-400">{u.accuracy}%</td>
                      <td className="py-3.5 px-4 text-[#B8B8B8]">{u.college}</td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center gap-1 font-bold text-[#FF8C32]">
                          <Flame className="w-3.5 h-3.5" />
                          {u.streak}d
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
