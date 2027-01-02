// Full-time work started in May 2016. Counted in the visitor's browser, so it never goes stale.
const START = { year: 2016, month: 4 }; // months count from 0

export function careerYears(now = new Date()): number {
  const months = (now.getFullYear() - START.year) * 12 + now.getMonth() - START.month;
  return Math.floor(months / 12);
}
