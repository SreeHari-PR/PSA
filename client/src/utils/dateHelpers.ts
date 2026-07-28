import { format, isToday, isPast, parseISO, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  return format(parseISO(dateStr), 'MMM d');
}

export function isOverdue(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  return isPast(parseISO(dateStr)) && !isToday(parseISO(dateStr));
}

export function isTodayDate(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  return isToday(parseISO(dateStr));
}

export function getWeekDays(date: Date = new Date()): Date[] {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function formatMinutes(minutes: number | null | undefined): string {
  if (!minutes) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function startOfCurrentWeek(): Date {
  return startOfWeek(new Date(), { weekStartsOn: 1 });
}
