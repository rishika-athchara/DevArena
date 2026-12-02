import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  Code2,
  ExternalLink,
  Flame,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { enterBrowserFullscreen } from '../utils/fullscreen';

interface SheetTopic {
  title: string;
  problems: {
    id: string;
    title: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    companies: string[];
    score: number;
  }[];
}

interface PracticeSheet {
  id: string;
  name: string;
  description: string;
  author: string;
  totalProblems: number;
  topics: SheetTopic[];
}

const PRACTICE_SHEETS: PracticeSheet[] = [
  {
    id: 'striver-sde',
    name: "Striver's SDE Sheet",
    description: 'The definitive 180+ problems list curated for top product companies (Google, Microsoft, Amazon).',
    author: 'Striver / TakeUForward',
    totalProblems: 24,
    topics: [
      {
        title: 'Arrays & Math',
        problems: [
          { id: 'prob-8', title: 'Maximum Subarray Sum (Kadane)', difficulty: 'Medium', companies: ['Google', 'Amazon'], score: 20 },
          { id: 'prob-9', title: 'Two Sum Pair Indices', difficulty: 'Easy', companies: ['Amazon', 'Meta'], score: 15 },
          { id: 'prob-2', title: 'Check Prime Number', difficulty: 'Easy', companies: ['Infosys', 'TCS'], score: 15 },
          { id: 'prob-3', title: 'Reverse Digits Without Overflow', difficulty: 'Easy', companies: ['Wipro', 'Cognizant'], score: 15 },
        ],
      },
      {
        title: 'Strings & Hashing',
        problems: [
          { id: 'prob-print-hash', title: 'Print Hash Of String', difficulty: 'Easy', companies: ['Amazon', 'Google'], score: 15 },
          { id: 'prob-count-vowels', title: 'Count Vowels and Consonants', difficulty: 'Easy', companies: ['TCS', 'Infosys'], score: 15 },
          { id: 'prob-6', title: 'Valid Anagram Check', difficulty: 'Easy', companies: ['Microsoft', 'Amazon'], score: 15 },
          { id: 'prob-7', title: 'Longest Palindromic Substring', difficulty: 'Medium', companies: ['Amazon', 'Microsoft'], score: 25 },
        ],
      },
      {
        title: 'Binary Search & Pointers',
        problems: [
          { id: 'prob-binary-search-occ', title: 'Binary Search First & Last Occurrence', difficulty: 'Easy', companies: ['Google', 'Meta'], score: 15 },
          { id: 'prob-10', title: 'Trapping Rain Water', difficulty: 'Hard', companies: ['Microsoft', 'Google'], score: 50 },
        ],
      },
    ],
  },
  {
    id: 'neetcode-150',
    name: 'NeetCode 150',
    description: 'Structured pattern-based roadmap covering the most frequent coding interview patterns.',
    author: 'NeetCode',
    totalProblems: 18,
    topics: [
      {
        title: 'Core Fundamentals',
        problems: [
          { id: 'prob-sum-of-two', title: 'Sum of Two Numbers', difficulty: 'Easy', companies: ['Amazon', 'Infosys'], score: 15 },
          { id: 'prob-6', title: 'Valid Anagram Check', difficulty: 'Easy', companies: ['Microsoft'], score: 15 },
          { id: 'prob-8', title: 'Maximum Subarray Sum (Kadane)', difficulty: 'Medium', companies: ['Google'], score: 20 },
        ],
      },
      {
        title: 'Two Pointers & Sliding Window',
        problems: [
          { id: 'prob-7', title: 'Longest Palindromic Substring', difficulty: 'Medium', companies: ['Amazon'], score: 25 },
          { id: 'prob-10', title: 'Trapping Rain Water', difficulty: 'Hard', companies: ['Google'], score: 50 },
        ],
      },
    ],
  },
  {
    id: 'blind-75',
    name: 'Blind 75 Essential DSA',
    description: 'The classic 75 problem list covering every algorithmic archetype for quick revision.',
    author: 'TechLead / Blind',
    totalProblems: 15,
    topics: [
      {
        title: 'High Frequency Questions',
        problems: [
          { id: 'prob-9', title: 'Two Sum Pair Indices', difficulty: 'Easy', companies: ['Meta', 'Amazon'], score: 15 },
          { id: 'prob-8', title: 'Maximum Subarray Sum (Kadane)', difficulty: 'Medium', companies: ['Google'], score: 20 },
          { id: 'prob-print-hash', title: 'Print Hash Of String', difficulty: 'Easy', companies: ['Amazon'], score: 15 },
        ],
      },
    ],
  },
];

