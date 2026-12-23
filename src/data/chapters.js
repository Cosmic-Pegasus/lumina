import { hasContent } from '../utils/content';

/**
 * Every chapter in the syllabus, in the order the site lists them. Each `id` is also the name of the
 * chapter's folder in `src/content/<subject>/`.
 */
const SYLLABUS = {
  physics: [
    { id: 'electric-charges', name: 'Electric Charges and Fields', weightage: '8%' },
    { id: 'electrostatic-potential', name: 'Electrostatic Potential and Capacitance', weightage: '7%' },
    { id: 'current-electricity', name: 'Current Electricity', weightage: '8%' },
    { id: 'moving-charges', name: 'Moving Charges and Magnetism', weightage: '7%' },
    { id: 'magnetism-matter', name: 'Magnetism and Matter', weightage: '4%' },
    { id: 'electromagnetic-induction', name: 'Electromagnetic Induction', weightage: '7%' },
    { id: 'alternating-current', name: 'Alternating Current', weightage: '7%' },
    { id: 'em-waves', name: 'Electromagnetic Waves', weightage: '4%' },
    { id: 'ray-optics', name: 'Ray Optics and Optical Instruments', weightage: '9%' },
    { id: 'wave-optics', name: 'Wave Optics', weightage: '6%' },
    { id: 'dual-nature', name: 'Dual Nature of Radiation and Matter', weightage: '6%' },
    { id: 'atoms', name: 'Atoms', weightage: '4%' },
    { id: 'nuclei', name: 'Nuclei', weightage: '5%' },
    { id: 'semiconductor', name: 'Semiconductor Electronics', weightage: '8%' },
  ],
  chemistry: [
    { id: 'solutions', name: 'Solutions', branch: 'physical', weightage: '5–7 marks' },
    { id: 'electrochemistry', name: 'Electrochemistry', branch: 'physical', weightage: '5–7 marks' },
    { id: 'chemical-kinetics', name: 'Chemical Kinetics', branch: 'physical', weightage: '5–6 marks' },
    { id: 'd-and-f-block', name: 'The d- and f-Block Elements', branch: 'inorganic', weightage: '6–8 marks' },
    { id: 'coordination-compounds', name: 'Coordination Compounds', branch: 'inorganic', weightage: '6–8 marks' },
    { id: 'haloalkanes', name: 'Haloalkanes and Haloarenes', branch: 'organic', weightage: '6 marks' },
    { id: 'alcohols-phenols', name: 'Alcohols, Phenols and Ethers', branch: 'organic', weightage: '6–8 marks' },
    { id: 'aldehydes-ketones', name: 'Aldehydes, Ketones and Carboxylic Acids', branch: 'organic', weightage: '7–9 marks' },
    { id: 'amines', name: 'Amines', branch: 'organic', weightage: '5–6 marks' },
    { id: 'biomolecules', name: 'Biomolecules', branch: 'organic', weightage: '6–7 marks' },
  ],
  mathematics: [
    { id: 'relations-functions', name: 'Relations and Functions', weightage: '6–8 marks' },
    { id: 'inverse-trig', name: 'Inverse Trigonometric Functions', weightage: '4–6 marks' },
    { id: 'matrices', name: 'Matrices', weightage: '5–6 marks' },
    { id: 'determinants', name: 'Determinants', weightage: '5–7 marks' },
    { id: 'continuity-differentiability', name: 'Continuity and Differentiability', weightage: '8–10 marks' },
    { id: 'applications-derivatives', name: 'Application of Derivatives', weightage: '8–10 marks' },
    { id: 'integrals', name: 'Integrals', weightage: '10–12 marks' },
    { id: 'application-of-integrals', name: 'Application of Integrals', weightage: '5–7 marks' },
    { id: 'differential-equations', name: 'Differential Equations', weightage: '5–7 marks' },
    { id: 'vector-algebra', name: 'Vector Algebra', weightage: '5–7 marks' },
    { id: 'three-dimensional-geometry', name: 'Three Dimensional Geometry', weightage: '8–10 marks' },
    { id: 'linear-programming', name: 'Linear Programming' },
    { id: 'probability', name: 'Probability', weightage: '6–8 marks' },
  ],
  'physical-education': [
    { id: 'management-sporting-events', name: 'Management of Sporting Events', weightage: '6–8 marks' },
    { id: 'children-women-sports', name: 'Children and Women in Sports', weightage: '6–8 marks' },
    { id: 'yoga-lifestyle', name: 'Yoga as Preventive Measure for Lifestyle Disease', weightage: '6–8 marks' },
    { id: 'cwsn-divyang', name: 'Physical Education and Sports for CWSN (Divyang)', weightage: '4–6 marks' },
    { id: 'sports-nutrition', name: 'Sports and Nutrition', weightage: '6–8 marks' },
    { id: 'test-measurement', name: 'Test and Measurement in Sports', weightage: '6–8 marks' },
    { id: 'physiology-injuries', name: 'Physiology and Injuries in Sports', weightage: '8–10 marks' },
    { id: 'biomechanics', name: 'Biomechanics and Sports', weightage: '6–8 marks' },
    { id: 'psychology-sports', name: 'Psychology and Sports', weightage: '6–8 marks' },
    { id: 'training-sports', name: 'Training in Sports', weightage: '6–8 marks' },
  ],
  english: [
    { id: 'the-last-lesson', name: 'The Last Lesson', book: 'Flamingo', type: 'Prose', author: 'Alphonse Daudet', weightage: 'High' },
    { id: 'lost-spring', name: 'Lost Spring', book: 'Flamingo', type: 'Prose', author: 'Anees Jung', weightage: 'High' },
    { id: 'deep-water', name: 'Deep Water', book: 'Flamingo', type: 'Prose', author: 'William Douglas', weightage: 'Medium' },
    { id: 'the-rattrap', name: 'The Rattrap', book: 'Flamingo', type: 'Prose', author: 'Selma Lagerlöf', weightage: 'High' },
    { id: 'indigo', name: 'Indigo', book: 'Flamingo', type: 'Prose', author: 'Louis Fischer', weightage: 'High' },
    { id: 'poets-and-pancakes', name: 'Poets and Pancakes', book: 'Flamingo', type: 'Prose', author: 'Asokamitran', weightage: 'Low' },
    { id: 'the-interview', name: 'The Interview', book: 'Flamingo', type: 'Prose', author: 'Christopher Silvester', weightage: 'Low' },
    { id: 'going-places', name: 'Going Places', book: 'Flamingo', type: 'Prose', author: 'A. R. Barton', weightage: 'Medium' },
    { id: 'my-mother-at-66', name: 'My Mother at Sixty-Six', book: 'Flamingo', type: 'Poem', author: 'Kamala Das', weightage: 'High' },
    { id: 'keeping-quiet', name: 'Keeping Quiet', book: 'Flamingo', type: 'Poem', author: 'Pablo Neruda', weightage: 'High' },
    { id: 'a-thing-of-beauty', name: 'A Thing of Beauty', book: 'Flamingo', type: 'Poem', author: 'John Keats', weightage: 'Medium' },
    { id: 'a-roadside-stand', name: 'A Roadside Stand', book: 'Flamingo', type: 'Poem', author: 'Robert Frost', weightage: 'Medium' },
    { id: 'aunt-jennifers-tigers', name: "Aunt Jennifer's Tigers", book: 'Flamingo', type: 'Poem', author: 'Adrienne Rich', weightage: 'High' },
    { id: 'the-third-level', name: 'The Third Level', book: 'Vistas', type: 'Prose', author: 'Jack Finney', weightage: 'High' },
    { id: 'the-tiger-king', name: 'The Tiger King', book: 'Vistas', type: 'Prose', author: 'Kalki', weightage: 'High' },
    { id: 'journey-to-the-end-of-the-earth', name: 'Journey to the End of the Earth', book: 'Vistas', type: 'Prose', author: 'Tishani Doshi', weightage: 'Medium' },
    { id: 'the-enemy', name: 'The Enemy', book: 'Vistas', type: 'Prose', author: 'Pearl S. Buck', weightage: 'High' },
    { id: 'on-the-face-of-it', name: 'On The Face Of It', book: 'Vistas', type: 'Prose', author: 'Susan Hill', weightage: 'Medium' },
    { id: 'memories-of-childhood', name: 'Memories of Childhood', book: 'Vistas', type: 'Prose', author: 'Zitkala-Sa & Bama', weightage: 'Low' },
  ],
  // Unseen passages, listed under English
  reading: [
    { id: 'passage-1', name: 'Reading passage 1', weightage: '12 marks' },
    { id: 'passage-2', name: 'Reading passage 2' },
    { id: 'passage-3', name: 'Reading passage 3' },
    { id: 'passage-4', name: 'Reading passage 4' },
    { id: 'passage-5', name: 'Reading passage 5' },
  ],
};

/** The same lists with `ready` added: true once the chapter's lesson.json has something in it. The others show as coming soon. */
export const chapters = Object.fromEntries(
  Object.entries(SYLLABUS).map(([subject, list]) => [subject, list.map((c) => ({ ...c, ready: hasContent(subject, c.id) }))])
);
