import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpDown, Bookmark, CheckCircle2, Code2, Search } from 'lucide-react';
import { MOCK_PROBLEMS } from '../data/problemsData';
import { Difficulty } from '../types';
import { useApp } from '../context/AppContext';
import { DifficultyBadge, EmptyState, Pagination } from '../components/UI';
import { enterBrowserFullscreen } from '../utils/fullscreen';

export const ProblemsPage: React.FC = () => {
  const navigate = useNavigate();
  const { bookmarkedProblems, toggleBookmark, solvedProblemIds } = useApp();

  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [sortBy, setSortBy] = useState<'number' | 'score' | 'submissions'>('number');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const filtered = useMemo(() => {
    const list = MOCK_PROBLEMS.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        p.title.toLowerCase().includes(q) ||
        (p.company || '').toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchesDiff = difficulty === 'All' || p.difficulty === difficulty;
      const matchesBookmark = !onlyBookmarked || bookmarkedProblems.includes(p.id);
      return matchesSearch && matchesDiff && matchesBookmark;
    });

    return [...list].sort((a, b) => {
      const mul = sortAsc ? 1 : -1;
      if (sortBy === 'score') return (a.score - b.score) * mul;
      if (sortBy === 'submissions') return (a.submissionsCount - b.submissionsCount) * mul;
      return ((a.number || 0) - (b.number || 0)) * mul;
    });
  }, [search, difficulty, onlyBookmarked, bookmarkedProblems, sortBy, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  const handleSort = (col: 'number' | 'score' | 'submissions') => {
    if (sortBy === col) {
      setSortAsc((a) => !a);
    } else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1440px] mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#414141]">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider mb-2">
              <Code2 className="w-3.5 h-3.5" />
              Problem Repository
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              DevArena Problem Bank
            </h1>
            <p className="text-xs sm:text-sm text-[#B8B8B8] mt-0.5">
              Practice 30+ curated placement problems across top product companies with sub-second sandbox execution.
            </p>
          </div>
          <button
            onClick={() => {
              setOnlyBookmarked((b) => !b);
              setPage(1);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition cursor-pointer self-start ${
              onlyBookmarked
                ? 'border-[#FF8C32] bg-[#FF8C32]/20 text-[#FF8C32]'
                : 'border-[#414141] bg-[#252525] text-[#B8B8B8] hover:text-white'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${onlyBookmarked ? 'fill-[#FF8C32]' : ''}`} />
            Bookmarked ({bookmarkedProblems.length})
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#B8B8B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by problem name, company, or tag..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#414141] bg-[#252525] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#252525] p-1 rounded-xl border border-[#414141]">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => {
                  setDifficulty(diff);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  difficulty === diff
                    ? 'bg-[#FF8C32] text-black shadow-xs'
                    : 'text-[#B8B8B8] hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {paginated.length === 0 ? (
          <EmptyState
            title="No problems match your filters"
            description="Try resetting your difficulty filter or search query."
            action={
              <button
                onClick={() => {
                  setSearch('');
                  setDifficulty('All');
                  setOnlyBookmarked(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#FF8C32] text-black font-extrabold text-xs"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="rounded-2xl border border-[#414141] bg-[#252525] overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#414141] bg-[#1E1E1E] text-xs font-semibold uppercase tracking-wider text-[#B8B8B8]">
                    <th className="py-3.5 px-5">
                      <button
                        onClick={() => handleSort('number')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        #
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-5">Problem Name</th>
                    <th className="py-3.5 px-5 hidden sm:table-cell">Company</th>
                    <th className="py-3.5 px-5">
                      <button
                        onClick={() => handleSort('score')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        Score
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-5 hidden md:table-cell">
                      <button
                        onClick={() => handleSort('submissions')}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        Submissions
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-5">Difficulty</th>
                    <th className="py-3.5 px-5 text-right">Bookmark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#414141]">
                  {paginated.map((prob) => {
                    const isBookmarked = bookmarkedProblems.includes(prob.id);
                    const isSolved = solvedProblemIds.includes(prob.id);
                    return (
                      <tr
                        key={prob.id}
                        onClick={() => {
                          void enterBrowserFullscreen();
                          navigate(`/workspace/${prob.id}`);
                        }}
                        className="hover:bg-[#303030]/60 cursor-pointer transition"
                      >
                        <td className="py-3.5 px-5 font-mono text-xs text-[#B8B8B8] flex items-center gap-2">
                          {isSolved ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <span className="w-4 inline-block" />
                          )}
                          <span>{prob.number}</span>
                        </td>
                        <td className="py-3.5 px-5">
                          <p className="font-bold text-white hover:text-[#FF8C32] transition">
                            {prob.title}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {prob.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-[#1E1E1E] text-[#B8B8B8] border border-[#414141]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 hidden sm:table-cell text-[#B8B8B8] font-medium">
                          {prob.company}
                        </td>
                        <td className="py-3.5 px-5 font-bold text-[#FF8C32]">
                          {prob.score} pts
                        </td>
                        <td className="py-3.5 px-5 hidden md:table-cell text-[#B8B8B8]">
                          {prob.submissionsCount.toLocaleString()} ({prob.acceptanceRate}%)
                        </td>
                        <td className="py-3.5 px-5">
                          <DifficultyBadge difficulty={prob.difficulty} />
                        </td>
                        <td
                          className="py-3.5 px-5 text-right"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(prob.id);
                          }}
                        >
                          <button
                            className="p-1 rounded-lg text-[#B8B8B8] hover:text-[#FF8C32] transition cursor-pointer"
                            aria-label="Toggle bookmark"
                          >
                            <Bookmark
                              className={`w-4 h-4 ${
                                isBookmarked ? 'fill-[#FF8C32] text-[#FF8C32]' : ''
                              }`}
                            />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-[#414141] bg-[#1E1E1E] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#B8B8B8]">
              <div>
                Showing {(safePage - 1) * itemsPerPage + 1}–
                {Math.min(safePage * itemsPerPage, filtered.length)} of {filtered.length} problems
              </div>
              <Pagination
                page={safePage}
                totalPages={totalPages}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
