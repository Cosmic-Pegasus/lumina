/**
 * CBSE Class 12 main exam, 2027. From the date sheet released on 6 November 2026.
 * Check cbse.gov.in and update these when the board changes a date.
 */
const EXAMS = [
  { subject: 'physics', date: '2027-02-16' },
  { subject: 'physical-education', date: '2027-02-18' },
  { subject: 'chemistry', date: '2027-02-27' },
  { subject: 'english', date: '2027-03-05' },
  { subject: 'mathematics', date: '2027-03-09' },
];

const DAY = 86400000;
const at = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Papers still to come, soonest first: { subject, date, days, label, weekday }. */
export function upcomingExams(today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return EXAMS.map((e) => {
    const day = at(e.date);
    return {
      ...e,
      days: Math.round((day - start) / DAY),
      label: day.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }),
      weekday: day.toLocaleDateString('en-IN', { weekday: 'long' }),
    };
  }).filter((e) => e.days >= 0);
}

export const examFor = (subject) => upcomingExams().find((e) => e.subject === subject) || null;
/** How soon a paper is. The files written when the site is built say only the year, because they are read on other days. */
export const inDays = (n) => (import.meta.env.SSR ? EXAMS[0].date.slice(0, 4) : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);
