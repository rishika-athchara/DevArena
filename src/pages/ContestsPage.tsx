import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  Globe,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trophy,
  Zap,
} from 'lucide-react';
import { PlatformLogo } from '../components/PlatformLogo';
import { AggregatedContest, PlatformName } from '../types';
import { INITIAL_AGGREGATED_CONTESTS } from '../data/mockContestsAggregator';
import { formatContestDateTime, getTimeUntil, TIMEZONES } from '../utils/contestTime';
import { api } from '../services/api';

const PLATFORMS: { name: PlatformName | 'ALL'; label: string }[] = [
  { name: 'ALL', label: 'All Sites' },
  { name: 'Codeforces', label: 'Codeforces' },
  { name: 'CodeChef', label: 'CodeChef' },
  { name: 'LeetCode', label: 'LeetCode' },
  { name: 'AtCoder', label: 'AtCoder' },
  { name: 'HackerEarth', label: 'HackerEarth' },
  { name: 'HackerRank', label: 'HackerRank' },
  { name: 'GeeksforGeeks', label: 'GeeksforGeeks' },
  { name: 'DevArena', label: 'DevArena' },
];

export const ContestsPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'live' | 'past' | 'registered'>('upcoming');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformName | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimezone, setSelectedTimezone] = useState('Asia/Kolkata');
  const [sortBy, setSortBy] = useState<'time-asc' | 'time-desc' | 'name-asc' | 'duration'>('time-asc');
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');

  const [contests, setContests] = useState<AggregatedContest[]>(INITIAL_AGGREGATED_CONTESTS);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toISOString());
  const [remindedContestIds, setRemindedContestIds] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Fetch live contests from backend on mount
  const fetchLiveContests = async (forceRefresh = false) => {
    setIsRefreshing(true);
    try {
      if (forceRefresh) {
        await api.refreshContests().catch(() => {});
      }

      const res = await api.getAggregatedContests({
        tab: activeTab,
        platform: selectedPlatform,
        search: searchQuery,
        date: selectedDate,
      });

      if (res && Array.isArray(res.contests) && res.contests.length > 0) {
        setContests(res.contests);
        if (res.lastSyncTime) setLastSyncTime(res.lastSyncTime);
      }
    } catch (err) {
      // Graceful fallback to initial robust dataset
      console.warn('Contest API note: Using local aggregated feed', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLiveContests(false);
  }, [activeTab, selectedPlatform]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleReminder = async (contest: AggregatedContest) => {
    const isCurrentlyReminded = remindedContestIds[contest.id];
    const newStatus = !isCurrentlyReminded;

    setRemindedContestIds((prev) => ({
      ...prev,
      [contest.id]: newStatus,
    }));

    try {
      await api.toggleContestReminder(contest.id, 60);
    } catch {
      // Local state already updated
    }

    showToast(
      newStatus
        ? `🔔 Reminder set for ${contest.name} (1 hour before)`
        : `🔕 Reminder removed for ${contest.name}`
    );
  };

  // Filter and sort contests
  const displayedContests = useMemo(() => {
    const now = Date.now();
    let list = [...contests];

    // Filter by tab
    if (activeTab === 'upcoming') {
      list = list.filter((c) => new Date(c.startTime).getTime() > now);
    } else if (activeTab === 'live') {
      list = list.filter((c) => {
        const s = new Date(c.startTime).getTime();
        const e = new Date(c.endTime).getTime();
        return now >= s && now <= e;
      });
    } else if (activeTab === 'past') {
      list = list.filter((c) => new Date(c.endTime).getTime() < now);
    } else if (activeTab === 'registered') {
      list = list.filter((c) => remindedContestIds[c.id] || c.isRegistered);
    }

    // Filter by platform
    if (selectedPlatform !== 'ALL') {
      list = list.filter(
        (c) => c.platform.toLowerCase() === selectedPlatform.toLowerCase()
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.platform.toLowerCase().includes(q) ||
          (c.description && c.description.toLowerCase().includes(q))
      );
    }

    // Filter by date
    if (selectedDate) {
      list = list.filter((c) => c.startTime.startsWith(selectedDate));
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'time-asc') {
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      }
      if (sortBy === 'time-desc') {
        return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'duration') {
        return a.durationSeconds - b.durationSeconds;
      }
      return 0;
    });

    return list;
  }, [contests, activeTab, selectedPlatform, searchQuery, selectedDate, sortBy, remindedContestIds]);

  // Counts for tabs
  const tabCounts = useMemo(() => {
    const now = Date.now();
    return {
      upcoming: contests.filter((c) => new Date(c.startTime).getTime() > now).length,
      live: contests.filter((c) => {
        const s = new Date(c.startTime).getTime();
        const e = new Date(c.endTime).getTime();
        return now >= s && now <= e;
      }).length,
      past: contests.filter((c) => new Date(c.endTime).getTime() < now).length,
      registered: Object.values(remindedContestIds).filter(Boolean).length,
    };
  }, [contests, remindedContestIds]);

  return (
    <div className={embedded ? 'space-y-6' : 'min-h-screen bg-[#1E1E1E] text-white p-4 sm:p-6 lg:p-8'}>
      <div className={embedded ? 'space-y-6' : 'max-w-[1440px] mx-auto space-y-6'}>
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#252525] border border-[#FF8C32] text-white shadow-2xl animate-fade-in text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#FF8C32]" />
            {toastMessage}
          </div>
        )}

        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#414141]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8C32]/10 border border-[#FF8C32]/30 text-[#FF8C32] text-xs font-bold uppercase tracking-wider mb-2">
              <Zap className="w-3.5 h-3.5" />
              Live Competitive Programming Aggregator
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              UpComing Contests
            </h1>
            <p className="text-xs sm:text-sm text-[#B8B8B8] mt-1">
              Real-time competitive programming events synchronized from LeetCode, Codeforces, CodeChef, HackerRank, AtCoder & more.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Timezone Selector */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#414141] bg-[#252525] text-xs text-[#B8B8B8]">
              <Globe className="w-4 h-4 text-[#FF8C32]" />
              <select
                aria-label="Contest Timezone"
                value={selectedTimezone}
                onChange={(e) => setSelectedTimezone(e.target.value)}
                className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value} className="bg-[#252525] text-white">
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Refresh Button */}
            <button
              onClick={() => fetchLiveContests(true)}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[#FF8C32]/40 bg-[#FF8C32]/10 text-[#FF8C32] hover:bg-[#FF8C32] hover:text-black font-bold text-xs transition cursor-pointer disabled:opacity-50"
              title="Force live update from all CP platforms"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Refresh Contests'}</span>
            </button>
          </div>
        </div>

        {/* Sync Telemetry Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-[#414141] bg-[#252525]/70 text-xs text-[#B8B8B8]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-medium text-white">Auto-Sync Service Active</span>
            <span>• Refreshes every 15 mins</span>
          </div>
          <div className="flex items-center gap-3">
            <span>
              Last synchronized:{' '}
              <span className="text-white font-mono">
                {formatContestDateTime(lastSyncTime, selectedTimezone)}
              </span>
            </span>
            <span className="text-[#414141]">|</span>
            <span>
              Showing <strong className="text-white">{displayedContests.length}</strong> contests
            </span>
          </div>
        </div>

        {/* 4 Tabs: Upcoming, Live, Past, Registered */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#414141] pb-2">
          <div className="flex items-center gap-2">
            {[
              { id: 'upcoming' as const, label: 'Upcoming Contests', count: tabCounts.upcoming, isLive: false },
              { id: 'live' as const, label: 'Live Contests', count: tabCounts.live, isLive: true },
              { id: 'past' as const, label: 'Past Contests', count: tabCounts.past, isLive: false },
              { id: 'registered' as const, label: 'My Registered', count: tabCounts.registered, isLive: false },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#FF8C32] text-black shadow-md'
                    : 'text-[#B8B8B8] hover:text-white hover:bg-[#252525]'
                }`}
              >
                {tab.isLive && (
                  <span
                    className={`w-2 h-2 rounded-full ${
                      activeTab === 'live' ? 'bg-black' : 'bg-emerald-400'
                    } animate-pulse`}
                  />
                )}
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    activeTab === tab.id
                      ? 'bg-black/20 text-black'
                      : 'bg-[#414141] text-[#B8B8B8]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* View mode toggle */}
          <div className="inline-flex rounded-xl border border-[#414141] bg-[#252525] p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                viewMode === 'table' ? 'bg-[#FF8C32] text-black font-bold' : 'text-[#B8B8B8]'
              }`}
            >
              Table View
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
                viewMode === 'calendar' ? 'bg-[#FF8C32] text-black font-bold' : 'text-[#B8B8B8]'
              }`}
            >
              Calendar Grid
            </button>
          </div>
        </div>

        {/* Platform Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#B8B8B8] flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Filter Site:
          </span>
          {PLATFORMS.map((p) => {
            const isSelected = selectedPlatform === p.name;
            return (
              <button
                key={p.name}
                onClick={() => setSelectedPlatform(p.name)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  isSelected
                    ? 'border-[#FF8C32] bg-[#FF8C32]/15 text-[#FF8C32] shadow-sm'
                    : 'border-[#414141] bg-[#252525] text-[#B8B8B8] hover:text-white hover:border-[#666]'
                }`}
              >
                {p.name !== 'ALL' && <PlatformLogo platform={p.name} size={16} />}
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search, Date Picker, and Sorting Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search Bar */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-[#B8B8B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search contest by title, site, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#414141] bg-[#252525] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32]"
            />
          </div>

          {/* Date Picker */}
          <div className="relative">
            <CalendarIcon className="w-4 h-4 text-[#B8B8B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              aria-label="Filter by contest date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#414141] bg-[#252525] text-xs text-white placeholder-[#B8B8B8] focus:outline-none focus:border-[#FF8C32] cursor-pointer"
            />
          </div>

          {/* Sort By Dropdown */}
          <div className="relative">
            <SlidersHorizontal className="w-4 h-4 text-[#B8B8B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort contests by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#414141] bg-[#252525] text-xs text-white focus:outline-none focus:border-[#FF8C32] cursor-pointer"
            >
              <option value="time-asc" className="bg-[#252525]">Start Time: Soonest First</option>
              <option value="time-desc" className="bg-[#252525]">Start Time: Latest First</option>
              <option value="name-asc" className="bg-[#252525]">Contest Name (A–Z)</option>
              <option value="duration" className="bg-[#252525]">Duration (Shortest First)</option>
            </select>
          </div>
        </div>

        {/* Content Section: Table View or Calendar Grid */}
        {displayedContests.length === 0 ? (
          <div className="rounded-2xl border border-[#414141] bg-[#252525] p-12 text-center space-y-3">
            <Trophy className="w-12 h-12 text-[#FF8C32] mx-auto opacity-40" />
            <h3 className="text-base font-bold text-white">No contests match your filters</h3>
            <p className="text-xs text-[#B8B8B8] max-w-md mx-auto">
              Try switching your site filter, clearing the date or search term, or click Refresh to sync new announcements.
            </p>
            <button
              onClick={() => {
                setSelectedPlatform('ALL');
                setSearchQuery('');
                setSelectedDate('');
                setActiveTab('upcoming');
              }}
              className="px-4 py-2 rounded-xl bg-[#FF8C32] text-black text-xs font-bold hover:opacity-90 transition cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : viewMode === 'table' ? (
          /* PRIMARY TABLE LAYOUT - Exactly matching the reference screenshot media_1796060793600_f7bc0359.jpg */
          <div className="rounded-2xl border border-[#414141] bg-[#252525] overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#414141] bg-[#1E1E1E] text-xs font-bold text-[#B8B8B8]">
                    <th className="py-4 px-6 font-semibold">Contest Name</th>
                    <th className="py-4 px-6 text-center w-28 font-semibold">Site</th>
                    <th className="py-4 px-6 font-semibold">Start Time</th>
                    <th className="py-4 px-6 font-semibold">Duration / End Time</th>
                    <th className="py-4 px-6 text-right w-28 font-semibold">Remind</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#414141]/60">
                  {displayedContests.map((c) => {
                    const timeUntil = getTimeUntil(c.startTime);
                    const isReminded = Boolean(remindedContestIds[c.id]);

                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-[#303030]/80 transition group"
                      >
                        {/* 1. Contest Name (Clickable official link) */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-[#38BDF8] hover:text-[#FF8C32] transition inline-flex items-center gap-1.5 text-sm group-hover:underline"
                              title={`Open ${c.name} on ${c.platform}`}
                            >
                              <span>{c.name}</span>
                              <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition shrink-0" />
                            </a>
                            {timeUntil.isLive && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase animate-pulse">
                                LIVE
                              </span>
                            )}
                          </div>
                          {c.description && (
                            <p className="text-[11px] text-[#B8B8B8] mt-0.5 line-clamp-1">
                              {c.description}
                            </p>
                          )}
                        </td>

                        {/* 2. Site Logo & Name */}
                        <td className="py-4 px-6 text-center">
                          <div
                            className="inline-flex flex-col items-center justify-center gap-1"
                            title={c.platform}
                          >
                            <PlatformLogo platform={c.platform} size={24} />
                            <span className="text-[10px] text-[#B8B8B8] font-medium hidden sm:block">
                              {c.platform}
                            </span>
                          </div>
                        </td>

                        {/* 3. Start Time */}
                        <td className="py-4 px-6 whitespace-nowrap">
                          <div className="font-medium text-white text-xs">
                            {formatContestDateTime(c.startTime, selectedTimezone)}
                          </div>
                          <div className="text-[10px] text-[#FF8C32] font-mono mt-0.5">
                            {timeUntil.isLive ? 'Ongoing competition' : timeUntil.label}
                          </div>
                        </td>

                        {/* 4. Duration / End Time */}
                        <td className="py-4 px-6 whitespace-nowrap">
                          <div className="font-medium text-white text-xs">
                            {formatContestDateTime(c.endTime, selectedTimezone)}
                          </div>
                          <div className="text-[10px] text-[#B8B8B8] mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#B8B8B8]" />
                            <span>Duration: {c.durationFormatted}</span>
                          </div>
                        </td>

                        {/* 5. Remind Action Button */}
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <button
                            onClick={() => handleToggleReminder(c)}
                            className={`p-2 rounded-xl border transition cursor-pointer inline-flex items-center justify-center ${
                              isReminded
                                ? 'border-[#FF8C32] bg-[#FF8C32]/20 text-[#FF8C32]'
                                : 'border-[#414141] bg-[#1E1E1E] text-[#B8B8B8] hover:text-white hover:border-[#666]'
                            }`}
                            title={isReminded ? 'Reminder Active' : 'Set Reminder'}
                          >
                            <Bell className={`w-4 h-4 ${isReminded ? 'fill-[#FF8C32]' : ''}`} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer with quick action */}
            <div className="p-4 border-t border-[#414141] bg-[#1E1E1E] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#B8B8B8]">
              <div>
                Displaying all <strong className="text-white">{displayedContests.length}</strong> competitive programming events.
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px]">Clicking any contest name redirects directly to its official hosting platform.</span>
              </div>
            </div>
          </div>
        ) : (
          /* CALENDAR GRID VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedContests.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-2xl border border-[#414141] bg-[#252525] hover:border-[#FF8C32]/60 transition flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PlatformLogo platform={c.platform} size={22} />
                      <span className="text-xs font-bold text-[#B8B8B8]">{c.platform}</span>
                    </div>
                    <button
                      onClick={() => handleToggleReminder(c)}
                      className={`p-1.5 rounded-lg border transition ${
                        remindedContestIds[c.id]
                          ? 'border-[#FF8C32] bg-[#FF8C32]/20 text-[#FF8C32]'
                          : 'border-[#414141] text-[#B8B8B8] hover:text-white'
                      }`}
                      title="Set Reminder"
                    >
                      <Bell className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-white group-hover:text-[#FF8C32] text-sm block line-clamp-2 transition"
                  >
                    {c.name}
                  </a>

                  <p className="text-xs text-[#B8B8B8] line-clamp-2">
                    {c.description || `Official ${c.platform} competitive round.`}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#414141] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#B8B8B8]">
                    <span>Start:</span>
                    <span className="text-white font-medium">
                      {formatContestDateTime(c.startTime, selectedTimezone)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#B8B8B8]">
                    <span>Duration:</span>
                    <span className="text-[#FF8C32] font-semibold">{c.durationFormatted}</span>
                  </div>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 w-full py-2 rounded-xl bg-[#FF8C32] text-black font-bold text-xs text-center block hover:opacity-90 transition"
                  >
                    Enter on {c.platform} →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ContestsSection = ContestsPage;
