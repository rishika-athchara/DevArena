import { AggregatedContest } from './types';
import { formatDuration, computeContestStatus } from './utils';

export async function fetchAtCoderContests(): Promise<AggregatedContest[]> {
  const url = 'https://atcoder.jp/contests/';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
        Accept: 'text/html',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`AtCoder returned status ${res.status}`);
    }

    const html = await res.text();
    const contests: AggregatedContest[] = [];

    // Search upcoming table section
    const upcomingIdx = html.indexOf('id="contest-table-upcoming"');
    if (upcomingIdx === -1) {
      return contests;
    }

    const nextTableIdx = html.indexOf('id="contest-table-recent"', upcomingIdx);
    const tableSection = html.substring(
      upcomingIdx,
      nextTableIdx !== -1 ? nextTableIdx : upcomingIdx + 40000
    );

    // Match rows: <tr>...</tr>
    const rowRegex = /<tr>([\s\S]*?)<\/tr>/g;
    let match: RegExpExecArray | null;

    while ((match = rowRegex.exec(tableSection)) !== null) {
      const row = match[1];

      // Time match: e.g. 2026-12-05 21:00:00+0900
      const timeMatch = row.match(/class=['"]fixtime[^'"]*['"]>([^<]+)<\/time>/);
      // Contest link & name: e.g. <a href="/contests/abc487">AtCoder Beginner Contest 487</a>
      const contestMatch = row.match(/<a href=['"]\/contests\/([^'"]+)['"][^>]*>([^<]+)<\/a>/);
      // Duration match: e.g. <td>01:40</td> or <td>100:00</td>
      const durationMatch = row.match(/<td[^>]*>(\d+):(\d+)<\/td>/);

      if (timeMatch && contestMatch) {
        const timeRaw = timeMatch[1].trim(); // e.g. "2026-12-05 21:00:00+0900"
        const slug = contestMatch[1].trim();
        const title = contestMatch[2].trim();

        // Parse duration
        let durationSeconds = 100 * 60; // default 100m
        if (durationMatch) {
          const hours = parseInt(durationMatch[1], 10);
          const mins = parseInt(durationMatch[2], 10);
          durationSeconds = (hours * 60 + mins) * 60;
        }

        // Format ISO timestamp
        // AtCoder times are usually "YYYY-MM-DD HH:mm:ss+0900"
        const isoString = new Date(timeRaw.replace(' ', 'T')).toISOString();
        const endIsoString = new Date(new Date(isoString).getTime() + durationSeconds * 1000).toISOString();

        contests.push({
          id: `atcoder-${slug}`,
          externalContestId: slug,
          name: title,
          platform: 'AtCoder',
          platformLogo: 'atcoder',
          url: `https://atcoder.jp/contests/${slug}`,
          startTime: isoString,
          endTime: endIsoString,
          durationSeconds,
          durationFormatted: formatDuration(durationSeconds),
          status: computeContestStatus(isoString, endIsoString),
          source: 'OFFICIAL_API',
          description: `Official AtCoder competition: ${title}`,
          lastSyncedAt: new Date().toISOString(),
        });
      }
    }

    return contests;
  } catch (err: any) {
    clearTimeout(timeout);
    throw err;
  }
}
