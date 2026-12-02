export type ContestPlatform =
  | 'Codeforces'
  | 'CodeChef'
  | 'LeetCode'
  | 'AtCoder'
  | 'HackerEarth'
  | 'HackerRank'
  | 'GeeksforGeeks'
  | 'DevArena';

export interface AggregatedContest {
  id: string;
  externalContestId: string;
  name: string;
  platform: ContestPlatform;
  platformLogo: string;
  url: string;
  startTime: string; // ISO 8601
  endTime: string;   // ISO 8601
  durationSeconds: number;
  durationFormatted: string;
  status: 'UPCOMING' | 'LIVE' | 'ENDED';
  source: 'OFFICIAL_API' | 'AUTHORIZED_FEED' | 'SYSTEM' | 'MANUAL';
  description?: string;
  lastSyncedAt: string;
}

export interface PlatformSyncResult {
  platform: ContestPlatform;
  status: 'SUCCESS' | 'PARTIAL' | 'ERROR';
  contestCount: number;
  message?: string;
  lastSyncedAt: string;
}

export interface ContestAggregatorState {
  lastSyncTime: string;
  platforms: Record<string, PlatformSyncResult>;
  contests: AggregatedContest[];
  isSyncing: boolean;
}
