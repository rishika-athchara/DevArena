import { AggregatedContest } from './types';
import { formatDuration, computeContestStatus } from './utils';

export async function fetchHackerRankContests(): Promise<AggregatedContest[]> {
  const url = 'https://www.hackerrank.com/rest/contests/upcoming';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`HackerRank API returned status ${res.status}`);
    }

    const data: any = await res.json();
    const models = Array.isArray(data.models) ? data.models : [];

    return models.map((m: any): AggregatedContest => {
      const startTime = new Date(m.epoch_starttime * 1000).toISOString();
      const endTime = new Date(m.epoch_endtime * 1000).toISOString();
      const durationSeconds = Math.max(0, m.epoch_endtime - m.epoch_starttime);

      return {
        id: `hackerrank-${m.slug || m.id}`,
        externalContestId: String(m.slug || m.id),
        name: m.name,
        platform: 'HackerRank',
        platformLogo: 'hackerrank',
        url: `https://www.hackerrank.com/contests/${m.slug}`,
        startTime,
        endTime,
        durationSeconds,
        durationFormatted: formatDuration(durationSeconds),
        status: computeContestStatus(startTime, endTime),
        source: 'OFFICIAL_API',
        description: m.description || `HackerRank competitive contest: ${m.name}`,
        lastSyncedAt: new Date().toISOString(),
      };
    });
  } catch (err: any) {
    clearTimeout(timeout);
    throw err;
  }
}
