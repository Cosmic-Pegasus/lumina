/** The lesson screen for each subject, shared by the page that shows it and the link that preloads it. */
export const STUDIOS = {
  physics: () => import('./physics/PhysicsStudio'),
  chemistry: () => import('./chemistry/ChemStudio'),
  mathematics: () => import('./maths/MathStudio'),
  'physical-education': () => import('./physical-education/PeStudio'),
  english: () => import('./english/EnglishStudio'),
};
