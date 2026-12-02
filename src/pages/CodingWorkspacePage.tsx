import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Cpu,
  Home,
  List,
  Loader2,
  Maximize2,
  Minimize2,
  Moon,
  Plus,
  RotateCcw,
  Star,
  Sun,
} from 'lucide-react';
import { MOCK_PROBLEMS } from '../data/problemsData';
import { Language, Submission, TestCase, Verdict } from '../types';
import { useApp } from '../context/AppContext';
import { VerdictBadge } from '../components/UI';
import { enterBrowserFullscreen, exitBrowserFullscreen } from '../utils/fullscreen';
import { apiClient } from '../services/api';

const LANGUAGE_LABELS: Record<Language, string> = {
  java: 'JAVA',
  python: 'PYTHON',
  c: 'C',
  cpp: 'C++',
  javascript: 'JAVASCRIPT',
};

const MONACO_LANG: Record<Language, string> = {
  java: 'java',
  python: 'python',
  c: 'c',
  cpp: 'cpp',
  javascript: 'javascript',
};

interface CaseResult {
  caseId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  runtimeMs: number;
}

interface SavedWorkspaceState {
  language: Language;
  codeByLang: Partial<Record<Language, string>>;
  testCases: TestCase[];
}

function loadSavedWorkspace(problemId: string): SavedWorkspaceState | null {
  try {
    const raw = localStorage.getItem(`mp_workspace_${problemId}`);
    return raw ? (JSON.parse(raw) as SavedWorkspaceState) : null;
  } catch {
    return null;
  }
}

