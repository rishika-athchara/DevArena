export const TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'IST (India Standard Time - UTC+5:30)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'EST / EDT (US Eastern Time)' },
  { value: 'America/Los_Angeles', label: 'PST / PDT (US Pacific Time)' },
  { value: 'Europe/London', label: 'GMT / BST (UK Time)' },
  { value: 'Asia/Tokyo', label: 'JST (Japan Standard Time - UTC+9:00)' },
  { value: 'Europe/Paris', label: 'CET (Central European Time)' },
  { value: 'Asia/Singapore', label: 'SGT (Singapore Time - UTC+8:00)' },
];

export function formatContestDateTime(isoString: string, timeZone: string = 'Asia/Kolkata'): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;

    const formatter = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone,
    });

    return formatter.format(date);
  } catch (err) {
    return new Date(isoString).toLocaleString();
  }
}

export function getTimeUntil(isoString: string): { label: string; isPast: boolean; isLive: boolean } {
  const now = Date.now();
  const target = new Date(isoString).getTime();
  const diffMs = target - now;

  if (diffMs < 0) {
    return { label: 'Started', isPast: true, isLive: false };
  }

  const diffSec = Math.floor(diffMs / 1000);
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);

  if (days > 0) {
    return { label: `in ${days}d ${hours}h`, isPast: false, isLive: false };
  }
  if (hours > 0) {
    return { label: `in ${hours}h ${mins}m`, isPast: false, isLive: false };
  }
  return { label: `in ${mins}m`, isPast: false, isLive: false };
}
