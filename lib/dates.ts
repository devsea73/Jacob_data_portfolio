import type { Role } from './content';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2020-10' as 'Oct 2020', '2013' as it is, nothing as 'Present'. */
export function named(date?: string) {
  if (!date) return 'Present';
  const [year, month] = date.split('-');
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

export const period = ({ from, to }: Pick<Role, 'from' | 'to'>) => `${named(from)} – ${named(to)}`;

/** Dates as years on a scale: the first day of `from`, the last day of `to`, or today. Where a school gives
    the year alone, it opens in September and may close on any day of the last one. */
export function opens(from: string) {
  const [year, month = 9] = from.split('-').map(Number);
  return year + (month - 1) / 12;
}
export function closes(to?: string) {
  if (!to) {
    const now = new Date();
    return now.getFullYear() + (now.getMonth() + now.getDate() / 31) / 12;
  }
  const [year, month = 12] = to.split('-').map(Number);
  return year + month / 12;
}
