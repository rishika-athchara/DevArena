import React, { useState } from 'react';
import {
  FileCode,
  Lock,
  Megaphone,
  Plus,
  Save,
  Search,
  Shield,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Difficulty, Problem } from '../types';
import { MOCK_PROBLEMS } from '../data/problemsData';

export const ManagerDashboardPage: React.FC = () => {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'PROBLEMS' | 'CONTESTS' | 'ANNOUNCEMENTS'>('PROBLEMS');

  // Problem management state
  const [problemList, setProblemList] = useState<Problem[]>(MOCK_PROBLEMS);
  const [searchProblem, setSearchProblem] = useState('');
  const [isCreatingProblem, setIsCreatingProblem] = useState(false);

  // New problem form fields
  const [probTitle, setProbTitle] = useState('');
  const [probDifficulty, setProbDifficulty] = useState<Difficulty>('Easy');
  const [probScore, setProbScore] = useState(15);
  const [probCategory, setProbCategory] = useState('Data Structures');
  const [probDescription, setProbDescription] = useState('');
  const [probProhibited, setProbProhibited] = useState('eval, exec');
  const [sampleInput, setSampleInput] = useState('3\nbeingzer0\n31\n1000000007');
  const [sampleOutput, setSampleOutput] = useState('453210');
  const [hiddenInput, setHiddenInput] = useState('5\nabcde\n31\n1000000007');
  const [hiddenOutput, setHiddenOutput] = useState('981240');

  // Contest creation state
  const [contestTitle, setContestTitle] = useState('');
  const [contestDuration, setContestDuration] = useState('90 mins');

  // Announcement state
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [announcements, setAnnouncements] = useState([
    { id: '1', title: 'Weekly Contest #1 Solutions', message: 'Video editorials have been published for problem 3 and 4.', time: '2 hours ago' },
    { id: '2', title: 'Server Upgrade Notice', message: 'Isolated sandbox workers were expanded to support 1000+ concurrent submissions.', time: '1 day ago' },
  ]);

  const handleSaveProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!probTitle.trim()) return;

    const newProb: Problem = {
      id: `prob-${Date.now()}`,
      number: problemList.length + 1,
      title: probTitle,
      slug: probTitle.toLowerCase().replace(/\s+/g, '-'),
      company: 'Amazon',
      difficulty: probDifficulty,
      acceptanceRate: 100,
      submissionsCount: 1,
      score: probScore,
      tags: [probCategory, 'Strings', 'Algorithms'],
      companies: ['Amazon', 'Microsoft', 'Google'],
      statement: probDescription || 'Solve the given problem within standard constraints.',
      description: probDescription || 'Solve the given problem within standard constraints.',
      inputFormat: 'Read from standard input.',
      outputFormat: 'Print the computed result to standard output.',
      constraints: ['1 <= T <= 100', '0 <= N <= 10^5'],
      examples: [
        {
          input: sampleInput,
          output: sampleOutput,
          explanation: 'Matches reference test case 1.',
        },
      ],
      testCases: [
        {
          id: `case-${Date.now()}-1`,
          input: sampleInput,
          expectedOutput: sampleOutput,
        },
      ],
      prohibitedKeywords: probProhibited.split(',').map((s) => s.trim()).filter(Boolean),
      sampleTestCases: [
        {
          id: `sample-${Date.now()}-1`,
          input: sampleInput,
          expectedOutput: sampleOutput,
          explanation: 'Matches reference test case 1.',
        },
      ],
      hiddenTestCases: [
        {
          id: `hidden-${Date.now()}-1`,
          input: hiddenInput,
          expectedOutput: hiddenOutput,
        },
      ],
      starterCode: {
        java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Your solution\n    }\n}',
        python: '# Your solution\n',
        c: '#include <stdio.h>\n\nint main() {\n    return 0;\n}',
        cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    return 0;\n}',
        javascript: '// Your solution\n',
      },
    };

    setProblemList((prev) => [newProb, ...prev]);
    setIsCreatingProblem(false);
    setProbTitle('');
    setProbDescription('');
    showToast('Problem Added to Bank', `"${newProb.title}" is now available for contests and practice.`, 'success');
  };

  const handleDeleteProblem = (id: string, title: string) => {
    setProblemList((prev) => prev.filter((p) => p.id !== id));
    showToast('Problem Removed', `"${title}" has been deleted.`, 'info');
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    setAnnouncements((prev) => [
      { id: String(Date.now()), title: annTitle, message: annMessage, time: 'Just now' },
      ...prev,
    ]);
    setAnnTitle('');
    setAnnMessage('');
    showToast('Announcement Published', 'Broadcast sent to all active students.', 'success');
  };

  const filteredProblems = problemList.filter((p) =>
    p.title.toLowerCase().includes(searchProblem.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#414141]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-900/60 border border-blue-500/50 text-blue-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Problem Manager & Editorial Portal
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Problem Bank & Contest Operations
            </h1>
            <p className="text-xs sm:text-sm text-[#B8B8B8]">
              Manage problem statements, sample vs hidden test cases, contest schedules, and student announcements.
            </p>
          </div>

          {/* Quick tab switcher */}
          <div className="flex items-center gap-2 bg-[#252525] p-1.5 rounded-xl border border-[#414141]">
            <button
              onClick={() => setActiveTab('PROBLEMS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'PROBLEMS'
                  ? 'bg-[#FF8C32] text-black shadow-xs'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              Problem Bank ({problemList.length})
            </button>
            <button
              onClick={() => setActiveTab('CONTESTS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'CONTESTS'
                  ? 'bg-[#FF8C32] text-black shadow-xs'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              Contest Manager
            </button>
            <button
              onClick={() => setActiveTab('ANNOUNCEMENTS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'ANNOUNCEMENTS'
                  ? 'bg-[#FF8C32] text-black shadow-xs'
                  : 'text-[#B8B8B8] hover:text-white'
              }`}
            >
              Announcements
            </button>
          </div>
        </div>

        {/* Tab 1: PROBLEM BANK MANAGEMENT */}
        {activeTab === 'PROBLEMS' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full max-w-md">
                <Search className="w-4 h-4 text-[#B8B8B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchProblem}
                  onChange={(e) => setSearchProblem(e.target.value)}
                  placeholder="Filter existing problem bank..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#252525] border border-[#414141] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
                />
              </div>

              <button
                onClick={() => setIsCreatingProblem(!isCreatingProblem)}
                className="py-2 px-3.5 rounded-xl bg-[#FF8C32] text-black font-extrabold text-xs flex items-center gap-1.5 hover:opacity-90 transition shadow-sm"
              >
                <Plus className="w-4 h-4" />
                {isCreatingProblem ? 'Close Editor' : 'Author New Problem'}
              </button>
            </div>

            {/* Authoring Form Card */}
            {isCreatingProblem && (
              <div className="p-6 rounded-2xl border border-[#FF8C32]/40 bg-[#252525] shadow-2xl space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-[#FF8C32]" />
                  Author New Coding Problem with Sample & Hidden Test Cases
                </h3>

                <form onSubmit={handleSaveProblem} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[#B8B8B8] mb-1 font-semibold">Problem Title</label>
                      <input
                        type="text"
                        required
                        value={probTitle}
                        onChange={(e) => setProbTitle(e.target.value)}
                        placeholder="e.g. Subarray with Given Sum (Kadane Variant)"
                        className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#B8B8B8] mb-1 font-semibold">Difficulty</label>
                      <select
                        value={probDifficulty}
                        onChange={(e) => setProbDifficulty(e.target.value as Difficulty)}
                        className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                      >
                        <option value="Easy">Easy (Cakewalk)</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[#B8B8B8] mb-1 font-semibold">Score / Marks</label>
                      <input
                        type="number"
                        value={probScore}
                        onChange={(e) => setProbScore(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#B8B8B8] mb-1 font-semibold">Category</label>
                      <input
                        type="text"
                        value={probCategory}
                        onChange={(e) => setProbCategory(e.target.value)}
                        placeholder="Arrays, Strings, DP"
                        className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#B8B8B8] mb-1 font-semibold">Prohibited Keywords</label>
                      <input
                        type="text"
                        value={probProhibited}
                        onChange={(e) => setProbProhibited(e.target.value)}
                        placeholder="eval, exec, system"
                        className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#B8B8B8] mb-1 font-semibold">Problem Statement</label>
                    <textarea
                      rows={3}
                      value={probDescription}
                      onChange={(e) => setProbDescription(e.target.value)}
                      placeholder="Given an array of integers..."
                      className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                    />
                  </div>

                  {/* Public Sample Test Cases vs Hidden Test Cases */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Sample */}
                    <div className="p-3.5 rounded-xl bg-[#1E1E1E] border border-[#414141] space-y-2">
                      <div className="font-bold text-white flex items-center justify-between">
                        <span>Sample Test Case (Publicly Visible)</span>
                        <span className="text-[10px] text-emerald-400">Run Mode</span>
                      </div>
                      <div>
                        <span className="text-[#B8B8B8] text-[10px]">Sample Input:</span>
                        <textarea
                          rows={2}
                          value={sampleInput}
                          onChange={(e) => setSampleInput(e.target.value)}
                          className="w-full p-2 rounded-lg bg-[#252525] border border-[#414141] font-mono text-[11px]"
                        />
                      </div>
                      <div>
                        <span className="text-[#B8B8B8] text-[10px]">Expected Output:</span>
                        <textarea
                          rows={2}
                          value={sampleOutput}
                          onChange={(e) => setSampleOutput(e.target.value)}
                          className="w-full p-2 rounded-lg bg-[#252525] border border-[#414141] font-mono text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Hidden */}
                    <div className="p-3.5 rounded-xl bg-[#1E1E1E] border border-[#414141] space-y-2">
                      <div className="font-bold text-white flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-rose-400" />
                          Hidden Test Case (Server-Only Evaluation)
                        </span>
                        <span className="text-[10px] text-rose-400">Submit Mode</span>
                      </div>
                      <div>
                        <span className="text-[#B8B8B8] text-[10px]">Secret Server Input:</span>
                        <textarea
                          rows={2}
                          value={hiddenInput}
                          onChange={(e) => setHiddenInput(e.target.value)}
                          className="w-full p-2 rounded-lg bg-[#252525] border border-[#414141] font-mono text-[11px]"
                        />
                      </div>
                      <div>
                        <span className="text-[#B8B8B8] text-[10px]">Secret Expected Output:</span>
                        <textarea
                          rows={2}
                          value={hiddenOutput}
                          onChange={(e) => setHiddenOutput(e.target.value)}
                          className="w-full p-2 rounded-lg bg-[#252525] border border-[#414141] font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsCreatingProblem(false)}
                      className="px-4 py-2 rounded-xl bg-[#1E1E1E] text-[#B8B8B8] hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#FF8C32] text-black font-extrabold hover:opacity-90 flex items-center gap-1.5 shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      Publish Problem to Bank
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Problem List Table */}
            <div className="rounded-2xl border border-[#414141] bg-[#252525] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#1E1E1E] text-[#B8B8B8] border-b border-[#414141] uppercase font-semibold">
                    <tr>
                      <th className="py-3 px-4">Problem Name</th>
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4">Submissions</th>
                      <th className="py-3 px-4">Test Cases</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#414141]">
                    {filteredProblems.map((prob) => (
                      <tr key={prob.id} className="hover:bg-[#303030]/50 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{prob.title}</div>
                          <div className="text-[10px] text-[#B8B8B8] flex items-center gap-2 mt-0.5">
                            <span>ID: {prob.id}</span>
                            <span>•</span>
                            <span>{prob.tags.slice(0, 2).join(', ')}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              prob.difficulty === 'Easy'
                                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/40'
                                : prob.difficulty === 'Medium'
                                ? 'bg-amber-950/60 text-amber-400 border border-amber-500/40'
                                : 'bg-red-950/60 text-red-400 border border-red-500/40'
                            }`}
                          >
                            {prob.difficulty}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#FF8C32]">{prob.score ?? 15} pts</td>
                        <td className="py-3.5 px-4 text-[#B8B8B8]">{prob.submissionsCount}</td>
                        <td className="py-3.5 px-4 text-[#B8B8B8]">
                          {prob.sampleTestCases?.length ?? 1} Public / {prob.hiddenTestCases?.length ?? 2} Hidden
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleDeleteProblem(prob.id, prob.title)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/50 transition"
                            title="Delete Problem"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: CONTEST MANAGER */}
        {activeTab === 'CONTESTS' && (
          <div className="rounded-2xl border border-[#414141] bg-[#252525] p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#FF8C32]" />
                Schedule New Competitive Contest
              </h3>
              <p className="text-xs text-[#B8B8B8] mt-1">
                Assign problems from the question bank and configure penalty intervals.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[#B8B8B8] mb-1 font-semibold">Contest Title</label>
                <input
                  type="text"
                  value={contestTitle}
                  onChange={(e) => setContestTitle(e.target.value)}
                  placeholder="e.g. Weekly Algorithm Sprint #2"
                  className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                />
              </div>
              <div>
                <label className="block text-[#B8B8B8] mb-1 font-semibold">Duration</label>
                <input
                  type="text"
                  value={contestDuration}
                  onChange={(e) => setContestDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                />
              </div>
            </div>

            <button
              onClick={() => {
                showToast('Contest Created', `"${contestTitle || 'Weekly Sprint'}" has been published.`, 'success');
                setContestTitle('');
              }}
              className="py-2.5 px-4 rounded-xl bg-[#FF8C32] text-black font-extrabold text-xs hover:opacity-90 transition flex items-center gap-2"
            >
              <Trophy className="w-4 h-4" />
              Publish Contest Schedule
            </button>
          </div>
        )}

        {/* Tab 3: ANNOUNCEMENTS */}
        {activeTab === 'ANNOUNCEMENTS' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#414141] bg-[#252525] p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#FF8C32]" />
                Broadcast Platform Announcement
              </h3>
              <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#B8B8B8] mb-1 font-semibold">Title</label>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="e.g. Upcoming Sunday Grand Contest"
                    className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>
                <div>
                  <label className="block text-[#B8B8B8] mb-1 font-semibold">Content Message</label>
                  <textarea
                    rows={3}
                    required
                    value={annMessage}
                    onChange={(e) => setAnnMessage(e.target.value)}
                    placeholder="Details about problems, timing, or rules..."
                    className="w-full px-3 py-2 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white focus:outline-none focus:border-[#FF8C32]"
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-xl bg-[#FF8C32] text-black font-extrabold hover:opacity-90 transition flex items-center gap-2"
                >
                  <Megaphone className="w-4 h-4" />
                  Post Announcement
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-[#414141] bg-[#252525] p-6 space-y-3">
              <h4 className="text-sm font-bold text-white">Active Announcements</h4>
              <div className="divide-y divide-[#414141] text-xs">
                {announcements.map((ann) => (
                  <div key={ann.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="font-bold text-white">{ann.title}</div>
                      <p className="text-[#B8B8B8] mt-0.5">{ann.message}</p>
                    </div>
                    <span className="text-[10px] text-[#B8B8B8] shrink-0">{ann.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
