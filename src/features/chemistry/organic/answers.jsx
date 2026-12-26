/**
 * What an organic question looks like once it is answered: question id → the drawings to show, in order.
 * 'G05' is a scene of the lesson, 'RES01' and 'FILM01' are electron drawings, 'MECH02' plays a mechanism,
 * '30+29>40|reagent|conditions' draws a reaction, and '= 16, 17' draws the structures alone.
 */
import React from 'react';
import { MechanismPlayer } from './Mechanism';
import { MolRow, Reaction, drawingsOf, useChapter } from './Molecule';
import { Drawn } from './Reactions';
import { SCENES } from './Scenes';

const ANSWERS = {
  'HAL-2024-MCQ-01': ['RES02'],
  'HAL-2023-MCQ-02': ['28>59|aq. NaOH', 'RES02'],
  'HAL-2025-MCQ-03': ['= cl2butane'],
  'HAL-2022-MCQ-05': ['14>15|NaI|dry acetone'],
  'HAL-2023-AR-06': ['RES01'],
  'HAL-2024-VSA-07': ['G12'],
  'HAL-2022-SA-08': ['MECH02'],
  'HAL-2025-SA-09': ['13>14|HBr|peroxide', '14>propanol|aq. KOH', '11>04|SOCl₂', '04>butyne|HC≡C⁻Na⁺', '14>13|alc. KOH', '13>58|HBr'],
  'HAL-SQP-SA-10': ['ask-touch', 'DT03', 'G02'],
  'HAL-2023-VSA-11': ['03>06|AgF', '44>diazo|NaNO₂ + HCl|273–278 K', 'diazo>30|Cu₂Cl₂ / HCl'],
  'HAL-2024-LA-12': ['18>ibmgbr|Mg|dry ether', 'ibmgbr>82|H₂O', '18>24|Na|dry ether'],
  'HAL-SQP-CASE-13': ['MECH01'],
  'HAL-2022-SA-14': ['DT01'],
  'HAL-2025-MCQ-15': ['T12'],
  'HAL-2023-SA-16': ['clbutane>but1ene|alc. KOH', '31>45|Mg|dry ether', '30>32|(i) NaOH, (ii) H⁺|623 K, 300 atm'],
  'HAL-2022-SA-18': ['ask-shield', '= 16, br3me, br2me, 77'],
  'HAL-2025-VSA-19': ['brpentane>pentene|alc. KOH|heat'],
  'HAL-2023-MCQ-21': ['54>49|SbF₃ / SbF₅'],
  'HAL-2024-SA-22': ['phethanol>56|I₂ + NaOH|warm'],
  'HAL-2022-SA-23': ['G06', '= 50'],
  'HAL-2025-VSA-24': ['30>40+ocltol|CH₃Cl|anhyd. AlCl₃', '30>41+oclac|CH₃COCl|anhyd. AlCl₃'],
  'HAL-SQP-LA-25': ['RES01', '30>33+onitro|conc. HNO₃|conc. H₂SO₄', '04>08|AgCN', '44>diazo|NaNO₂ + HCl|273–278 K', 'diazo>31|CuBr / HBr'],

  'ALC-P-MCQ-01': ['T01'],
  'ALC-P-MCQ-03': ['methanal>chxmeoh|(i) C₆H₁₁MgBr, (ii) H₃O⁺'],
  'ALC-P-MCQ-04': ['31>07|H₂O / H⁺'],
  'ALC-P-MCQ-05': ['RES03'],
  'ALC-P-MCQ-06': ['ask-boiling'],
  'ALC-P-MCQ-07': ['MECH01'],
  'ALC-P-MCQ-09': ['08>obrphenol+15|Br₂ in CS₂|273 K'],
  'ALC-P-MCQ-10': ['MECH04'],
  'ALC-P-AR-11': ['ask-ethanol'],
  'ALC-P-AR-12': ['G03'],
  'ALC-P-AR-14': ['RES02'],
  'ALC-P-AR-16': ['MECH04'],
  'ALC-P-2M-17': ['= ocresol, mcresol, 09, benzylol'],
  'ALC-P-2M-18': ['ketoester>hydroxyester|NaBH₄|H₂O / MeOH'],
  'ALC-P-2M-19': ['MECH02'],
  'ALC-P-2M-20': ['MECH03'],
  'ALC-P-2M-21': ['naphenox+mebr>28|heat'],
  'ALC-P-2M-22': ['ask-ferric', 'RES01'],
  'ALC-P-3M-23': ['08>18|(i) CHCl₃ + aq. NaOH, (ii) H⁺|340 K', '08>16|(i) NaOH, (ii) CO₂, (iii) H⁺', '25>27+oacanis|CH₃COCl|anhyd. AlCl₃'],
  'ALC-P-3M-24': ['tbucl>31|C₂H₅ONa', 'natbu+etcl>etbu|heat', 'LM01'],
  'ALC-P-3M-25': ['butene>05|(i) B₂H₆, (ii) H₂O₂ / OH⁻', '08>21|Zn dust|heat', '08>19|Na₂Cr₂O₇ / H₂SO₄', '07>31|Cu|573 K'],
  'ALC-P-3M-26': ['MECH01', 'mebutanol>brmebutane|HBr|heat', 'FILM02'],
  'ALC-P-3M-27': ['08>16|(i) NaOH, (ii) CO₂, (iii) H⁺', '16>17|(CH₃CO)₂O|H⁺', '22>08|(i) NaOH, (ii) HCl|623 K, 300 atm', '33>07|(i) CH₃MgBr, (ii) H₃O⁺|dry ether'],
  'ALC-P-3M-28': ['25>08+mei|HI|heat', 'bnet>bni+02|HI|heat', 'RES04'],
  'ALC-P-5M-29': ['02>32|CrO₃', '32>40|I₂ + NaOH|warm', '02>24|conc. H₂SO₄|413 K', '24>35|excess HI|heat'],
  'ALC-P-5M-30': ['41>02+05|LiAlH₄', '02>32|PCC', '32>42|dil. NaOH|heat', '42>05|H₂ / Ni', '32>34|[O]', '20>43|O₂ (air)', '43>08+33|H⁺ / H₂O'],
  'ALC-P-CB-31': ['DT01', 'RES03'],
  'ALC-P-CB-32': ['25>28|conc. HNO₃|conc. H₂SO₄', 'LM01'],

  'AKC-P-MCQ-02': ['LM05'],
  'AKC-P-MCQ-03': ['DT04'],
  'AKC-P-MCQ-04': ['G01'],
  'AKC-P-MCQ-05': ['ketoester>hydroxyester|(i) NaBH₄, (ii) H⁺'],
  'AKC-P-MCQ-07': ['ask-nitro'],
  'AKC-P-AR-09': ['DT02'],
  'AKC-P-AR-10': ['G07'],
  'AKC-P-AR-11': ['G02'],
  'AKC-P-AR-12': ['T08'],
  'AKC-P-AR-14': ['T02'],
  'AKC-P-2M-15': ['RES04', 'G01'],
  'AKC-P-2M-16': ['butanone>butane|Zn-Hg / conc. HCl', '11>88|(i) NH₂NH₂, (ii) KOH|ethylene glycol, heat'],
  'AKC-P-2M-17': ['MECH01', 'RES01', 'RES05'],
  'AKC-P-2M-18': ['30>09|(i) CH₃MgBr, (ii) H₃O⁺|dry ether', '07>52|(i) CH₃MgBr, (ii) H₃O⁺|dry ether'],
  'AKC-P-2M-19': ['T06', 'MECH02'],
  'AKC-P-3M-20': ['G11', 'RES03'],
  'AKC-P-3M-21': ['28>07|H₂|Pd-BaSO₄', '07>31+40|conc. NaOH|heat', '16>18|(i) Cl₂ / red P, (ii) H₂O'],
  'AKC-P-3M-22': ['76>77|(i) C₆H₅MgBr, (ii) H₃O⁺|dry ether', 'ftol>fald|(i) CrO₃ + (CH₃CO)₂O, (ii) H₃O⁺|273–283 K', '24>25|NH₃|strong heating'],
  'AKC-P-3M-23': ['76>77|(i) C₆H₅MgBr, (ii) H₃O⁺|dry ether', '77>21|H₂CrO₄|strong oxidation'],
  'AKC-P-3M-24': ['DT04', 'DT01', 'ask-fluoro'],
  'AKC-P-3M-25': ['oxoald>oxoacid|Tollens’ reagent|warm', 'enone>enoate+37|NaOI|heat', 'formylacid>cyanacid|NaCN / HCl'],
  'AKC-P-5M-26': ['= 04, mebutanal, 10', '= 53', '= 47, 46, 09, 02'],
  'AKC-P-5M-27': ['12>37+21|(i) I₂ + NaOH, (ii) H⁺', '21>28|SOCl₂', '28>07|H₂|Pd-BaSO₄', '26>12|CH₃COCl|anhyd. AlCl₃', '12>56|conc. HNO₃|conc. H₂SO₄', '09>57|NaBH₄', '57>58|conc. H₂SO₄|443 K'],
  'AKC-P-5M-28': ['78>79+80|conc. NaOH|heat', '07+12>14|dil. NaOH|293 K'],
  'AKC-P-5M-29': ['86>02+09|(i) O₃, (ii) Zn / H₂O', '82>70+83|H₂O|dil. H₂SO₄', '83>84|conc. H₂SO₄|heat'],
  'AKC-P-5M-30': ['49>59|Mg|dry ether', '59>21|(i) CO₂, (ii) H₃O⁺', '07+02>cinnamal|dil. NaOH|heat', 'cinnamal>phpropanol|H₂ / Ni', '87>oxopentanoate|Tollens’ reagent|warm'],
  'AKC-P-CS-31': ['T07', 'RES02'],
  'AKC-P-CS-32': ['ask-six'],

  'AMI-P-MCQ-01': ['G04'],
  'AMI-P-MCQ-02': ['G03'],
  'AMI-P-MCQ-03': ['G01'],
  'AMI-P-MCQ-04': ['LM04'],
  'AMI-P-MCQ-05': ['DT01'],
  'AMI-P-MCQ-06': ['DT03'],
  'AMI-P-MCQ-07': ['30+34>35|OH⁻|273–278 K'],
  'AMI-P-MCQ-08': ['30>32|CH₃CH₂OH|warm'],
  'AMI-P-MCQ-10': ['FILM02', '= tetrame'],
  'AMI-P-AR-12': ['RES02'],
  'AMI-P-AR-13': ['RES03'],
  'AMI-P-AR-14': ['G06'],
  'AMI-P-AR-15': ['G05'],
  'AMI-P-2M-16': ['30+34>35|OH⁻|273–278 K', 'nitromethane>01|H₂ / Pd', '01>menc|CHCl₃ + alc. KOH|heat'],
  'AMI-P-2M-17': ['42>24|NaCN', '24>07|H₂ / Ni', '09>30|NaNO₂ + HCl|273–278 K', '30+09>38|H⁺'],
  'AMI-P-2M-18': ['DT02', 'DT03', '30>36|KI|warm'],
  'AMI-P-2M-19': ['09>26|CHCl₃ + alc. KOH|heat', '25>kphth|alc. KOH', 'kphth>etphth|C₂H₅X|heat', 'etphth>04|aq. NaOH'],
  'AMI-P-2M-20': ['= 19, 20', 'RES02'],
  'AMI-P-3M-21': ['ask-bases', 'G10'],
  'AMI-P-3M-22': ['30>33|Cu₂Cl₂ / HCl', '30>32|H₃PO₂ + H₂O', '30>31|CuCN / KCN'],
  'AMI-P-3M-23': ['09>18|(CH₃CO)₂O|pyridine', '18>46|conc. HNO₃ + conc. H₂SO₄|288 K', '46>14|H₂O|H⁺ or OH⁻', '09>19|conc. H₂SO₄|453–473 K', '09>16|Br₂ water'],
  'AMI-P-3M-24': ['etbr>24|KCN', '24>50|OH⁻|partial hydrolysis', '50>04|Br₂ + NaOH', '21>09|Fe / HCl', '09>30|NaNO₂ + HCl|273–278 K', '30+34>35|OH⁻'],
  'AMI-P-3M-25': ['09>18|(CH₃CO)₂O|pyridine', '18>48|Br₂|CH₃COOH', '48>17|H₂O|H⁺', 'brnitro>bramine|Fe + HCl', 'bramine>brdiazo|NaNO₂ + HCl|273–278 K', 'brdiazo>brtol|H₃PO₂ + H₂O'],
  'AMI-P-3M-26': ['G04'],
  'AMI-P-3M-27': ['08+27>52', 'DT01'],
  'AMI-P-5M-30': ['ask-methyl', '09>18|(CH₃CO)₂O|pyridine', '18>48|Br₂|CH₃COOH', '48>17|H₂O|H⁺ or OH⁻', '30>34|H₂O|283 K'],
  'AMI-P-5M-31': ['G05', 'DT03', '30>21|(i) HBF₄, (ii) NaNO₂ / Cu|heat', '49>23|NH₃|heat', '23>09|Br₂ + NaOH'],
  'AMI-P-5M-32': ['23>09|Br₂ + NaOH', '09>30|NaNO₂ + HCl|273–278 K', '09>26|CHCl₃ + alc. KOH|heat', '30>32|CH₃CH₂OH', 'G11'],
  'AMI-P-CB-28': ['61>13|Fe + HCl', 'G06'],
  'AMI-P-CB-29': ['G02'],
};

