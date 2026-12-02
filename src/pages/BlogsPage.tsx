import React, { useMemo, useState } from 'react';
import { BookOpen, Clock, Heart, Search, X } from 'lucide-react';
import { MOCK_BLOGS } from '../data/mockData';
import { BlogPost } from '../types';
import { EmptyState } from '../components/UI';

const CATEGORIES = [
  'All',
  'Interview Prep',
  'DSA',
  'SQL & Databases',
  'Placements',
] as const;

export const BlogsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const filtered = useMemo(
    () =>
      MOCK_BLOGS.filter((b) => {
        const matchesCat = category === 'All' || b.category === category;
        const matchesSearch =
          b.title.toLowerCase().includes(search.toLowerCase()) ||
          (b.excerpt || '').toLowerCase().includes(search.toLowerCase());
        return matchesCat && matchesSearch;
      }),
    [search, category]
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Engineering & Placement Blogs
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Articles, interview guides, and coding strategies from DevArena mentors.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                category === cat
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No blog posts found"
          description="Try another category or search term."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs flex flex-col"
            >
              <div
                className={`h-28 bg-gradient-to-r ${post.coverGradient} p-5 flex items-end justify-between text-white`}
              >
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/20 backdrop-blur-xs">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {post.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="text-xs">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {post.author}
                    </p>
                    <p className="text-slate-500">
                      {post.publishedAt} • {post.likes} likes
                    </p>
                  </div>
                  <button
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Read More
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Read More Modal */}
      {activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  {activePost.category} • {activePost.readTime}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {activePost.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  By {activePost.author} ({activePost.authorRole}) • {activePost.publishedAt}
                </p>
              </div>
              <button
                onClick={() => setActivePost(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activePost.content}
            </p>
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs text-rose-500 font-semibold">
                <Heart className="w-4 h-4 fill-rose-500" />
                {activePost.likes} Helpful votes
              </span>
              <button
                onClick={() => setActivePost(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
