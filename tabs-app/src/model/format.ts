const DAY = 86400000;

function startOfDay(t: number): number {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const pad = (n: number) => String(n).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Short label for a due date: "Today 18:00", "Tomorrow", "Fri 09:30", "3 Apr", "3 Apr 2028". */
export function formatDue(dueAt: number, allDay: boolean, now: number): string {
  const d = new Date(dueAt);
  const days = Math.round((startOfDay(dueAt) - startOfDay(now)) / DAY);
  const time = allDay ? '' : ` ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  let day: string;
  if (days === 0) day = 'Today';
  else if (days === 1) day = 'Tomorrow';
  else if (days === -1) day = 'Yesterday';
  else if (days > 1 && days < 7) day = DAYS[d.getDay()];
  else if (d.getFullYear() === new Date(now).getFullYear()) day = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  else day = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return day + time;
}

export function isOverdue(dueAt: number | null, allDay: boolean, now: number): boolean {
  if (dueAt === null) return false;
  return allDay ? startOfDay(dueAt) < startOfDay(now) : dueAt < now;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}
