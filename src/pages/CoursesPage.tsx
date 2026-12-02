import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  LayoutGrid,
  List,
  Search,
  Star,
} from 'lucide-react';
import { MOCK_COURSES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { EmptyState, Pagination } from '../components/UI';

export const CoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const { enrolledCourseIds, enrollCourse } = useApp();
  const [activeTab, setActiveTab] = useState<'my' | 'explore'>('my');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const myCourses = useMemo(
    () =>
      MOCK_COURSES.filter(
        (c) =>
          enrolledCourseIds.includes(c.id) &&
          c.title.toLowerCase().includes(search.toLowerCase())
      ),
    [enrolledCourseIds, search]
  );

  const exploreCourses = useMemo(
    () =>
      MOCK_COURSES.filter((c) =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
      ),
    [search]
  );

  const activeList = activeTab === 'my' ? myCourses : exploreCourses;
  const totalPages = Math.max(1, Math.ceil(activeList.length / itemsPerPage));
  const safePage = Math.min(page, totalPages);
  const paginated = activeList.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Courses</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Access your enrolled campus bootcamps or explore new interview preparation tracks.
          </p>
        </div>

        {/* Tabs */}
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 self-start">
          <button
            onClick={() => {
              setActiveTab('my');
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'my'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            My Courses ({enrolledCourseIds.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('explore');
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              activeTab === 'explore'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Explore ({MOCK_COURSES.length})
          </button>
        </div>
      </div>

      {/* Filter & View Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search courses by title or topic..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              viewMode === 'list'
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <List className="w-4 h-4" />
            List
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              viewMode === 'grid'
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Grid
          </button>
        </div>
      </div>

      {/* Content */}
      {paginated.length === 0 ? (
        <EmptyState
          title="No matching courses found"
          description="Try clearing your search filter or switch to the Explore tab to enroll in a new course."
          action={
            <button
              onClick={() => {
                setSearch('');
                setActiveTab('explore');
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
            >
              Browse All Courses
            </button>
          }
        />
      ) : viewMode === 'list' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5 w-20">S.No</th>
                  <th className="py-3.5 px-5">Course Name</th>
                  <th className="py-3.5 px-5 hidden md:table-cell">Instructor</th>
                  <th className="py-3.5 px-5 hidden sm:table-cell">Modules</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {paginated.map((course, idx) => {
                  const isEnrolled = enrolledCourseIds.includes(course.id);
                  const serial = (safePage - 1) * itemsPerPage + idx + 1;
                  return (
                    <tr
                      key={course.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="py-4 px-5 font-mono text-xs text-slate-500">
                        {String(serial).padStart(2, '0')}
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${course.thumbnailGradient} text-white flex items-center justify-center shrink-0 font-bold text-xs`}
                          >
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {course.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {course.shortDescription}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5 hidden md:table-cell text-slate-600 dark:text-slate-300 text-xs">
                        {course.instructor}
                      </td>
                      <td className="py-4 px-5 hidden sm:table-cell text-xs text-slate-600 dark:text-slate-300">
                        {course.chaptersCount} Chapters • {course.lessonsCount} Lessons
                      </td>
                      <td className="py-4 px-5 text-right">
                        {isEnrolled ? (
                          <button
                            onClick={() => navigate(`/courses/${course.id}`)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
                          >
                            Open
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              enrollCourse(course.id, course.title, course.price);
                              navigate(`/courses/${course.id}`);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-xs font-semibold transition cursor-pointer"
                          >
                            Enroll (₹{course.price})
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={activeList.length}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={(n) => {
              setItemsPerPage(n);
              setPage(1);
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginated.map((course) => {
              const isEnrolled = enrolledCourseIds.includes(course.id);
              return (
                <div
                  key={course.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs flex flex-col"
                >
                  <div
                    className={`h-32 bg-gradient-to-br ${course.thumbnailGradient} p-4 flex flex-col justify-between text-white`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20">
                        {course.level}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                        {course.rating}
                      </span>
                    </div>
                    <h3 className="text-base font-bold">{course.title}</h3>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {course.shortDescription}
                    </p>
                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {course.chaptersCount} Chapters • {course.duration}
                      </span>
                      {isEnrolled ? (
                        <button
                          onClick={() => navigate(`/courses/${course.id}`)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Open
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            enrollCourse(course.id, course.title, course.price);
                            navigate(`/courses/${course.id}`);
                          }}
                          className="px-4 py-2 rounded-xl border border-blue-600 text-blue-600 text-xs font-semibold hover:bg-blue-50 cursor-pointer"
                        >
                          Enroll Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={activeList.length}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={(n) => {
                setItemsPerPage(n);
                setPage(1);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