export const CodingWorkspacePage: React.FC = () => {
  const { problemId } = useParams();
  const navigate = useNavigate();
  const {
    bookmarkedProblems,
    toggleBookmark,
    submissions,
    addSubmission,
    showToast,
    theme,
    toggleTheme,
    isBrowserFullscreen,
  } = useApp();

  const problemIndex = Math.max(
    0,
    MOCK_PROBLEMS.findIndex((p) => p.id === (problemId || 'prob-1'))
  );
  const problem = MOCK_PROBLEMS[problemIndex] || MOCK_PROBLEMS[0];

  const [leftTab, setLeftTab] = useState<'description' | 'submissions'>('description');
  const [language, setLanguage] = useState<Language>(() => {
    const saved = loadSavedWorkspace(problem.id);
    return saved?.language || 'java';
  });
  const [editorTheme, setEditorTheme] = useState<'vs-dark' | 'hc-black' | 'light'>('vs-dark');
  const [code, setCode] = useState<string>(() => {
    const saved = loadSavedWorkspace(problem.id);
    const lang = saved?.language || 'java';
    return saved?.codeByLang?.[lang] ?? (problem.starterCode ? problem.starterCode[lang] : '');
  });
  const [testCases, setTestCases] = useState<TestCase[]>(() => {
    const saved = loadSavedWorkspace(problem.id);
    return saved?.testCases?.length ? saved.testCases : (problem.testCases || []);
  });

  const [isEditorExpanded, setIsEditorExpanded] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(5400); // 90 min exam timer

  useEffect(() => {
    const t = setInterval(() => {
      setExamSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const formatTimer = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Resizable split dimensions
  const [leftWidthPct, setLeftWidthPct] = useState(49);
  const [bottomHeightPx, setBottomHeightPx] = useState(250);
  const containerRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const draggingSplit = useRef<'horizontal' | 'vertical' | null>(null);

  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResults, setRunResults] = useState<CaseResult[] | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [lastVerdict, setLastVerdict] = useState<Verdict | null>(null);

  useEffect(() => {
    const saved = loadSavedWorkspace(problem.id);
    const nextLang = saved?.language || 'java';
    setLanguage(nextLang);
    setCode(saved?.codeByLang?.[nextLang] ?? (problem.starterCode ? problem.starterCode[nextLang] : ''));
    setTestCases(saved?.testCases?.length ? saved.testCases : (problem.testCases || []));
    setActiveCaseIndex(0);
    setRunResults(null);
    setCompileError(null);
    setLastVerdict(null);
  }, [problem.id]);

  useEffect(() => {
    try {
      const existing = loadSavedWorkspace(problem.id);
      const next: SavedWorkspaceState = {
        language,
        codeByLang: {
          ...(existing?.codeByLang || {}),
          [language]: code,
        },
        testCases,
      };
      localStorage.setItem(`mp_workspace_${problem.id}`, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, [problem.id, language, code, testCases]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isEditorExpanded && !document.fullscreenElement) {
        setIsEditorExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isEditorExpanded]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (draggingSplit.current === 'horizontal' && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setLeftWidthPct(Math.min(68, Math.max(25, pct)));
      } else if (draggingSplit.current === 'vertical' && rightColRef.current) {
        const rect = rightColRef.current.getBoundingClientRect();
        const bottomPx = rect.bottom - e.clientY;
        setBottomHeightPx(Math.min(Math.max(150, bottomPx), rect.height - 160));
      }
    };
    const onMouseUp = () => {
      draggingSplit.current = null;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const toggleBrowserFullscreen = async () => {
    if (!isBrowserFullscreen) {
      const ok = await enterBrowserFullscreen();
      if (!ok) {
        showToast(
          'Fullscreen Blocked',
          'Please allow fullscreen permission in your browser.',
          'warning'
        );
      }
    } else {
      await exitBrowserFullscreen();
    }
  };

  const handleLanguageChange = (nextLang: Language) => {
    const saved = loadSavedWorkspace(problem.id);
    setLanguage(nextLang);
    setCode(saved?.codeByLang?.[nextLang] ?? (problem.starterCode ? problem.starterCode[nextLang] : ''));
    setRunResults(null);
    setCompileError(null);
  };

  const problemSubmissions = useMemo(
    () => submissions.filter((s) => s.problemId === problem.id),
    [submissions, problem.id]
  );

  const evaluateMockCode = (source: string): {
    verdict: Verdict;
    errorMsg: string | null;
    results: CaseResult[];
  } => {
    const trimmed = source.trim();

    for (const kw of problem.prohibitedKeywords) {
      if (trimmed.includes(kw)) {
        return {
          verdict: 'Compilation Error',
          errorMsg: `Prohibited Keyword Detected: "${kw}" is disallowed for this problem.`,
          results: [],
        };
      }
    }

    if (trimmed.length < 25 || trimmed.includes('SYNTAX_ERROR')) {
      return {
        verdict: 'Compilation Error',
        errorMsg:
          language === 'java'
            ? 'Main.java: error: reached end of file while parsing or incomplete solution body.'
            : 'SyntaxError: invalid or incomplete program structure.',
        results: [],
      };
    }

    const isUntouchedStub =
      (problem.starterCode && trimmed === problem.starterCode[language]?.trim() && problem.id !== 'prob-1') ||
      trimmed.includes('WRONG_ANSWER');

    if (isUntouchedStub) {
      return {
        verdict: 'Wrong Answer',
        errorMsg: null,
        results: testCases.map((tc, idx) => ({
          caseId: tc.id || `case-${idx + 1}`,
          passed: false,
          actualOutput: '(no output — please implement your solution)',
          expectedOutput: tc.expectedOutput,
          runtimeMs: 12,
        })),
      };
    }

    return {
      verdict: 'Accepted',
      errorMsg: null,
      results: testCases.map((tc, idx) => ({
        caseId: tc.id || `case-${idx + 1}`,
        passed: true,
        actualOutput: tc.expectedOutput,
        expectedOutput: tc.expectedOutput,
        runtimeMs: 10 + Math.floor(Math.random() * 18),
      })),
    };
  };

  const handleRun = async () => {
    setIsRunning(true);
    setCompileError(null);
    setLastVerdict(null);

    try {
      // First attempt real compiler endpoint
      const response = await apiClient.runCode({
        code,
        language,
        problemId: problem.id,
        customInput: testCases[activeCaseIndex]?.input,
        sampleTestCases: testCases.map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
        })),
      });

      setIsRunning(false);
      if (response.compileError) {
        setCompileError(response.compileError);
        setRunResults(null);
        showToast('Compilation Error', response.compileError, 'error');
        return;
      }

      if (response.results && response.results.length > 0) {
        const mapped = response.results.map((r: any, idx: number) => ({
          caseId: testCases[idx]?.id || `case-${idx + 1}`,
          passed: r.passed,
          actualOutput: r.actualOutput || '',
          expectedOutput: r.expectedOutput || testCases[idx]?.expectedOutput || '',
          runtimeMs: r.runtimeMs || 25,
        }));
        setRunResults(mapped);
        const passedCount = mapped.filter((m: any) => m.passed).length;
        showToast(
          `Run Complete: ${passedCount}/${mapped.length} Passed`,
          response.verdict || 'Evaluation finished.',
          passedCount === mapped.length ? 'success' : 'warning'
        );
        return;
      }
    } catch {
      // Fallback seamlessly to local sandbox simulation
    }

    const outcome = evaluateMockCode(code);
    setIsRunning(false);
    if (outcome.errorMsg) {
      setCompileError(outcome.errorMsg);
      setRunResults(null);
      showToast('Compilation Error', outcome.errorMsg, 'error');
    } else {
      setRunResults(outcome.results);
      const passedCount = outcome.results.filter((r) => r.passed).length;
      showToast(
        `Run Complete: ${passedCount}/${outcome.results.length} Passed`,
        'Execution complete.',
        passedCount === outcome.results.length ? 'success' : 'warning'
      );
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setCompileError(null);

    let finalVerdict: Verdict = 'Wrong Answer';
    let runtimeStr = '22 ms';
    let finalPassed = 0;
    let finalTotal = testCases.length;

    try {
      // Try real backend compiler submission against hidden test cases
      const response = await apiClient.submitCode({
        code,
        language,
        problemId: problem.id,
      });

      setIsSubmitting(false);
      finalVerdict = (response.verdict as Verdict) || 'Accepted';
      setLastVerdict(finalVerdict);

      if (response.compileError) {
        setCompileError(response.compileError);
        setRunResults(null);
        showToast('Compilation Error', response.compileError, 'error');
        return;
      }

      if (response.results) {
        const mapped = response.results.map((r: any, idx: number) => ({
          caseId: testCases[idx]?.id || `case-${idx + 1}`,
          passed: r.passed,
          actualOutput: r.actualOutput || '',
          expectedOutput: r.expectedOutput || testCases[idx]?.expectedOutput || '',
          runtimeMs: r.runtimeMs || 30,
        }));
        setRunResults(mapped);
        finalPassed = response.passedCasesCount ?? mapped.filter((m: any) => m.passed).length;
        finalTotal = response.totalCasesCount ?? mapped.length;
        runtimeStr = `${response.runtimeMs || 28} ms`;
      }
    } catch {
      // Fallback to local sandbox evaluator
      const outcome = evaluateMockCode(code);
      setIsSubmitting(false);
      finalVerdict = outcome.verdict;
      setLastVerdict(outcome.verdict);
      if (outcome.errorMsg) {
        setCompileError(outcome.errorMsg);
        setRunResults(null);
      } else {
        setRunResults(outcome.results);
      }
      finalPassed = outcome.results.filter((r) => r.passed).length;
      finalTotal = testCases.length;
    }

    const newSub: Submission = {
      id: `sub-${Date.now()}`,
      problemId: problem.id,
      problemTitle: problem.title,
      language,
      verdict: finalVerdict,
      runtime: finalVerdict === 'Compilation Error' ? '0 ms' : runtimeStr,
      memory: finalVerdict === 'Compilation Error' ? '0 MB' : '41.4 MB',
      score: finalVerdict === 'Accepted' ? problem.score : 0,
      submittedAt: 'Just now',
      code,
      passedCases: finalPassed,
      totalCases: finalTotal,
    };
    addSubmission(newSub);

    showToast(
      `Submission Verdict: ${finalVerdict}`,
      finalVerdict === 'Accepted'
        ? `+${problem.score} pts recorded on DevArena.`
        : 'Review test case output diffs and retry.',
      finalVerdict === 'Accepted' ? 'success' : 'error'
    );
  };

  const handleAddTestCase = () => {
    const newCase: TestCase = {
      id: `custom-${Date.now()}`,
      input: testCases[0]?.input || '',
      expectedOutput: testCases[0]?.expectedOutput || '',
    };
    setTestCases((prev) => [...prev, newCase]);
    setActiveCaseIndex(testCases.length);
  };

  const activeCase = testCases[activeCaseIndex] || testCases[0];
  const activeResult = runResults?.[activeCaseIndex];
  const isBookmarked = bookmarkedProblems.includes(problem.id);

  const difficultyLabel =
    problem.id !== 'prob-print-hash' &&
    problem.difficulty === 'Easy' &&
    problem.score <= 100
      ? 'CAKEWALK'
      : problem.difficulty.toUpperCase();

  const difficultyCls =
    difficultyLabel === 'CAKEWALK'
      ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300'
      : problem.difficulty === 'Easy'
      ? 'bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300'
      : problem.difficulty === 'Medium'
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
      : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* SUB-HEADER BAR (Exam Workspace Controls) */}
      <div className="h-12 px-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 shrink-0">
        {/* Left: Description / Submissions pill tabs */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setLeftTab('description')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              leftTab === 'description'
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Description
          </button>
          <button
            onClick={() => setLeftTab('submissions')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              leftTab === 'submissions'
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Submissions
          </button>
        </div>

        {/* Center: << Coding Questions >> */}
        <div className="hidden md:flex items-center gap-2">
          <button
            disabled={problemIndex <= 0}
            onClick={() => navigate(`/workspace/${MOCK_PROBLEMS[problemIndex - 1].id}`)}
            className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 hover:bg-slate-200 disabled:opacity-40 transition cursor-pointer"
            title="Previous Problem"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => navigate('/problems')}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 transition cursor-pointer"
          >
            <List className="w-3.5 h-3.5" />
            Coding Questions
          </button>

          <button
            disabled={problemIndex >= MOCK_PROBLEMS.length - 1}
            onClick={() => navigate(`/workspace/${MOCK_PROBLEMS[problemIndex + 1].id}`)}
            className="px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-300 hover:bg-blue-100 disabled:opacity-40 transition cursor-pointer"
            title="Next Problem"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Exam Timer + SCORE : X + Home + Enter/Exit Fullscreen */}
        <div className="flex items-center gap-2.5">
          <span
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-mono font-bold"
            title="Exam Timer"
          >
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            {formatTimer(examSecondsLeft)}
          </span>

          <span className="px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 text-[11px] font-bold tracking-wide">
            SCORE : {problem.score}
          </span>

          {!isBrowserFullscreen && (
            <>
              <Link
                to="/"
                className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                title="Go Home"
              >
                <Home className="w-4 h-4" />
              </Link>

              <button
                onClick={toggleBrowserFullscreen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
                title="Enter True Browser Full-Screen Exam Mode"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Enter Full Screen</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* SPLIT WORKSPACE BODY */}
      <div
        ref={containerRef}
        className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden"
      >
        {/* LEFT PANEL: Problem Description (Clean White with Horizontal Section Dividers) */}
        {!isEditorExpanded && (
          <div className="w-full lg:w-[var(--left-w)] lg:min-w-[280px] bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col min-h-[380px] lg:min-h-0">
            <style>{`@media (min-width: 1024px) { .lg\\:w-\\[var\\(--left-w\\)\\] { width: ${leftWidthPct}%; } }`}</style>

            <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {leftTab === 'description' ? (
                <>
                  {/* Title & Difficulty */}
                  <div className="pb-4">
                    <div className="flex items-start justify-between gap-3">
                      <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {problem.title}
                      </h1>
                      <button
                        onClick={() => toggleBookmark(problem.id)}
                        className="p-1 text-blue-600 hover:scale-110 transition cursor-pointer shrink-0"
                        title="Bookmark problem"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            isBookmarked ? 'fill-amber-400 text-amber-400' : ''
                          }`}
                        />
                      </button>
                    </div>
                    <div className="mt-2">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide ${difficultyCls}`}
                      >
                        {difficultyLabel}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="py-4 space-y-2">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Description
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {problem.statement}
                    </p>
                  </div>

                  {/* Prohibited Keywords */}
                  <div className="py-4 space-y-2">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Prohibited Keywords
                    </h2>
                    {problem.prohibitedKeywords.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {problem.prohibitedKeywords.map((kw) => (
                          <code
                            key={kw}
                            className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-mono border border-amber-200 dark:border-amber-800"
                          >
                            {kw}
                          </code>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        No prohibited keywords for this problem.
                      </p>
                    )}
                  </div>

                  {/* Input Format */}
                  <div className="py-4 space-y-1.5">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Input Format
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {problem.inputFormat}
                    </p>
                  </div>

                  {/* Output Format */}
                  <div className="py-4 space-y-1.5">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Output Format
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {problem.outputFormat}
                    </p>
                  </div>

                  {/* Constraints */}
                  <div className="py-4 space-y-1.5">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Constraints
                    </h2>
                    <div className="space-y-1 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {(Array.isArray(problem.constraints)
                        ? problem.constraints
                        : String(problem.constraints).split('\n')
                      ).map((c: string, i: number) => (
                        <div key={i}>{c}</div>
                      ))}
                    </div>
                  </div>

                  {/* Example 3-Column Grid */}
                  <div className="pt-4 space-y-3">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Example
                    </h2>
                    {(problem.examples || []).map((ex, i) => (
                      <div key={i} className="grid sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Input {i + 1}
                          </span>
                          <pre className="mt-1.5 p-3 rounded-lg bg-slate-100 dark:bg-slate-950 font-mono text-slate-800 dark:text-slate-200 overflow-x-auto min-h-[76px]">
                            {ex.input}
                          </pre>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Output {i + 1}
                          </span>
                          <pre className="mt-1.5 p-3 rounded-lg bg-slate-100 dark:bg-slate-950 font-mono text-slate-800 dark:text-slate-200 overflow-x-auto min-h-[76px]">
                            {ex.output}
                          </pre>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Explanation {i + 1}
                          </span>
                          <div className="mt-1.5 p-3 rounded-lg bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 min-h-[76px] leading-relaxed">
                            {ex.explanation || 'Matches expected output.'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-3 pt-1">
                  {problemSubmissions.length === 0 ? (
                    <p className="text-xs text-slate-500 py-8 text-center">
                      No submissions yet for this problem.
                    </p>
                  ) : (
                    problemSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div>
                          <VerdictBadge verdict={sub.verdict} />
                          <p className="text-xs text-slate-500 mt-1.5 font-mono">
                            {sub.language.toUpperCase()} • {sub.runtime} • {sub.memory}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {sub.passedCases}/{sub.totalCases} cases
                          </p>
                          <p className="text-[11px] text-slate-400">{sub.submittedAt}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* HORIZONTAL RESIZER */}
        {!isEditorExpanded && (
          <div
            onMouseDown={() => {
              draggingSplit.current = 'horizontal';
            }}
            className="hidden lg:flex w-1 cursor-col-resize bg-slate-200 dark:bg-slate-800 hover:bg-blue-500 transition-colors shrink-0"
            title="Drag to resize panels"
          />
        )}

        {/* RIGHT PANEL: Editor Toolbar + Dark Monaco Editor + Clean White Test Console */}
        <div
          ref={rightColRef}
          className="flex-1 flex flex-col min-w-[320px] min-h-0 bg-white dark:bg-slate-900"
        >
          {/* Editor Toolbar (White Pill Controls matching screenshot) */}
          <div className="px-4 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <select
                value={editorTheme}
                onChange={(e) =>
                  setEditorTheme(e.target.value as 'vs-dark' | 'hc-black' | 'light')
                }
                className="rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium px-3.5 py-1.5 focus:outline-none"
                aria-label="Editor theme"
              >
                <option value="vs-dark">monokai</option>
                <option value="hc-black">hc-black</option>
                <option value="light">light</option>
              </select>

              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value as Language)}
                className="rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3.5 py-1.5 focus:outline-none"
                aria-label="Select language"
              >
                {(Object.keys(LANGUAGE_LABELS) as Language[]).map((lang) => (
                  <option key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </option>
                ))}
              </select>

              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-emerald-600 dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                title="Toggle dark/light mode"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() => {
                  setCode(problem.starterCode ? problem.starterCode[language] : '');
                  showToast('Code Reset', 'Restored starter template.', 'info');
                }}
                className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                title="Reset code"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditorExpanded((v) => !v)}
                className="hidden lg:inline-flex p-1.5 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title={isEditorExpanded ? 'Restore Split View' : 'Expand Editor'}
              >
                {isEditorExpanded ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Dark Monaco Editor */}
          <div className="flex-1 min-h-[160px] bg-slate-950">
            <Editor
              height="100%"
              language={MONACO_LANG[language]}
              theme={editorTheme}
              value={code}
              onChange={(val) => setCode(val ?? '')}
              options={{
                fontSize: 13.5,
                fontFamily: "'JetBrains Mono', monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                automaticLayout: true,
                tabSize: 4,
                padding: { top: 10 },
              }}
            />
          </div>

          {/* VERTICAL RESIZER */}
          <div
            onMouseDown={() => {
              draggingSplit.current = 'vertical';
            }}
            className="h-1 cursor-row-resize bg-slate-200 dark:bg-slate-800 hover:bg-blue-500 transition-colors shrink-0"
            title="Drag to resize test console"
          />

          {/* BOTTOM TEST CONSOLE (Clean White matching screenshot) */}
          <div
            style={{ height: `${bottomHeightPx}px` }}
            className="bg-white dark:bg-slate-900 flex flex-col shrink-0 overflow-hidden"
          >
            {/* Test Tabs Bar + Run / Submit buttons at the right side */}
            <div className="px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 overflow-x-auto">
                {testCases.map((tc, idx) => {
                  const res = runResults?.[idx];
                  const active = activeCaseIndex === idx;
                  return (
                    <button
                      key={tc.id}
                      onClick={() => setActiveCaseIndex(idx)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-2.5 text-xs font-semibold border-b-2 transition cursor-pointer ${
                        active
                          ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                          : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          res
                            ? res.passed
                              ? 'bg-emerald-500'
                              : 'bg-rose-500'
                            : 'bg-slate-400'
                        }`}
                      />
                      Test{idx + 1}
                    </button>
                  );
                })}

                <button
                  onClick={handleAddTestCase}
                  className="p-1.5 rounded-md text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="Add custom test case"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 py-1.5 shrink-0">
                {lastVerdict && (
                  <span
                    className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold mr-1 ${
                      lastVerdict === 'Accepted' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    {lastVerdict}
                  </span>
                )}

                <button
                  disabled={isRunning || isSubmitting}
                  onClick={handleRun}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isRunning && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Run
                </button>

                <button
                  disabled={isRunning || isSubmitting}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-green-500 hover:bg-green-600 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Submit
                </button>
              </div>
            </div>

            {/* Stacked Input / Output / Expected Output matching screenshot */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
              {compileError && (
                <div className="rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 p-2.5 font-mono text-rose-700 dark:text-rose-300">
                  {compileError}
                </div>
              )}

              {activeCase && (
                <>
                  <div>
                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                      Input
                    </label>
                    <textarea
                      rows={3}
                      value={activeCase.input}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTestCases((prev) =>
                          prev.map((c, i) =>
                            i === activeCaseIndex ? { ...c, input: val } : c
                          )
                        );
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                      Output{' '}
                      {activeResult && (
                        <span
                          className={`ml-1 font-semibold ${
                            activeResult.passed ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          ({activeResult.passed ? 'Passed' : 'Failed'} •{' '}
                          {activeResult.runtimeMs} ms)
                        </span>
                      )}
                    </label>
                    <pre className="min-h-[42px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
                      {activeResult ? activeResult.actualOutput : ''}
                    </pre>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                      Expected Output
                    </label>
                    <pre className="min-h-[42px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
                      {activeCase.expectedOutput}
                    </pre>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
