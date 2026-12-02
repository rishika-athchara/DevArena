import { AggregatedContest } from './types';
import { formatDuration, computeContestStatus } from './utils';

export async function fetchCodeforcesContests(): Promise<AggregatedContest[]> {
  const url = 'https://codeforces.com/api/contest.list?gym=false';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Codeforces API responded with ${res.status}`);
    }

    const data: any = await res.json();
    if (data.status !== 'OK' || !Array.isArray(data.result)) {
      throw new Error('Invalid Codeforces payload format');
    }

    const relevant = data.result.filter(
      (c: any) => c.phase === 'BEFORE' || c.phase === 'CODING'
    );

    return relevant.map((c: any): AggregatedContest => {
      const startTime = new Date(c.startTimeSeconds * 1000).toISOString();
      const endTime = new Date((c.startTimeSeconds + c.durationSeconds) * 1000).toISOString();
      const durationSeconds = c.durationSeconds || 7200;

      return {
        id: `codeforces-${c.id}`,
        externalContestId: String(c.id),
        name: c.name,
        platform: 'Codeforces',
        platformLogo: 'codeforces',
        url: `https://codeforces.com/contest/${c.id}`,
        startTime,
        endTime,
        durationSeconds,
        durationFormatted: formatDuration(durationSeconds),
        status: computeContestStatus(startTime, endTime),
        source: 'OFFICIAL_API',
        description: `Codeforces ${c.type || 'Round'} with ${durationSeconds / 60} mins duration.`,
        lastSyncedAt: new Date().toISOString(),
      };
    });
  } catch (err: any) {
    clearTimeout(timeout);
    throw err;
  }
}
