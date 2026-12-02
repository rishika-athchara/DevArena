import { AggregatedContest, ContestAggregatorState, ContestPlatform, PlatformSyncResult } from './types';
import { fetchCodeforcesContests } from './codeforces.adapter';
import { fetchCodeChefContests } from './codechef.adapter';
import { fetchLeetCodeContests } from './leetcode.adapter';
import { fetchHackerEarthContests } from './hackerearth.adapter';
import { fetchAtCoderContests } from './atcoder.adapter';
import { fetchHackerRankContests } from './hackerrank.adapter';
import { fetchGeeksforGeeksContests } from './geeksforgeeks.adapter';
import { fetchDevArenaContests } from './codeyourway.adapter';
import { prisma, checkDatabaseConnection } from '../../db';

class ContestAggregatorService {
  private state: ContestAggregatorState = {
    lastSyncTime: new Date().toISOString(),
    platforms: {
      Codeforces: { platform: 'Codeforces', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
      CodeChef: { platform: 'CodeChef', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
      LeetCode: { platform: 'LeetCode', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
      AtCoder: { platform: 'AtCoder', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
      HackerEarth: { platform: 'HackerEarth', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
      HackerRank: { platform: 'HackerRank', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
      GeeksforGeeks: { platform: 'GeeksforGeeks', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
      DevArena: { platform: 'DevArena', status: 'SUCCESS', contestCount: 0, lastSyncedAt: '' },
    },
    contests: [],
    isSyncing: false,
  };

  private syncIntervalTimer: NodeJS.Timeout | null = null;
  private readonly SYNC_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

  constructor() {
    // Initial sync
    this.syncAllContests().catch((err) => {
      console.error('[ContestAggregator] Initial sync failed:', err);
    });

    // Scheduled background sync every 15 minutes
    this.syncIntervalTimer = setInterval(() => {
      console.log('[ContestAggregator] Running scheduled 15-minute contest synchronization...');
      this.syncAllContests().catch((err) => {
        console.error('[ContestAggregator] Scheduled sync error:', err);
      });
    }, this.SYNC_INTERVAL_MS);
  }

  public async syncAllContests(force = false): Promise<ContestAggregatorState> {
    if (this.state.isSyncing && !force) {
      return this.state;
    }

    this.state.isSyncing = true;
    console.log('[ContestAggregator] Starting synchronization across all competitive platforms...');

    const adapters: { platform: ContestPlatform; fn: () => Promise<AggregatedContest[]> }[] = [
      { platform: 'Codeforces', fn: fetchCodeforcesContests },
      { platform: 'CodeChef', fn: fetchCodeChefContests },
      { platform: 'LeetCode', fn: fetchLeetCodeContests },
      { platform: 'AtCoder', fn: fetchAtCoderContests },
      { platform: 'HackerEarth', fn: fetchHackerEarthContests },
      { platform: 'HackerRank', fn: fetchHackerRankContests },
      { platform: 'GeeksforGeeks', fn: fetchGeeksforGeeksContests },
      { platform: 'DevArena', fn: fetchDevArenaContests },
    ];

    const results = await Promise.allSettled(adapters.map((a) => a.fn()));
    const allFetchedContests: AggregatedContest[] = [];
    const nowIso = new Date().toISOString();

    results.forEach((res, index) => {
      const adapter = adapters[index];
      if (res.status === 'fulfilled') {
        const platformContests = res.value;
        allFetchedContests.push(...platformContests);

        this.state.platforms[adapter.platform] = {
          platform: adapter.platform,
          status: 'SUCCESS',
          contestCount: platformContests.length,
          message: `Synchronized ${platformContests.length} contests successfully`,
          lastSyncedAt: nowIso,
        };
      } else {
        console.warn(`[ContestAggregator] Error syncing ${adapter.platform}:`, res.reason?.message || res.reason);
        this.state.platforms[adapter.platform] = {
          platform: adapter.platform,
          status: 'ERROR',
          contestCount: 0,
          message: res.reason?.message || 'Failed to fetch from external feed',
          lastSyncedAt: nowIso,
        };
      }
    });

    // Sort by start time ascending (soonest first)
    allFetchedContests.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    // Update in-memory state
    this.state.contests = allFetchedContests;
    this.state.lastSyncTime = nowIso;
    this.state.isSyncing = false;

    // Asynchronously persist to Neon PostgreSQL if database connection is available
    this.persistContestsToDatabase(allFetchedContests).catch((err) => {
      console.warn('[ContestAggregator] Database persist warning (using fast in-memory cache):', err?.message);
    });

    console.log(`[ContestAggregator] Sync completed. Total active/upcoming contests: ${allFetchedContests.length}`);
    return this.state;
  }

  private async persistContestsToDatabase(contests: AggregatedContest[]): Promise<void> {
    try {
      const dbCheck = await checkDatabaseConnection();
      if (!dbCheck.ok) return;

      for (const c of contests) {
        // Upsert by platformName + externalContestId
        const durationMin = Math.max(15, Math.round(c.durationSeconds / 60));
        const slug = `${c.platform.toLowerCase()}-${c.externalContestId}`.replace(/[^a-z0-9-]/gi, '-').toLowerCase();

        await prisma.contest.upsert({
          where: {
            platformName_externalContestId: {
              platformName: c.platform,
              externalContestId: c.externalContestId,
            },
          },
          update: {
            title: c.name,
            contestUrl: c.url,
            startTime: new Date(c.startTime),
            endTime: new Date(c.endTime),
            durationMinutes: durationMin,
            duration: c.durationFormatted,
            platformLogo: c.platformLogo,
            status: c.status === 'LIVE' ? 'LIVE' : c.status === 'ENDED' ? 'ENDED' : 'UPCOMING',
            lastSyncedAt: new Date(c.lastSyncedAt),
          },
          create: {
            title: c.name,
            slug,
            description: c.description || `Official contest from ${c.platform}`,
            contestUrl: c.url,
            platformName: c.platform,
            externalContestId: c.externalContestId,
            platformLogo: c.platformLogo,
            startTime: new Date(c.startTime),
            endTime: new Date(c.endTime),
            durationMinutes: durationMin,
            duration: c.durationFormatted,
            status: c.status === 'LIVE' ? 'LIVE' : c.status === 'ENDED' ? 'ENDED' : 'UPCOMING',
            source: c.source,
            isManual: c.source === 'MANUAL',
            lastSyncedAt: new Date(c.lastSyncedAt),
          },
        }).catch(() => {
          // Ignore individual constraint errors to maintain resilience
        });
      }
    } catch (err: any) {
      // Non-blocking
    }
  }

  public getContests(options?: {
    tab?: 'upcoming' | 'live' | 'past' | 'registered';
    platform?: string;
    search?: string;
    date?: string;
    registeredIds?: string[];
  }): AggregatedContest[] {
    const now = Date.now();
    let list = [...this.state.contests];

    // Filter by tab
    if (options?.tab === 'live') {
      list = list.filter((c) => {
        const start = new Date(c.startTime).getTime();
        const end = new Date(c.endTime).getTime();
        return now >= start && now <= end;
      });
    } else if (options?.tab === 'past') {
      list = list.filter((c) => {
        const end = new Date(c.endTime).getTime();
        return now > end;
      });
    } else if (options?.tab === 'registered') {
      const reg = new Set(options.registeredIds || []);
      list = list.filter((c) => reg.has(c.id) || reg.has(c.externalContestId));
    } else {
      // Default: 'upcoming'
      list = list.filter((c) => {
        const start = new Date(c.startTime).getTime();
        return start > now;
      });
    }

    // Filter by platform
    if (options?.platform && options.platform !== 'ALL') {
      const p = options.platform.toLowerCase();
      list = list.filter((c) => c.platform.toLowerCase() === p);
    }

    // Filter by search query
    if (options?.search && options.search.trim() !== '') {
      const q = options.search.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.platform.toLowerCase().includes(q) ||
          (c.description && c.description.toLowerCase().includes(q))
      );
    }

    // Filter by date (YYYY-MM-DD)
    if (options?.date) {
      const targetDate = options.date;
      list = list.filter((c) => c.startTime.startsWith(targetDate));
    }

    return list;
  }

  public getState(): ContestAggregatorState {
    return this.state;
  }

  public addManualContest(contest: Omit<AggregatedContest, 'id' | 'lastSyncedAt' | 'source'>): AggregatedContest {
    const id = `manual-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const fullContest: AggregatedContest = {
      ...contest,
      id,
      source: 'MANUAL',
      lastSyncedAt: new Date().toISOString(),
    };

    this.state.contests.unshift(fullContest);
    return fullContest;
  }
}

export const contestAggregator = new ContestAggregatorService();
