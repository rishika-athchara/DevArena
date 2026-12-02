import { AggregatedContest } from './types';
import { formatDuration, computeContestStatus } from './utils';

export async function fetchHackerEarthContests(): Promise<AggregatedContest[]> {
  const url = 'https://www.hackerearth.com/api/events/upcoming/';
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
      throw new Error(`HackerEarth API returned status ${res.status}`);
    }

    const data: any = await res.json();
    const events = Array.isArray(data.response) ? data.response : [];
    const relevant = events.filter((e: any) => e.status === 'UPCOMING' || e.status === 'ONGOING');

    return relevant.map((e: any, idx: number): AggregatedContest => {
      const startTime = new Date(e.start_utc_tz || e.start_tz).toISOString();
      const endTime = new Date(e.end_utc_tz || e.end_tz).toISOString();
      const startMs = new Date(startTime).getTime();
      const endMs = new Date(endTime).getTime();
      const durationSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000));
      const contestId = e.id ? String(e.id) : `he-${idx}-${e.title.replace(/\s+/g, '-').toLowerCase()}`;

      return {
        id: `hackerearth-${contestId}`,
        externalContestId: contestId,
        name: e.title,
        platform: 'HackerEarth',
        platformLogo: 'hackerearth',
        url: e.url.startsWith('http') ? e.url : `https://www.hackerearth.com${e.url}`,
        startTime,
        endTime,
        durationSeconds,
        durationFormatted: formatDuration(durationSeconds),
        status: computeContestStatus(startTime, endTime),
        source: 'OFFICIAL_API',
        description: e.description || `HackerEarth Challenge: ${e.title}`,
        lastSyncedAt: new Date().toISOString(),
      };
    });
  } catch (err: any) {
    clearTimeout(timeout);
    throw err;
  }
}
