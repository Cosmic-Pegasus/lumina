/**
 * The picture to look at once a practice question is answered: question id → [drawing, the card whose view it opens on].
 * A question with a bare drawing (its id ends in @0) shows the full one by itself and needs no line here.
 */
const DF = 'CHEM12-CH04-';
const CC = 'CHEM12-CH05-';
const PICTURES = {
  'DNF-2024-MCQ-01': [`${DF}FIG03`],
  'DNF-2023-MCQ-03': [`${DF}VS03`, 'Sc'],
  'DNF-2022-MCQ-05': [`${DF}VS06`],
  'DNF-2023-AR-06': [`${DF}VS04`, 'G02'],
  'DNF-2025-VSA-07': [`${DF}VS01`],
  'DNF-2024-SA-08': [`${DF}VS02`, 'G07'],
  'DNF-SQP-SA-09': [`${DF}FIG03`, 'G11'],
  'DNF-2023-SA-10': [`${DF}VS04`],
  'DNF-2022-LA-11': [`${DF}VS05`],
  'DNF-SQP-SA-12': [`${DF}VS06`],
  'DNF-2024-VSA-13': [`${DF}VS05`, 'R05'],
  'DNF-2023-LA-15': [`${DF}VS04`, 'M04'],
  'DNF-SQP-SA-16': [`${DF}VS04`, 'G02'],
  'DNF-2022-SA-17': [`${DF}FIG03`],
  'DNF-2024-CASE-18': [`${DF}VS07`],
  'DNF-2025-SA-20': [`${DF}FIG03`],
  'DNF-2022-SA-22': [`${DF}VS05`, 'R03'],
  'DNF-SQP-SA-23': [`${DF}VS05`, 'R02'],
  'DNF-2024-MCQ-24': [`${DF}VS07`, 'G14'],
  'DNF-2022-SA-25': [`${DF}VS04`, 'G02'],
  'COO-P-MCQ-01': [`${CC}FIG08`],
  'COO-P-MCQ-02': [`${CC}FIG07`, 'inside'],
  'COO-P-MCQ-05': [`${CC}FIG08`],
  'COO-P-MCQ-06': [`${CC}FIG12`],
  'COO-P-MCQ-08': [`${CC}FIG09`, 'NiCl4'],
  'COO-P-MCQ-10': [`${CC}FIG10`],
  'COO-P-AR-12': [`${CC}FIG08`, 'T01'],
  'COO-P-AR-13': [`${CC}FIG02`],
  'COO-P-AR-14': [`${CC}FIG03`],
  'COO-P-AR-15': [`${CC}FIG12`],
  'COO-P-2M-16': [`${CC}FIG11`],
  'COO-P-2M-18': [`${CC}FIG12`],
  'COO-P-2M-19': [`${CC}FIG12`, 'RC01'],
  'COO-P-2M-20': [`${CC}FIG09`, 'G06'],
  'COO-P-3M-21': [`${CC}FIG07`],
  'COO-P-3M-22': [`${CC}FIG09`, 'G02'],
  'COO-P-3M-23': [`${CC}FIG09`],
  'COO-P-3M-26': [`${CC}FIG10`, 'G08'],
  'COO-P-CB-27': [`${CC}FIG07`],
  'COO-P-CB-28': [`${CC}FIG01`],
  'COO-P-5M-30': [`${CC}FIG01`],
  'COO-P-5M-32': [`${CC}FIG09`],
};

export function answerPicture(q) {
  const bare = /^(.+)@0$/.exec(q.visual?.diagram_id || '');
  return PICTURES[q.question_id] || (bare ? [bare[1]] : null);
}
