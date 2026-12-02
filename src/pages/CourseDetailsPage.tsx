import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  FileText,
  Home,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import { KLU_CHAPTERS, MOCK_COURSES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { ContestsSection } from './ContestsPage';
import { enterBrowserFullscreen } from '../utils/fullscreen';

export const CourseDetailsPage: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { completedLessons, toggleLessonComplete } = useApp();

  const course =
    MOCK_COURSES.find((c) => c.id === courseId) || MOCK_COURSES[0];

  const [activeTab, setActiveTab] = useState<'chapters' | 'contests'>('chapters');
  const [expandedChapters, setExpandedChapters] = useState<string[]>(['ch-1', 'ch-4']);

  const allLessons = useMemo(
    () =>
      KLU_CHAPTERS.flatMap((ch) =>
        ch.lessons.map((les) => ({ ...les, chapterTitle: ch.title, chapterNumber: ch.number }))
      ),
    []
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string>(allLessons[0].id);

  const selectedIndex = allLessons.findIndex((l) => l.id === selectedLessonId);
  const currentLesson = allLessons[selectedIndex] || allLessons[0];

  const completedCount = allLessons.filter((l) =>
    completedLessons.includes(l.id)
  ).length;
  const totalLessons = allLessons.length;
  const progressPercent = Math.round((completedCount / totalLessons) * 100);

  const toggleChapter = (id: string) => {
    setExpandedChapters((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Breadcrumb + Header Banner */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div
          className={`bg-gradient-to-r ${course.thumbnailGradient} px-6 py-7 text-white`}
        >
          <div className="flex items-center gap-2 text-xs text-white/85 mb-3">
            <Link to="/" className="hover:text-white inline-flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              Home
            </Link>
            <span>/</span>
            <Link to="/courses" className="hover:text-white">
              Courses
            </Link>
            <span>/</span>
            <span className="font-semibold text-white">{course.title}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {course.title}
              </h1>
              <p className="text-sm text-white/90 mt-1.5 max-w-2xl">
                {course.fullDescription}
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-4 min-w-[260px] border border-white/20">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span>Course Progress</span>
                <span>
                  {completedCount} / {totalLessons} lessons ({progressPercent}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="px-6 flex items-center gap-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <button
            onClick={() => setActiveTab('chapters')}
            className={`inline-flex items-center gap-2 py-3.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
              activeTab === 'chapters'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Chapters ({KLU_CHAPTERS.length})
          </button>

          <button
            onClick={() => setActiveTab('contests')}
            className={`inline-flex items-center gap-2 py-3.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
              activeTab === 'contests'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" />
            Contests
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'chapters' ? (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Expandable Chapters Accordion */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
            {KLU_CHAPTERS.map((chapter) => {
              const isOpen = expandedChapters.includes(chapter.id);
              const chDone = chapter.lessons.filter((l) =>
                completedLessons.includes(l.id)
              ).length;
              return (
                <div key={chapter.id}>
                  <button
                    onClick={() => toggleChapter(chapter.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                          {chapter.number}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {chapter.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {chDone}/{chapter.lessons.length} completed
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 space-y-1">
                      {chapter.lessons.map((lesson) => {
                        const done = completedLessons.includes(lesson.id);
                        const active = selectedLessonId === lesson.id;
                        return (
                          <div
                            key={lesson.id}
                            onClick={() => setSelectedLessonId(lesson.id)}
                            className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition ${
                              active
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleLessonComplete(lesson.id);
                                }}
                                className="shrink-0"
                                title="Toggle completion"
                              >
                                {done ? (
                                  <CheckCircle2
                                    className={`w-4 h-4 ${
                                      active ? 'text-emerald-300' : 'text-emerald-500'
                                    }`}
                                  />
                                ) : (
                                  <Circle
                                    className={`w-4 h-4 ${
                                      active ? 'text-blue-200' : 'text-slate-400'
                                    }`}
                                  />
                                )}
                              </button>
                              <span className="text-xs font-medium truncate">
                                {lesson.title}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] font-mono shrink-0 ${
                                active ? 'text-blue-100' : 'text-slate-400'
                              }`}
                            >
                              {lesson.duration}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Lesson Viewer */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  Chapter {currentLesson.chapterNumber}: {currentLesson.chapterTitle}
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {currentLesson.title}
                </h2>
              </div>

              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={completedLessons.includes(currentLesson.id)}
                  onChange={() => toggleLessonComplete(currentLesson.id)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                Mark as Completed
              </label>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentLesson.description}
            </p>

            {/* Video Placeholder */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 aspect-video flex flex-col items-center justify-center text-center p-6 text-white relative overflow-hidden">
              <div className="w-16 h-16 rounded-full bg-blue-600/90 hover:bg-blue-500 flex items-center justify-center shadow-lg transition cursor-pointer mb-3">
                <PlayCircle className="w-8 h-8" />
              </div>
              <p className="text-sm font-semibold">
                {currentLesson.videoTitle || currentLesson.title}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                HD Video Lecture Placeholder • Duration {currentLesson.duration}
              </p>
            </div>

            {/* PDF / Resource or Practice Problem Placeholder */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {currentLesson.pdfName || 'Lecture_Notes_Summary.pdf'}
                    </p>
                    <p className="text-[11px] text-slate-500">PDF Resource • 1.8 MB</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                  Preview
                </span>
              </div>

              {currentLesson.problemId ? (
                <button
                  onClick={() => {
                    void enterBrowserFullscreen();
                    navigate(`/workspace/${currentLesson.problemId}`);
                  }}
                  className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 p-4 flex items-center justify-between gap-3 hover:bg-blue-100 dark:hover:bg-blue-950 transition text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Code2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-blue-900 dark:text-blue-200">
                        Open Coding Lab
                      </p>
                      <p className="text-[11px] text-blue-700 dark:text-blue-400">
                        Solve in Monaco Workspace
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-600" />
                </button>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Concept Checkpoint
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Mark lesson complete when ready
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Prev / Next Lesson Controls */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                disabled={selectedIndex <= 0}
                onClick={() => setSelectedLessonId(allLessons[selectedIndex - 1].id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous Lesson
              </button>

              <button
                disabled={selectedIndex >= allLessons.length - 1}
                onClick={() => setSelectedLessonId(allLessons[selectedIndex + 1].id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next Lesson
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <ContestsSection embedded />
      )}
    </div>
  );
};
