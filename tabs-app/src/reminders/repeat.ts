import type { Repeat } from '../model/types';

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** The n-th occurrence (n >= 1) after `start`, computed from the original start so day-of-month never drifts. */
function occurrence(start: Date, rule: Repeat, n: number): Date {
  const step = Math.max(1, Math.floor(rule.interval || 1)) * n;
  const h = start.getHours();
  const m = start.getMinutes();
  const y = start.getFullYear();
  const mo = start.getMonth();
  const day = start.getDate();
  switch (rule.freq) {
    case 'daily':
      return new Date(y, mo, day + step, h, m);
    case 'weekly':
      return new Date(y, mo, day + 7 * step, h, m);
    case 'monthly': {
      const total = mo + step;
      const ty = y + Math.floor(total / 12);
      const tm = ((total % 12) + 12) % 12;
      return new Date(ty, tm, Math.min(day, daysInMonth(ty, tm)), h, m);
    }
    case 'yearly': {
      const ty = y + step;
      return new Date(ty, mo, Math.min(day, daysInMonth(ty, mo)), h, m);
    }
  }
}

/** Next occurrence strictly after both `dueAt` and `now`, in local wall-clock time. */
export function nextOccurrence(dueAt: number, rule: Repeat, now: number): number {
  const anchor = rule.anchor ?? dueAt;
  const start = new Date(anchor);
  const floor = Math.max(dueAt, now);
  // Jump close to `now` first so long-overdue items don't loop for ages.
  const approxDays = { daily: 1, weekly: 7, monthly: 28, yearly: 365 }[rule.freq];
  const interval = Math.max(1, Math.floor(rule.interval || 1));
  let n = Math.max(1, Math.floor((floor - anchor) / (approxDays * interval * 86400000)) - 1);
  for (;;) {
    const t = occurrence(start, rule, n).getTime();
    if (t > floor) {
      // Make sure we didn't overshoot because of the jump.
      while (n > 1 && occurrence(start, rule, n - 1).getTime() > floor) n--;
      return occurrence(start, rule, n).getTime();
    }
    n++;
  }
}

export function describeRepeat(rule: Repeat | null): string {
  if (!rule) return 'Never';
  const unit = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' }[rule.freq];
  if (rule.interval <= 1) return { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' }[rule.freq];
  return `Every ${rule.interval} ${unit}s`;
}