export const PracticePage: React.FC = () => {
  const { solvedProblemIds } = useApp();
  const [selectedSheetId, setSelectedSheetId] = useState<string>('striver-sde');
  const [collapsedTopics, setCollapsedTopics] = useState<Record<string, boolean>>({});

  const activeSheet =
    PRACTICE_SHEETS.find((s) => s.id === selectedSheetId) || PRACTICE_SHEETS[0];

  const toggleTopic = (title: string) => {
    setCollapsedTopics((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  // Calculate completion percentage
  const allSheetProblemIds = activeSheet.topics.flatMap((t) =>
    t.problems.map((p) => p.id)
  );
  const solvedInSheet = allSheetProblemIds.filter((id) =>
    solvedProblemIds.includes(id)
  ).length;
  const progressPercent = Math.round(
    (solvedInSheet / (allSheetProblemIds.length || 1)) * 100
  );

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Header Hero */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#414141]">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider mb-2">
              <Flame className="w-3.5 h-3.5" />
              Placement & SDE Practice Sheets
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Curated Problem Roadmaps
            </h1>
            <p className="text-xs sm:text-sm text-[#B8B8B8]">
              Targeted collections for Google, Amazon, Microsoft, and FAANG tech interviews.
            </p>
          </div>

          {/* Progress Card */}
          <div className="p-4 rounded-2xl bg-[#252525] border border-[#414141] flex items-center gap-4">
            <div className="relative w-14 h-14 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[#414141]"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#FF8C32] transition-all duration-500"
                  strokeDasharray={`${progressPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute font-black text-xs text-white">
                {progressPercent}%
              </span>
            </div>
            <div>
              <div className="text-xs text-[#B8B8B8]">Sheet Progress</div>
              <div className="text-sm font-bold text-white">
                {solvedInSheet} / {allSheetProblemIds.length} Solved
              </div>
            </div>
          </div>
        </div>

        {/* Sheet Selector Tabs */}
        <div className="grid sm:grid-cols-3 gap-4">
          {PRACTICE_SHEETS.map((sheet) => (
            <button
              key={sheet.id}
              onClick={() => setSelectedSheetId(sheet.id)}
              className={`p-4 rounded-2xl border text-left transition ${
                selectedSheetId === sheet.id
                  ? 'bg-[#252525] border-[#FF8C32] shadow-lg shadow-orange-500/10'
                  : 'bg-[#252525]/50 border-[#414141] hover:border-[#FF8C32]/40 text-[#B8B8B8]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-white text-sm">{sheet.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1E1E1E] text-[#FF8C32] border border-[#414141]">
                  {sheet.author}
                </span>
              </div>
              <p className="text-xs text-[#B8B8B8] line-clamp-2">{sheet.description}</p>
            </button>
          ))}
        </div>

        {/* Topics & Problems Accordion */}
        <div className="space-y-4">
          {activeSheet.topics.map((topic) => {
            const isCollapsed = collapsedTopics[topic.title];
            const topicSolved = topic.problems.filter((p) =>
              solvedProblemIds.includes(p.id)
            ).length;

            return (
              <div
                key={topic.title}
                className="rounded-2xl border border-[#414141] bg-[#252525] overflow-hidden"
              >
                {/* Topic Header */}
                <button
                  onClick={() => toggleTopic(topic.title)}
                  className="w-full p-4 flex items-center justify-between bg-[#1E1E1E]/60 hover:bg-[#1E1E1E] transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="p-1.5 rounded-lg bg-[#303030] text-[#FF8C32]">
                      <Code2 className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="font-bold text-white text-sm">{topic.title}</h3>
                      <span className="text-xs text-[#B8B8B8]">
                        {topicSolved} of {topic.problems.length} completed
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#B8B8B8] transition-transform ${
                      isCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </button>

                {/* Problems List */}
                {!isCollapsed && (
                  <div className="divide-y divide-[#414141]">
                    {topic.problems.map((prob) => {
                      const isSolved = solvedProblemIds.includes(prob.id);
                      return (
                        <div
                          key={prob.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#303030]/50 transition"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                isSolved
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/50'
                                  : 'bg-[#1E1E1E] text-[#414141] border border-[#414141]'
                              }`}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </span>
                            <div>
                              <Link
                                to={`/workspace/${prob.id}`}
                                onClick={() => void enterBrowserFullscreen()}
                                className="font-bold text-white text-sm hover:text-[#FF8C32] transition flex items-center gap-2"
                              >
                                {prob.title}
                                <span className="text-[10px] font-mono text-[#FF8C32] font-semibold">
                                  +{prob.score} pts
                                </span>
                              </Link>
                              <div className="flex items-center gap-2 mt-1">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    prob.difficulty === 'Easy'
                                      ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-500/30'
                                      : prob.difficulty === 'Medium'
                                      ? 'bg-amber-950/70 text-amber-400 border border-amber-500/30'
                                      : 'bg-red-950/70 text-red-400 border border-red-500/30'
                                  }`}
                                >
                                  {prob.difficulty}
                                </span>
                                <span className="text-[10px] text-[#B8B8B8]">
                                  {prob.companies.join(', ')}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto">
                            <Link
                              to={`/workspace/${prob.id}`}
                              onClick={() => void enterBrowserFullscreen()}
                              className="px-3.5 py-1.5 rounded-xl bg-[#FF8C32] text-black font-extrabold text-xs hover:opacity-90 transition flex items-center gap-1.5 shadow-xs"
                            >
                              <span>{isSolved ? 'Review' : 'Solve'}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
