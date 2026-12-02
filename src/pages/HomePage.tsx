import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  Database,
  ExternalLink,
  Flame,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { MOCK_COURSES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { enterBrowserFullscreen } from '../utils/fullscreen';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { enrolledCourseIds, enrollCourse } = useApp();

  const featuredCourses = MOCK_COURSES.filter((c) =>
    [
      'klu-y25-java-bootcamp',
      'target-leetcode-hard',
      'amazon-mock-tests',
      'mysql-for-interviews',
    ].includes(c.id)
  );

  return (
    <div className="min-h-screen bg-[#1E1E1E] text-white space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#414141] bg-[#1E1E1E]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,140,50,0.12),_transparent_55%)] pointer-events-none" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 items-center relative">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Compete. Code. Conquer.
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1]">
              Level Up Your Algorithmic Mastery with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8C32] to-[#FF6B00]">
                DevArena.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#B8B8B8] leading-relaxed max-w-xl">
              Your Ultimate Developer Playground. Combining algorithmic practice, live competitive arenas, sub-second multi-language sandbox execution, and authentic full-screen exam mode.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                onClick={() => navigate('/problems')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF8C32] to-[#FF6B00] hover:opacity-90 text-black font-extrabold text-sm shadow-lg shadow-orange-500/20 transition cursor-pointer"
              >
                Start Solving Problems
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/practice')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#414141] bg-[#252525] hover:bg-[#303030] text-white font-bold text-sm transition cursor-pointer"
              >
                <Flame className="w-4 h-4 text-[#FF8C32]" />
                SDE Practice Sheets
              </button>
              <button
                onClick={() => {
                  void enterBrowserFullscreen();
                  navigate('/compiler');
                }}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl border border-[#414141] bg-[#252525] hover:border-[#FF8C32]/50 text-[#B8B8B8] hover:text-white font-semibold text-sm transition cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-[#FF8C32]" />
                Compiler Studio
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#414141] max-w-lg">
              <div>
                <p className="text-2xl font-black text-white">30+</p>
                <p className="text-xs text-[#B8B8B8]">Curated DSA Problems</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#FF8C32]">100%</p>
                <p className="text-xs text-[#B8B8B8]">True Fullscreen Mode</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">Neon DB</p>
                <p className="text-xs text-[#B8B8B8]">Prisma 27 Relational Entities</p>
              </div>
            </div>
          </motion.div>

          {/* Right Preview Card: Problem of the Day */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-[#414141] bg-[#252525] p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#414141]">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#FF8C32]" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Problem of the Day
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF8C32]/20 text-[#FF8C32] border border-[#FF8C32]/30">
                  Daily Challenge
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-white">Print Hash Of String</h3>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-950/70 text-emerald-400 border border-emerald-500/30">
                    Cakewalk (15 pts)
                  </span>
                </div>
                <p className="text-xs text-[#B8B8B8] mt-2 leading-relaxed">
                  Given string S, compute polynomial rolling hash with base B and prime modulo M using Horner&apos;s modular arithmetic.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#1E1E1E] border border-[#414141] font-mono text-xs text-[#B8B8B8] space-y-1">
                <div className="text-[10px] text-[#FF8C32]">Sample Input:</div>
                <div className="text-white">3\nbeingzer0\n31\n1000000007</div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="text-xs text-[#B8B8B8]">
                  Companies: <strong className="text-white">Amazon, Google, Meta</strong>
                </div>
                <Link
                  to="/workspace/prob-print-hash"
                  onClick={() => void enterBrowserFullscreen()}
                  className="px-4 py-2 rounded-xl bg-[#FF8C32] text-black font-extrabold text-xs hover:opacity-90 transition flex items-center gap-1.5 shadow-md"
                >
                  Solve Now
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="px-3 py-1 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider">
            Engineered For Excellence
          </span>
          <h2 className="text-3xl font-extrabold text-white mt-3">
            Why Competitive Coders Prefer DevArena
          </h2>
          <p className="text-xs sm:text-sm text-[#B8B8B8] mt-2">
            Combining the competitive rigor of Codeforces and LeetCode with university bootcamp workflows.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-[#414141] bg-[#252525] hover:border-[#FF8C32]/50 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Sub-Second Multi-Lang Compiler</h3>
            <p className="text-xs text-[#B8B8B8] leading-relaxed">
              Real code execution against sample inputs and server-side hidden test cases. Evaluates Java, C++, Python, and JS with exact time limits and syntax validation.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-[#414141] bg-[#252525] hover:border-[#FF8C32]/50 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Neon PostgreSQL & Prisma ORM</h3>
            <p className="text-xs text-[#B8B8B8] leading-relaxed">
              Industrial-grade serverless PostgreSQL data layer with 27 models covering users, test cases, submissions, ratings, and course progress.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-[#414141] bg-[#252525] hover:border-[#FF8C32]/50 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Three Distinct Login Systems</h3>
            <p className="text-xs text-[#B8B8B8] leading-relaxed">
              Dedicated role portals for Students (practice & submit), Problem Managers (author questions & hidden tests), and Admins (platform governance & RBAC).
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-white">Structured Learning Tracks</h2>
            <p className="text-xs text-[#B8B8B8] mt-1">From core fundamentals to company-specific mock rounds</p>
          </div>
          <Link
            to="/courses"
            className="text-xs font-bold text-[#FF8C32] hover:underline flex items-center gap-1"
          >
            View All Tracks
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCourses.map((course) => {
            const isEnrolled = enrolledCourseIds.includes(course.id);
            return (
              <div
                key={course.id}
                className="rounded-2xl border border-[#414141] bg-[#252525] overflow-hidden flex flex-col justify-between hover:border-[#FF8C32]/40 transition group"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#1E1E1E] text-[#FF8C32] border border-[#414141]">
                      {course.tags[0] || 'Track'}
                    </span>
                    <span className="text-[11px] text-[#B8B8B8] font-mono">
                      {course.duration}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-sm group-hover:text-[#FF8C32] transition line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-[#B8B8B8] line-clamp-2">{course.shortDescription}</p>
                </div>

                <div className="p-5 pt-0 border-t border-[#414141]/60 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-black text-white">
                      {course.price === 0 ? 'FREE' : `₹${course.price}`}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      if (!isEnrolled) {
                        enrollCourse(course.id, course.title, course.price);
                      }
                      navigate(`/courses/${course.id}`);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      isEnrolled
                        ? 'bg-[#1E1E1E] text-white border border-[#414141]'
                        : 'bg-[#FF8C32] text-black hover:opacity-90'
                    }`}
                  >
                    {isEnrolled ? 'Continue' : 'Enroll'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
