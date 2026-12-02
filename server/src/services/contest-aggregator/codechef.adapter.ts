import { AggregatedContest } from './types';
import { formatDuration, computeContestStatus } from './utils';

export async function fetchCodeChefContests(): Promise<AggregatedContest[]> {
  const url = 'https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc';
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
      throw new Error(`CodeChef API returned status ${res.status}`);
    }

    const data: any = await res.json();
    const future = Array.isArray(data.future_contests) ? data.future_contests : [];
    const present = Array.isArray(data.present_contests) ? data.present_contests : [];
    const all = [...present, ...future];

    return all.map((c: any): AggregatedContest => {
      const startTime = new Date(c.contest_start_date_iso || c.contest_start_date).toISOString();
      const endTime = new Date(c.contest_end_date_iso || c.contest_end_date).toISOString();
      const startMs = new Date(startTime).getTime();
      const endMs = new Date(endTime).getTime();
      const durationSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000));

      return {
        id: `codechef-${c.contest_code}`,
        externalContestId: c.contest_code,
        name: c.contest_name,
        platform: 'CodeChef',
        platformLogo: 'codechef',
        url: `https://www.codechef.com/${c.contest_code}`,
        startTime,
        endTime,
        durationSeconds,
        durationFormatted: formatDuration(durationSeconds),
        status: computeContestStatus(startTime, endTime),
        source: 'OFFICIAL_API',
        description: `CodeChef rated sprint: ${c.contest_name}`,
        lastSyncedAt: new Date().toISOString(),
      };
    });
  } catch (err: any) {
    clearTimeout(timeout);
    throw err;
  }
}
