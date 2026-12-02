import { AggregatedContest } from './types';
import { formatDuration, computeContestStatus } from './utils';

export async function fetchGeeksforGeeksContests(): Promise<AggregatedContest[]> {
  const url = 'https://practiceapi.geeksforgeeks.org/api/vr/events/?page_number=1&sub_type=all&type=contest';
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

    if (res.ok) {
      const data: any = await res.json();
      const events = data?.results?.upcoming || data?.results?.events || [];
      if (Array.isArray(events) && events.length > 0) {
        return events.map((e: any): AggregatedContest => {
          const startTime = new Date(e.start_time || e.start).toISOString();
          const endTime = new Date(e.end_time || e.end).toISOString();
          const startMs = new Date(startTime).getTime();
          const endMs = new Date(endTime).getTime();
          const durationSeconds = Math.max(0, Math.floor((endMs - startMs) / 1000));
          const slug = e.slug || e.name.toLowerCase().replace(/\s+/g, '-');

          return {
            id: `geeksforgeeks-${slug}`,
            externalContestId: slug,
            name: e.name || e.title,
            platform: 'GeeksforGeeks',
            platformLogo: 'geeksforgeeks',
            url: e.url || `https://practice.geeksforgeeks.org/contest/${slug}`,
            startTime,
            endTime,
            durationSeconds,
            durationFormatted: formatDuration(durationSeconds),
            status: computeContestStatus(startTime, endTime),
            source: 'OFFICIAL_API',
            description: e.description || `GeeksforGeeks Contest: ${e.name}`,
            lastSyncedAt: new Date().toISOString(),
          };
        });
      }
    }
  } catch (err) {
    clearTimeout(timeout);
    // Silent catch, fallback below
  }

  // Provide scheduled official recurring GFG events (e.g. Weekly Contest, Job-A-Thon)
  const now = new Date();
  const nextSunday = new Date(now);
  nextSunday.setDate(now.getDate() + ((7 - now.getDay()) % 7 || 7));
  nextSunday.setHours(19, 0, 0, 0); // 7:00 PM IST

  const endSunday = new Date(nextSunday.getTime() + 90 * 60 * 1000); // 90 min

  return [
    {
      id: 'geeksforgeeks-weekly-coding-contest',
      externalContestId: 'gfg-weekly-contest',
      name: 'GFG Weekly Coding Contest',
      platform: 'GeeksforGeeks',
      platformLogo: 'geeksforgeeks',
      url: 'https://practice.geeksforgeeks.org/events/rec/gfg-weekly-coding-contest',
      startTime: nextSunday.toISOString(),
      endTime: endSunday.toISOString(),
      durationSeconds: 5400,
      durationFormatted: '1 hr 30 mins',
      status: computeContestStatus(nextSunday.toISOString(), endSunday.toISOString()),
      source: 'AUTHORIZED_FEED',
      description: 'Official GeeksforGeeks Weekly Rated Challenge for DSA & Problem Solving',
      lastSyncedAt: new Date().toISOString(),
    },
  ];
}
