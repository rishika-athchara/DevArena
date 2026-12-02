import { AggregatedContest } from './types';
import { formatDuration, computeContestStatus } from './utils';

export async function fetchLeetCodeContests(): Promise<AggregatedContest[]> {
  const url = 'https://leetcode.com/graphql';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
      },
      body: JSON.stringify({
        query: 'query { upcomingContests { title titleSlug startTime duration } }',
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`LeetCode GraphQL responded with ${res.status}`);
    }

    const data: any = await res.json();
    const contests = data?.data?.upcomingContests || [];

    return contests.map((c: any): AggregatedContest => {
      const startTime = new Date(c.startTime * 1000).toISOString();
      const durationSeconds = c.duration || 5400; // default 1.5 hr
      const endTime = new Date((c.startTime + durationSeconds) * 1000).toISOString();

      return {
        id: `leetcode-${c.titleSlug}`,
        externalContestId: c.titleSlug,
        name: c.title,
        platform: 'LeetCode',
        platformLogo: 'leetcode',
        url: `https://leetcode.com/contest/${c.titleSlug}`,
        startTime,
        endTime,
        durationSeconds,
        durationFormatted: formatDuration(durationSeconds),
        status: computeContestStatus(startTime, endTime),
        source: 'OFFICIAL_API',
        description: `Official LeetCode ${c.title}`,
        lastSyncedAt: new Date().toISOString(),
      };
    });
  } catch (err: any) {
    clearTimeout(timeout);
    throw err;
  }
}
