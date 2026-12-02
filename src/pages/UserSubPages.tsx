import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, CalendarCheck, Receipt, Trash2 } from 'lucide-react';
import { MOCK_ATTENDANCE } from '../data/mockData';
import { MOCK_PROBLEMS } from '../data/problemsData';
import { useApp } from '../context/AppContext';
import { DifficultyBadge, EmptyState } from '../components/UI';

export const BookmarksPage: React.FC = () => {
  const navigate = useNavigate();
  const { bookmarkedProblems, toggleBookmark } = useApp();
  const saved = MOCK_PROBLEMS.filter((p) => bookmarkedProblems.includes(p.id));

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Bookmark className="w-6 h-6 text-amber-500" />
          My Bookmarks
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Quickly revisit problems you saved for revision.
        </p>
      </div>

      {saved.length === 0 ? (
        <EmptyState
          title="No bookmarked problems yet"
          description="Click the bookmark icon on any problem to save it here."
          action={
            <button
              onClick={() => navigate('/problems')}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              Browse Problems
            </button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {saved.map((prob) => (
            <div
              key={prob.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <DifficultyBadge difficulty={prob.difficulty} />
                  <span className="text-xs text-slate-500">{prob.company}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {prob.number}. {prob.title}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => navigate(`/workspace/${prob.id}`)}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Open Workspace
                </button>
                <button
                  onClick={() => toggleBookmark(prob.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                  title="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const OrdersPage: React.FC = () => {
  const { orders } = useApp();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Receipt className="w-6 h-6 text-emerald-600" />
          My Orders
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Course enrollments and transaction receipts (Demo).
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Order ID</th>
                <th className="py-3.5 px-5">Course</th>
                <th className="py-3.5 px-5">Date</th>
                <th className="py-3.5 px-5">Payment</th>
                <th className="py-3.5 px-5">Amount</th>
                <th className="py-3.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {orders.map((ord: any) => (
                <tr key={ord.id}>
                  <td className="py-3.5 px-5 font-mono text-xs text-slate-500">{ord.id}</td>
                  <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white">
                    {ord.courseTitle}
                  </td>
                  <td className="py-3.5 px-5 text-xs text-slate-500">{ord.date}</td>
                  <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300">
                    {ord.paymentMethod}
                  </td>
                  <td className="py-3.5 px-5 font-semibold">₹{ord.amount}</td>
                  <td className="py-3.5 px-5 text-right">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {ord.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const AttendancePage: React.FC = () => {
  const presentCount = MOCK_ATTENDANCE.filter((a) => a.status !== 'Absent').length;
  const pct = Math.round((presentCount / MOCK_ATTENDANCE.length) * 100);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-indigo-600" />
            My Attendance
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            KLU Y25 Java Bootcamp live lab & workshop attendance log.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          Overall Attendance: {pct}% ({presentCount}/{MOCK_ATTENDANCE.length} sessions)
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Date</th>
                <th className="py-3.5 px-5">Session</th>
                <th className="py-3.5 px-5 hidden sm:table-cell">Duration</th>
                <th className="py-3.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {MOCK_ATTENDANCE.map((att) => (
                <tr key={att.id}>
                  <td className="py-3.5 px-5 text-xs text-slate-500">{att.date}</td>
                  <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-white">
                    {att.sessionTitle}
                  </td>
                  <td className="py-3.5 px-5 hidden sm:table-cell text-xs text-slate-500">
                    {att.duration}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        att.status === 'Present'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : att.status === 'Late'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {att.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
