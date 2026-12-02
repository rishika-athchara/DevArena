import React, { useMemo, useState } from 'react';
import { CheckCircle2, MessageSquare, Plus, Search, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/UI';

export const MyDoubtsPage: React.FC = () => {
  const { doubts, addDoubt, addDoubtReply } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'Resolved'>('All');
  const [showAskModal, setShowAskModal] = useState(false);

  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('Java Basics');
  const [relatedProblem, setRelatedProblem] = useState('');
  const [description, setDescription] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filtered = useMemo(
    () =>
      doubts.filter((d: any) => {
        const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
        const matchesSearch =
          d.title.toLowerCase().includes(search.toLowerCase()) ||
          d.description.toLowerCase().includes(search.toLowerCase()) ||
          (d.topic || '').toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
      }),
    [doubts, search, statusFilter]
  );

  const handleCreateDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addDoubt(title.trim(), description.trim(), topic, relatedProblem.trim() || undefined);
    setTitle('');
    setDescription('');
    setRelatedProblem('');
    setShowAskModal(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            My Doubts & Mentor Q&A
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Ask conceptual or debugging questions and review mentor explanations.
          </p>
        </div>

        <button
          onClick={() => setShowAskModal((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Ask a Question
        </button>
      </div>

      {showAskModal && (
        <form
          onSubmit={handleCreateDoubt}
          className="rounded-2xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Post a New Doubt
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Question Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Why am I getting TLE on Count Primes?"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                >
                  <option>Java Basics</option>
                  <option>Number Theory</option>
                  <option>Strings</option>
                  <option>Arrays</option>
                  <option>Searching and Sorting</option>
                  <option>Recursion</option>
                  <option>Data Structures</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Problem (Optional)
                </label>
                <input
                  value={relatedProblem}
                  onChange={(e) => setRelatedProblem(e.target.value)}
                  placeholder="e.g., Aggressive Cows"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what you tried and where you are stuck..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAskModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              Submit Question
            </button>
          </div>
        </form>
      )}

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search doubts by keyword or topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['All', 'Open', 'Resolved'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                statusFilter === s
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Doubt Threads */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No doubts found"
          description="Ask a new question or clear your search filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((doubt: any) => (
            <div
              key={doubt.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                      {doubt.topic}
                    </span>
                    {doubt.relatedProblem && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {doubt.relatedProblem}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{doubt.createdAt}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {doubt.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {doubt.description}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                    doubt.status === 'Resolved'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {doubt.status === 'Resolved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {doubt.status}
                </span>
              </div>

              {/* Replies */}
              {doubt.replies.length > 0 && (
                <div className="space-y-2.5 pl-4 border-l-2 border-slate-200 dark:border-slate-700">
                  {doubt.replies.map((rep: any) => (
                    <div
                      key={rep.id}
                      className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                          {rep.author}
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                            {rep.role}
                          </span>
                        </span>
                        <span className="text-slate-400">{rep.timestamp}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {rep.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add follow-up */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyDrafts[doubt.id] || ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [doubt.id]: e.target.value }))
                  }
                  placeholder="Add a follow-up comment..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
                <button
                  onClick={() => {
                    const msg = (replyDrafts[doubt.id] || '').trim();
                    if (!msg) return;
                    addDoubtReply(doubt.id, msg);
                    setReplyDrafts((prev) => ({ ...prev, [doubt.id]: '' }));
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
