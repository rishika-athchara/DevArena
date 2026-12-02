import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Code2,
  Flame,
  Home,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  QrCode,
  Search,
  Send,
  Shield,
  ShieldAlert,
  Sun,
  Terminal,
  Trophy,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { enterBrowserFullscreen } from '../utils/fullscreen';
import { Role } from '../types';
import { DevArenaLogo } from './DevArenaLogo';

const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Problems', to: '/problems', icon: Code2 },
  { label: 'Submissions', to: '/submissions', icon: Send },
  { label: 'Contests', to: '/contests', icon: Trophy },
  { label: 'Courses', to: '/courses', icon: Layers },
  { label: 'Compiler', to: '/compiler', icon: Terminal },
  { label: 'Leaderboard', to: '/leaderboard', icon: Flame },
  { label: 'Discuss', to: '/discuss', icon: MessageSquare },
];

export const Navbar: React.FC = () => {
  const {
    isAuthenticated,
    student,
    theme,
    toggleTheme,
    logout,
    bookmarkedProblems,
    isBrowserFullscreen,
    currentUserRole,
    setCurrentUserRole,
    notifications,
    markNotificationRead,
    clearNotifications,
  } = useApp();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDropdownOpen(false);
      }
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(target)) {
        setRoleDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/problems?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 h-16 border-b border-[#414141] bg-[#1E1E1E]/95 backdrop-blur-md text-white transition-colors">
        <div className="w-full h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: DevArena Branding */}
          <Link to="/" className="flex items-center shrink-0 group">
            <DevArenaLogo
              variant="dark"
              size="md"
              showWordmark
              showTagline
              tagline="Compete. Code. Conquer."
            />
          </Link>

          {/* Center: Navigation Links (hidden in browser fullscreen exam mode) */}
          {!isBrowserFullscreen && (
            <nav className="hidden xl:flex items-center gap-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => {
                      if (item.to === '/compiler') {
                        void enterBrowserFullscreen();
                      }
                    }}
                    className={({ isActive }) =>
                      `relative px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap ${
                        isActive
                          ? 'text-[#FF8C32] bg-[#252525] font-semibold'
                          : 'text-[#B8B8B8] hover:text-white hover:bg-[#252525]/80'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="absolute bottom-0.5 left-2.5 right-2.5 h-0.5 rounded-full bg-gradient-to-r from-[#FF8C32] to-[#FF6B00]" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          )}

          {/* Right: Search, Notifications, Role Badge, Theme, User Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search Button */}
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-lg border border-[#414141] bg-[#252525] text-[#B8B8B8] hover:text-white hover:border-[#FF8C32]/50 transition text-xs flex items-center gap-2"
              title="Search problems & topics"
            >
              <Search className="w-4 h-4" />
              <span className="hidden md:inline text-xs text-[#B8B8B8]">Search...</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-[#1E1E1E] text-[10px] text-[#B8B8B8] border border-[#414141]">
                /
              </kbd>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifDropdownRef}>
              <button
                onClick={() => setNotifDropdownOpen((o) => !o)}
                className="relative p-2 rounded-lg border border-[#414141] bg-[#252525] text-[#B8B8B8] hover:text-white hover:border-[#FF8C32]/50 transition"
                title="Notifications"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF8C32] text-black font-extrabold text-[10px] flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#414141] bg-[#252525] shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#414141]">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#FF8C32]" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">
                        Notifications ({notifications.length})
                      </span>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={clearNotifications}
                        className="text-[11px] text-[#FF8C32] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-xs text-[#B8B8B8]">
                        No notifications right now.
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => markNotificationRead(item.id)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                            item.read
                              ? 'bg-[#1E1E1E]/50 border-transparent text-[#B8B8B8]'
                              : 'bg-[#303030] border-[#FF8C32]/40 text-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1 mb-1">
                            <span className="text-xs font-semibold">{item.title}</span>
                            <span className="text-[10px] text-[#B8B8B8] shrink-0">{item.time}</span>
                          </div>
                          <p className="text-[11px] text-[#B8B8B8] line-clamp-2">{item.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role Switcher Pill */}
            <div className="relative" ref={roleDropdownRef}>
              <button
                onClick={() => setRoleDropdownOpen((o) => !o)}
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                  currentUserRole === 'ADMIN'
                    ? 'bg-purple-950/60 border-purple-500/50 text-purple-300'
                    : currentUserRole === 'MANAGER'
                    ? 'bg-blue-950/60 border-blue-500/50 text-blue-300'
                    : 'bg-[#FF8C32]/10 border-[#FF8C32]/40 text-[#FF8C32]'
                }`}
                title="Switch platform role"
              >
                {currentUserRole === 'ADMIN' ? (
                  <ShieldAlert className="w-3.5 h-3.5" />
                ) : currentUserRole === 'MANAGER' ? (
                  <Shield className="w-3.5 h-3.5" />
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
                <span>{currentUserRole}</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#414141] bg-[#252525] shadow-2xl p-1.5 z-50">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Switch Account Role
                  </div>
                  {(['USER', 'MANAGER', 'ADMIN'] as Role[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        setCurrentUserRole(r);
                        setRoleDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                        currentUserRole === r
                          ? 'bg-[#FF8C32] text-black font-bold'
                          : 'text-[#B8B8B8] hover:text-white hover:bg-[#303030]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {r === 'ADMIN' ? (
                          <ShieldAlert className="w-3.5 h-3.5" />
                        ) : r === 'MANAGER' ? (
                          <Shield className="w-3.5 h-3.5" />
                        ) : (
                          <User className="w-3.5 h-3.5" />
                        )}
                        {r}
                      </span>
                      {currentUserRole === r && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                  {(currentUserRole === 'ADMIN' || currentUserRole === 'MANAGER') && (
                    <div className="mt-1 pt-1 border-t border-[#414141]">
                      {currentUserRole === 'ADMIN' && (
                        <Link
                          to="/admin"
                          onClick={() => setRoleDropdownOpen(false)}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-purple-300 hover:bg-purple-900/30 rounded-lg"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          Admin Console
                        </Link>
                      )}
                      <Link
                        to="/manager"
                        onClick={() => setRoleDropdownOpen(false)}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-blue-300 hover:bg-blue-900/30 rounded-lg"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Manager Portal
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-[#414141] bg-[#252525] text-[#B8B8B8] hover:text-white hover:border-[#FF8C32]/50 transition"
              title="Toggle Theme"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FF8C32]" />
              ) : (
                <Moon className="w-4 h-4 text-slate-300" />
              )}
            </button>

            {/* User Profile Dropdown or Login/Register when logged out */}
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl border border-[#414141] bg-[#252525] hover:border-[#FF8C32]/50 transition"
                >
                  {/* Avatar with initial badge */}
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF8C32] to-[#FF6B00] text-black font-extrabold text-xs flex items-center justify-center shadow-xs">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left leading-tight">
                    <div className="text-xs font-semibold text-white truncate max-w-[140px]">
                      {student.username}
                    </div>
                    <div className="text-[10px] text-[#B8B8B8]">{student.studentId}</div>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#B8B8B8] transition-transform ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#414141] bg-[#252525] shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-4 py-2.5 border-b border-[#414141]">
                      <p className="text-sm font-bold text-white">{student.name}</p>
                      <p className="text-xs text-[#B8B8B8] font-mono truncate">{student.username}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF8C32]/20 text-[#FF8C32] font-semibold border border-[#FF8C32]/30">
                          {currentUserRole}
                        </span>
                        <span className="text-[10px] text-[#B8B8B8]">Rating: {student.rating}</span>
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          navigate('/profile');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#B8B8B8] hover:text-white hover:bg-[#303030] transition"
                      >
                        <User className="w-4 h-4 text-[#FF8C32]" />
                        User Dashboard & Profile
                      </button>

                      {currentUserRole === 'ADMIN' && (
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            navigate('/admin');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-purple-300 hover:bg-purple-900/30 transition"
                        >
                          <ShieldAlert className="w-4 h-4 text-purple-400" />
                          Admin Dashboard
                        </button>
                      )}

                      {(currentUserRole === 'ADMIN' || currentUserRole === 'MANAGER') && (
                        <button
                          onClick={() => {
                            setDropdownOpen(false);
                            navigate('/manager');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-blue-300 hover:bg-blue-900/30 transition"
                        >
                          <Layers className="w-4 h-4 text-blue-400" />
                          Manager Portal
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          navigate('/practice');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#B8B8B8] hover:text-white hover:bg-[#303030] transition"
                      >
                        <Flame className="w-4 h-4 text-[#FF8C32]" />
                        SDE Practice Sheets
                      </button>

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          navigate('/bookmarks');
                        }}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm text-[#B8B8B8] hover:text-white hover:bg-[#303030] transition"
                      >
                        <span className="flex items-center gap-2.5">
                          <Bookmark className="w-4 h-4 text-amber-500" />
                          Bookmarked Problems
                        </span>
                        <span className="text-xs px-1.5 py-0.5 rounded-md bg-[#1E1E1E] text-[#B8B8B8] font-medium border border-[#414141]">
                          {bookmarkedProblems.length}
                        </span>
                      </button>

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          navigate('/submissions');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#B8B8B8] hover:text-white hover:bg-[#303030] transition"
                      >
                        <Send className="w-4 h-4 text-emerald-500" />
                        My Submissions
                      </button>

                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          setQrOpen(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#B8B8B8] hover:text-white hover:bg-[#303030] transition"
                      >
                        <QrCode className="w-4 h-4 text-violet-400" />
                        Student Attendance QR
                      </button>
                    </div>

                    <div className="border-t border-[#414141] pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-rose-400 hover:bg-rose-950/40 transition"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#414141] bg-[#252525] text-xs font-semibold text-white hover:border-[#FF8C32] transition"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FF8C32]" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/login?mode=register"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#FF8C32] to-[#FF6B00] text-xs font-bold text-black hover:opacity-90 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="xl:hidden p-2 rounded-lg border border-[#414141] bg-[#252525] text-[#B8B8B8] hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-b border-[#414141] bg-[#1E1E1E] px-4 py-3 space-y-1 shadow-2xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => {
                    setMobileOpen(false);
                    if (item.to === '/compiler') {
                      void enterBrowserFullscreen();
                    }
                  }}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#252525] text-[#FF8C32] font-bold border border-[#FF8C32]/40'
                        : 'text-[#B8B8B8] hover:text-white hover:bg-[#252525]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}

            {/* Mobile Role Switcher */}
            <div className="pt-2 border-t border-[#414141] flex items-center justify-between text-xs px-2">
              <span className="text-[#B8B8B8]">Platform Role:</span>
              <div className="flex gap-1.5">
                {(['USER', 'MANAGER', 'ADMIN'] as Role[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setCurrentUserRole(r)}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      currentUserRole === r
                        ? 'bg-[#FF8C32] text-black border-[#FF8C32]'
                        : 'bg-[#252525] text-[#B8B8B8] border-[#414141]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Global Search Dialog Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-[#414141] bg-[#252525] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="absolute left-3 w-5 h-5 text-[#B8B8B8]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coding problems, algorithms, contests..."
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#1E1E1E] border border-[#414141] text-white placeholder-[#B8B8B8] text-sm focus:outline-none focus:border-[#FF8C32]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="absolute right-3 p-1 rounded-lg text-[#B8B8B8] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#B8B8B8]">
              <span className="font-semibold text-white">Suggested:</span>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/problems?q=hash');
                }}
                className="px-2 py-1 rounded bg-[#1E1E1E] hover:border-[#FF8C32] border border-[#414141]"
              >
                Print Hash Of String
              </button>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/problems?q=binary');
                }}
                className="px-2 py-1 rounded bg-[#1E1E1E] hover:border-[#FF8C32] border border-[#414141]"
              >
                Binary Search
              </button>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/problems?q=vowels');
                }}
                className="px-2 py-1 rounded bg-[#1E1E1E] hover:border-[#FF8C32] border border-[#414141]"
              >
                Count Vowels
              </button>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/contests');
                }}
                className="px-2 py-1 rounded bg-[#1E1E1E] hover:border-[#FF8C32] border border-[#414141]"
              >
                Weekly Sprint
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attendance QR Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#414141] bg-[#252525] p-6 shadow-2xl text-center">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#FF8C32]" />
                Student Attendance Pass
              </h3>
              <button
                onClick={() => setQrOpen(false)}
                className="p-1 rounded-lg text-[#B8B8B8] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mx-auto w-48 h-48 rounded-2xl border-2 border-[#414141] bg-white p-4 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900">
                <rect x="4" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="12" y="12" width="12" height="12" fill="currentColor" />
                <rect x="68" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="76" y="12" width="12" height="12" fill="currentColor" />
                <rect x="4" y="68" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="12" y="76" width="12" height="12" fill="currentColor" />
                <rect x="40" y="8" width="8" height="8" fill="currentColor" />
                <rect x="52" y="14" width="8" height="8" fill="currentColor" />
                <rect x="42" y="28" width="10" height="10" fill="currentColor" />
                <rect x="8" y="42" width="10" height="10" fill="currentColor" />
                <rect x="24" y="46" width="12" height="8" fill="currentColor" />
                <rect x="44" y="44" width="14" height="14" fill="#FF8C32" rx="2" />
                <rect x="64" y="42" width="10" height="10" fill="currentColor" />
                <rect x="82" y="46" width="12" height="10" fill="currentColor" />
                <rect x="42" y="66" width="8" height="12" fill="currentColor" />
                <rect x="56" y="70" width="12" height="8" fill="currentColor" />
                <rect x="74" y="66" width="18" height="8" fill="currentColor" />
                <rect x="44" y="84" width="16" height="10" fill="currentColor" />
                <rect x="68" y="82" width="10" height="12" fill="currentColor" />
                <rect x="84" y="80" width="10" height="14" fill="currentColor" />
              </svg>
            </div>
            <p className="mt-4 text-sm font-bold text-white">{student.name}</p>
            <p className="text-xs font-mono text-[#FF8C32]">{student.studentId}</p>
            <p className="text-[11px] text-[#B8B8B8] mt-1">{student.college}</p>
          </div>
        </div>
      )}
    </>
  );
};
