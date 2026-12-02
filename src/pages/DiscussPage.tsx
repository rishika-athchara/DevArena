import React, { useState } from 'react';
import {
  ArrowUp,
  MessageSquare,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DiscussionPost } from '../types';

const INITIAL_DISCUSSIONS: DiscussionPost[] = [
  {
    id: 'disc-1',
    title: 'Optimal Rolling Hash approach for "Print Hash Of String" with prime modulo',
    category: 'Solutions',
    content:
      'When calculating hash = (S[N-1]*B^0 + S[N-2]*B^1 + ... + S[0]*B^(N-1)) % M, notice that computing powers of B directly may cause 64-bit integer overflow if not done with modular arithmetic at every step. Use Horner-like rolling hash or compute power modulo.',
    author: 'rishika_dev',
    authorRole: 'USER',
    createdAt: '2 hours ago',
    upvotes: 34,
    commentsCount: 12,
    tags: ['Strings', 'Hashing', 'Number Theory', 'Java'],
  },
  {
    id: 'disc-2',
    title: 'Amazon SDE 1 Off-Campus 2026: Online Assessment Questions & Experience',
    category: 'Interview Questions',
    content:
      'OA had 2 questions on HackerRank format: 1. Kadane variant with subsegment threshold, 2. Longest substring with K unique characters. Finished both with all hidden test cases passing!',
    author: 'sid_algorithms',
    authorRole: 'USER',
    createdAt: '5 hours ago',
    upvotes: 68,
    commentsCount: 29,
    tags: ['Amazon', 'OA', 'Interviews', '2026'],
  },
  {
    id: 'disc-3',
    title: 'Weekly Sprint #1 Editorial: Detailed walkthrough for Problem 3 & 4',
    category: 'Contest Discussions',
    content:
      'Editorial is up! Problem 3 tests binary search on answer range, whereas Problem 4 requires monotonic stack to achieve O(N) time instead of O(N^2).',
    author: 'ramesh_klu',
    authorRole: 'MANAGER',
    createdAt: '1 day ago',
    upvotes: 92,
    commentsCount: 45,
    tags: ['Editorial', 'Weekly Contest', 'Binary Search', 'Stack'],
  },
  {
    id: 'disc-4',
    title: 'Google SDE-1 L3 Compensation Breakdown (Hyderabad / Bengaluru 2026)',
    category: 'Compensation',
    content:
      'Base: 19 LPA, Target Bonus: 15%, Relocation: 1.5L, Stock Units: 35k USD vested over 4 years. Total CTC approx 32 LPA first year.',
    author: 'ananya_coder',
    authorRole: 'USER',
    createdAt: '2 days ago',
    upvotes: 114,
    commentsCount: 52,
    tags: ['Compensation', 'Google', 'SDE-1', 'Salaries'],
  },
];

export const DiscussPage: React.FC = () => {
  const { student, currentUserRole, showToast } = useApp();
  const [posts, setPosts] = useState<DiscussionPost[]>(INITIAL_DISCUSSIONS);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [upvotedIds, setUpvotedIds] = useState<string[]>(['disc-1']);

  // Create post modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Solutions');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('DSA, Algorithms');

  const categories = ['ALL', 'Solutions', 'Interview Questions', 'Contest Discussions', 'Compensation', 'General'];

  const toggleUpvote = (postId: string) => {
    const isUpvoted = upvotedIds.includes(postId);
    setUpvotedIds((prev) =>
      isUpvoted ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, upvotes: isUpvoted ? p.upvotes - 1 : p.upvotes + 1 }
          : p
      )
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPost: DiscussionPost = {
      id: `disc-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      content: newContent,
      author: student.username,
      authorRole: currentUserRole,
      createdAt: 'Just now',
      upvotes: 1,
      commentsCount: 0,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
    };

    setPosts([newPost, ...posts]);
    setUpvotedIds([...upvotedIds, newPost.id]);
    setIsModalOpen(false);
    setNewTitle('');
    setNewContent('');
    showToast('Post Published', 'Your topic has been posted to the DevArena community.', 'success');
  };

  const filteredPosts = posts.filter((p) => {
    const matchesCategory =
      selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.tags || []).some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Header Hero */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#414141]">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              Community & Knowledge Exchange
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              DevArena Discussions
            </h1>
            <p className="text-xs sm:text-sm text-[#B8B8B8]">
              Interview debriefs, algorithmic optimizations, compensation discussions, and contest editorials.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="py-2.5 px-4 rounded-xl bg-[#FF8C32] text-black font-extrabold text-xs hover:opacity-90 transition flex items-center gap-2 shadow-lg shadow-orange-500/20 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            New Discussion Topic
          </button>
        </div>

        {/* Filter Controls & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 bg-[#252525] p-1.5 rounded-xl border border-[#414141]">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-[#FF8C32] text-black shadow-xs'
                    : 'text-[#B8B8B8] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#B8B8B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts or tags..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#252525] border border-[#414141] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
            />
          </div>
        </div>

        {/* Posts List */}
        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const hasUpvoted = upvotedIds.includes(post.id);
            return (
              <div
                key={post.id}
                className="p-5 rounded-2xl border border-[#414141] bg-[#252525] hover:border-[#FF8C32]/40 transition space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#1E1E1E] text-[#FF8C32] border border-[#414141]">
                      {post.category}
                    </span>
                    <span className="text-xs text-[#B8B8B8]">
                      Posted by <strong className="text-white">@{post.author}</strong> ({post.authorRole}) • {post.createdAt}
                    </span>
                  </div>

                  {/* Upvote Button */}
                  <button
                    onClick={() => toggleUpvote(post.id)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border transition ${
                      hasUpvoted
                        ? 'bg-[#FF8C32] text-black border-[#FF8C32]'
                        : 'bg-[#1E1E1E] text-[#B8B8B8] border-[#414141] hover:text-white'
                    }`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>{post.upvotes}</span>
                  </button>
                </div>

                <h3 className="text-base font-bold text-white hover:text-[#FF8C32] transition cursor-pointer">
                  {post.title}
                </h3>

                <p className="text-xs text-[#B8B8B8] leading-relaxed line-clamp-3">
                  {post.content}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#414141] text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(post.tags || []).map((tag: string) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-[#1E1E1E] text-[#B8B8B8] text-[10px] border border-[#414141]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#B8B8B8]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{post.commentsCount} replies</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal: New Discussion */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg rounded-2xl border border-[#414141] bg-[#252525] p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">Start a Discussion Topic</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-[#B8B8B8] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#B8B8B8] mb-1 font-semibold">Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Concise, descriptive title..."
                    className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>

                <div>
                  <label className="block text-[#B8B8B8] mb-1 font-semibold">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                  >
                    <option value="Solutions">Solutions & Approaches</option>
                    <option value="Interview Questions">Interview Experiences</option>
                    <option value="Contest Discussions">Contest Discussions</option>
                    <option value="Compensation">Compensation & Offers</option>
                    <option value="General">General Technical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#B8B8B8] mb-1 font-semibold">Content</label>
                  <textarea
                    rows={5}
                    required
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Share your thoughts, approaches, complexity analysis, or question..."
                    className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>

                <div>
                  <label className="block text-[#B8B8B8] mb-1 font-semibold">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    placeholder="Java, Dynamic Programming, Graphs"
                    className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-3 py-2 rounded-xl bg-[#1E1E1E] text-[#B8B8B8] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#FF8C32] text-black font-extrabold hover:opacity-90 shadow-md"
                  >
                    Publish Post
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