const mol = (x) => (/^\d+$/.test(x.trim()) ? `MOL${x.trim()}` : x.trim());

function One({ at }) {
  const data = useChapter();
  if (at[0] === '=') return <MolRow ids={at.slice(1).split(',').map(mol)} caption="name" />;
  if (at.includes('>')) {
    const [arrow, reagents, conditions] = at.split('|');
    const [from, to] = arrow.split('>').map((s) => s.split('+').map(mol));
    return <Reaction from={from} to={to} reagents={reagents} conditions={conditions} />;
  }
  if (/^MECH/.test(at)) {
    const steps = Object.values(data.stepsByLevel).flat().find((s) => s.id.endsWith(`-mechanism-${at}`))?.payload.steps;
    return steps ? <MechanismPlayer id={at} steps={steps} /> : null;
  }
  return /^(RES|FILM)/.test(at) ? <Drawn id={at} /> : SCENES[data.code]?.[at] || null;
}

export function organicAnswer(id) {
  const list = ANSWERS[id];
  return list?.length ? <div className="cp-drawn">{list.map((at) => <div key={at}><One at={at} /></div>)}</div> : null;
}

/** Every drawing a line above names, so a check can look for the ones a chapter does not hold. */
export const missingIn = (data, prefix) => {
  const { molecules, mechanisms } = drawingsOf(data.chapterId);
  return Object.entries(ANSWERS).filter(([id]) => id.startsWith(prefix)).flatMap(([id, list]) => list.flatMap((at) => {
    const ids = at[0] === '=' ? at.slice(1).split(',') : at.includes('>') ? at.split('|')[0].split(/[>+]/) : null;
    const lost = ids ? ids.map(mol).filter((m) => !molecules[m]) : mechanisms[at] || SCENES[data.code]?.[at] ? [] : [at];
    return lost.map((x) => `${id} ${x}`);
  }));
};
