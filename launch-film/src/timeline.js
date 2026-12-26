// Every time in the film comes from here. When the recorded voice arrives, change `w` (the time each word starts) and the picture follows.
export const DUR = 41.0;
export const FPS = 30;

// [id, end, [[word, start, key?], ...]]. "/" starts the second line.
export const LINES = [
  ['sach', 0.95, [['Sach', 0.0], ['bolna…', 0.0]]],
  ['kitni', 3.3, [['Chapter', 0.95], ['1', 1.3], ['/'], ['kitni', 1.65], ['baar', 1.95, 1], ['shuru', 2.2], ['kiya?', 2.5]]],
  ['naya', 4.45, [['Har', 3.4], ['baar', 3.55], ['/'], ['naya', 3.75], ['plan.', 4.05, 1]]],
  ['wahi', 5.7, [['Har', 4.6], ['baar', 4.75], ['/'], ['wahi', 4.95, 1], ['page.', 5.2]]],
  ['lecture', 8.0, [['4', 6.05, 1], ['ghante', 6.3, 1], ['ka', 6.6], ['/'], ['lecture,', 6.75], ['2x', 7.2, 1], ['pe.', 7.5]]],
  ['sab', 10.45, [['Notes,', 8.15], ['PDFs,', 8.6], ['/'], ['screenshots.', 9.05], ['//'], ['Sab', 9.85, 1], ['hai.', 10.1]]],
  ['yaad', 12.6, [['Bas', 10.9], ['yaad…', 11.1], ['/'], ['kuch', 11.75, 1], ['nahi.', 12.0, 1]]],
  ['paper', 15.6, [['Aur', 12.9], ['16', 13.1, 1], ['February', 13.45, 1], ['ko', 13.95], ['/'], ['Physics', 14.2], ['ka', 14.6], ['paper', 14.75], ['hai.', 15.05]]],
  ['uljha', 18.0, [['Sab', 16.6], ['uljha', 16.8, 1], ['hua', 17.15], ['/'], ['hai', 17.35], ['na?', 17.55]]],
  ['sira', 20.1, [['Bas…', 18.15], ['/'], ['ek', 18.8], ['sira', 19.0, 1], ['chahiye.', 19.3]]],
  ['raha', 21.3, [['Ye', 20.3], ['raha.', 20.5, 1]]],
  ['vesper', 23.9, [['Ye', 22.7], ['hai', 22.85], ['Vesper.', 23.05, 1]]],
  ['step', 26.5, [['Poora', 24.1], ['chapter,', 24.4], ['/'], ['ek-ek', 24.95, 1], ['step', 25.35, 1], ['mein.', 25.65]]],
  ['line', 29.0, [['Har', 27.3], ['answer,', 27.5], ['/'], ['line', 28.0, 1], ['by', 28.25, 1], ['line.', 28.4, 1]]],
  ['kyun', 31.0, [['Aur', 29.15], ['har', 29.35], ['line', 29.55], ['/'], ['ke', 29.75], ['saath,', 29.9], ['kyun.', 30.3, 1]]],
  ['paanch', 32.55, [['Paanchon', 31.2, 1], ['/'], ['subjects.', 31.65]]],
  ['free', 34.5, [['Phone', 32.7], ['pe,', 32.95], ['laptop', 33.1], ['pe.', 33.4], ['/'], ['Free.', 33.75, 1]]],
  ['aakhri', 37.7, [['Toh', 34.75], ['is', 34.95], ['baar…', 35.1], ['//'], ['Chapter', 35.75], ['1,', 36.05], ['/'], ['aakhri', 36.4, 1], ['baar.', 36.8, 1]]],
];

export const T = {
  // rows of "Chapter 1": [starts, written, scratched out]
  rows: [[-1.2, 0.12, 0.95], [0.95, 1.52, 1.78], [1.78, 2.2, 2.4], [2.4, 2.74, 2.9], [2.9, 3.2, 3.36], [3.36, 3.66, 3.8], [3.8, 4.7, 4.7]],
  wind: [5.5, 13.0], date: 13.3, still: 15.6, pull: 20.95, sign: [22.1, 23.4],
  steps: [24.6, 24.9, 25.2, 25.5], laptop: 26.25, home: 25.3, phone: 27.7, taps: [27.9, 28.8, 29.7], subjects: [31.2, 31.8, 32.4, 33.0, 33.6],
  chapter: [35.3, 36.35], vee: [36.7, 37.25], name: [37.4, 38.15], url: 38.45,
};
