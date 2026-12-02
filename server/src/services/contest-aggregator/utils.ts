export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return 'TBD';

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days} day${days > 1 ? 's' : ''}`);
  if (hours > 0) parts.push(`${hours} hr${hours > 1 ? 's' : ''}`);
  if (minutes > 0 && days === 0) parts.push(`${minutes} min${minutes > 1 ? 's' : ''}`);

  return parts.length > 0 ? parts.join(' ') : `${seconds}s`;
}

export function computeContestStatus(startTimeIso: string, endTimeIso: string): 'UPCOMING' | 'LIVE' | 'ENDED' {
  const now = Date.now();
  const start = new Date(startTimeIso).getTime();
  const end = new Date(endTimeIso).getTime();

  if (now < start) return 'UPCOMING';
  if (now >= start && now <= end) return 'LIVE';
  return 'ENDED';
}
