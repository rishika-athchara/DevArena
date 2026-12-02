import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Verdict } from '../types';
import { EmptyState, Pagination, VerdictBadge } from '../components/UI';

export const SubmissionsPage: React.FC = () => {
  const { submissions } = useApp();
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<'All' | Verdict>('All');
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const filtered = useMemo(
    () =>
      submissions.filter((s) => {
        const matchesSearch =
          s.problemTitle.toLowerCase().includes(search.toLowerCase()) ||
          s.language.toLowerCase().includes(search.toLowerCase());
        const matchesVerdict = verdictFilter === 'All' || s.verdict === verdictFilter;
        return matchesSearch && matchesVerdict;
      }),
    [submissions, search, verdictFilter]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Submissions History
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Track all your problem submissions, verdicts, runtime, and memory usage.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by problem or language..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Accepted', 'Wrong Answer', 'Compilation Error'] as const).map((v) => (
            <button
              key={v}
              onClick={() => {
                setVerdictFilter(v);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                verdictFilter === v
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title="No submissions found"
          description="Solve a problem in the coding workspace or adjust your verdict filter."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Problem Name</th>
                  <th className="py-3.5 px-5">Language</th>
                  <th className="py-3.5 px-5 hidden md:table-cell">Submission Time</th>
                  <th className="py-3.5 px-5">Verdict</th>
                  <th className="py-3.5 px-5">Runtime</th>
                  <th className="py-3.5 px-5 hidden sm:table-cell text-right">Memory Usage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {paginated.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white">
                      <Link
                        to={`/workspace/${sub.problemId}`}
                        className="hover:text-blue-600 transition"
                      >
                        {sub.problemTitle}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs uppercase text-slate-600 dark:text-slate-300">
                      {sub.language}
                    </td>
                    <td className="py-3.5 px-5 hidden md:table-cell text-xs text-slate-500">
                      {sub.submittedAt}
                    </td>
                    <td className="py-3.5 px-5">
                      <VerdictBadge verdict={sub.verdict} />
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {sub.runtime}
                    </td>
                    <td className="py-3.5 px-5 hidden sm:table-cell text-right font-mono text-xs text-slate-500">
                      {sub.memory}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filtered.length}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={(n) => {
              setItemsPerPage(n);
              setPage(1);
            }}
          />
        </div>
      )}
    </div>
  );
};
