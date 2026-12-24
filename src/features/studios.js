import { later } from '../utils/later';

/** The lesson screen for each subject, shared by the page that shows it and the link that preloads it. */
export const STUDIOS = {
  physics: later(() => import('./physics/PhysicsStudio')),
  chemistry: later(() => import('./chemistry/ChemStudio')),
  mathematics: later(() => import('./maths/MathStudio')),
  'physical-education': later(() => import('./physical-education/PeStudio')),
  english: later(() => import('./english/EnglishStudio')),
};
